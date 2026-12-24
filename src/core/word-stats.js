// 词频：用自带的 Intl.Segmenter 分词（中英文都能分），去掉停用词
export const STOP_WORDS = new Set((
  "一个 一些 一下 一点 一种 一样 一直 一起 一次 没有 我们 你们 他们 她们 它们 自己 这个 那个 这些 那些 这样 那样 这么 那么 这种 那种 这里 那里 哪里 什么 怎么 怎样 为什么 " +
  "因为 所以 但是 如果 然后 还是 已经 可以 就是 不是 还有 只是 而且 或者 不过 虽然 因此 于是 并且 然而 其实 应该 可能 需要 觉得 知道 现在 时候 之后 以后 之前 以前 " +
  "今天 明天 昨天 非常 比较 很多 不要 不会 不能 有点 有些 出来 起来 进行 通过 关于 对于 以及 等等 东西 事情 问题 方面 情况 部分 所有 每个 直接 主要 之类 感觉 " +
  "比如 的话 都是 也是 就是 而是 只有 之间 一般 其他 别人 更加 特别 目前 当时 同时 甚至 本身 另外 一定 完全 确实 真的 好像 这次 还会 还能 能够 或许 也许 大概 左右 如何 是否 为了 其中 这是 那是 就会 都有 有的 一件 一条 一样 这一 那一 " +
  "the and for are but not you all any can had her was one our out has have this that with from they will would there their what when which been were into than then them " +
  "these those some such just also more most other only over very about after before because could should while where your its get got like how why who todo doing done later " +
  "now failed canceled cancelled waiting paused scheduled deadline https http www com tok true false null suspended toreview 的是 不错 穿的"
).split(" "));

export const CJK_RE = /[㐀-鿿]/;
export const DICT_MAX = 8;

let segmenter = null;
// 自带分词的词典不认识的专名（品牌、人名、术语）会被拆成单字，所以先用库里的页面名和别名做最长匹配，剩下的再分词
let wordDict = new Set();

export function setWordDict(names) {
  wordDict = new Set();
  for (const n of names) {
    const w = String(n || "").trim().toLowerCase();
    if (w.length >= 2 && w.length <= DICT_MAX && CJK_RE.test(w) && !/\s/.test(w)) wordDict.add(w);
  }
}

// 双链交给共现筛选，这里去掉；标签、网址、代码、块 ID、属性（key:: value）也去掉，剩下的分词
export function wordsOf(text) {
  if (!segmenter) {
    try {
      segmenter = new Intl.Segmenter("zh", { granularity: "word" });
    } catch {
      return [];
    }
  }
  let s = String(text || "")
    .replace(/!?\[\[[^\]]*\]\]/g, " ")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/`[^`]*`/g, " ")
    .replace(/(^|\s)#[^\s#]+/g, " ")
    .replace(/\^[\w-]+/g, " ")
    .replace(/\[?[\w\u3400-\u9fff-]+::[^\]\n]*\]?/g, " ")
    .toLowerCase();
  const out = [];
  if (wordDict.size) {
    let rest = "";
    for (let i = 0; i < s.length;) {
      let hit = "";
      if (CJK_RE.test(s[i])) {
        for (let L = Math.min(DICT_MAX, s.length - i); L >= 2 && !hit; L--) {
          if (wordDict.has(s.substr(i, L))) hit = s.substr(i, L);
        }
      }
      if (hit) {
        if (!STOP_WORDS.has(hit)) out.push(hit);
        rest += " ";
        i += hit.length;
      } else {
        rest += s[i++];
      }
    }
    s = rest;
  }
  for (const seg of segmenter.segment(s)) {
    const w = seg.segment;
    if (!seg.isWordLike || /^[\d.,:%_-]+[a-z]{0,3}$/.test(w) || STOP_WORDS.has(w)) continue;
    if (CJK_RE.test(w) ? w.length < 2 : w.length < 3) continue;
    out.push(w);
  }
  return out;
}

// 词对：每条反链算一篇，c = 两个词同时出现的条数。按局部互信息 c·log2(c·D / (cA·cB)) 排，
// 比只看 c 更能挑出「真的常一起说」的组合，而不是两个各自都很常见的词；只留 c ≥ 2
export function wordPairs(docs, words, limit) {
  const df = new Map(words.map((w) => [w, 0]));
  for (const d of docs) for (const w of d) if (df.has(w)) df.set(w, df.get(w) + 1);
  const pairs = [];
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const a = words[i], b = words[j];
      if (a.includes(b) || b.includes(a)) continue;
      let c = 0;
      for (const d of docs) if (d.has(a) && d.has(b)) c++;
      if (c < 2) continue;
      const lmi = c * Math.log2((c * docs.length) / (df.get(a) * df.get(b)));
      if (lmi > 0) pairs.push({ a, b, c, ca: df.get(a), cb: df.get(b), lmi });
    }
  }
  return pairs.sort((x, y) => y.lmi - x.lmi).slice(0, limit);
}

export function rankWords(docs, bg) {
  const count = new Map();
  for (const d of docs) for (const w of d) count.set(w, (count.get(w) || 0) + 1);
  const score = (w, c) => bg ? c * Math.log(1 + bg.N / Math.max(1, bg.df.get(w) || 1)) : c;
  // 只出现一次的词不进榜（反链少于 5 条时放宽）
  const minC = docs.length < 5 ? 1 : 2;
  return [...count]
    .filter(([, c]) => c >= minC)
    .map(([w, c]) => ({ w, c, s: score(w, c) }))
    .sort((a, b) => b.s - a.s || b.c - a.c);
}
