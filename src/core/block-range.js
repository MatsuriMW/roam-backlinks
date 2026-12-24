import { splitLines } from "./settings.js";

export function offsetToLine(content, off) {
  if (off == null || typeof content !== "string") return -1;
  return splitLines(content.substring(0, off)).length - 1;
}

// 找命中所在的列表项和它的全部母块。返回 { item, items, chain, lineStart }，chain 从最外层往里
export function listContext(content, cache, startOffset) {
  const items = cache && cache.listItems;
  if (!items || !items.length) return null;
  const lineStart = (it) => it.position.start.offset - it.position.start.col;
  // 列表项的 position 只包自己那几行，不含子块；取包住命中开头的最深那个
  let item = null;
  for (const it of items) {
    if (lineStart(it) > startOffset) break;
    if (startOffset <= it.position.end.offset) item = it;
  }
  if (!item) return null;
  // 「- 3. xxx」这种圆点后面紧跟编号的行，Obsidian 会在同一行解析出两个列表项，内层那个的 parent 就是这一行自己。
  // 所以同一行只取最外层（第一个）那项，并且往上找时碰到走过的行就停，免得绕圈
  const byLine = new Map();
  for (const it of items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const chain = [];
  const seen = new Set([item.position.start.line]);
  const from = byLine.get(item.position.start.line) || item;
  for (let p = from.parent; p >= 0 && byLine.has(p) && !seen.has(p) && chain.length < 100; p = byLine.get(p).parent) {
    seen.add(p);
    chain.push(byLine.get(p));
  }
  chain.reverse();
  return { item, items, chain, lineStart };
}

// 列表项连同全部子块的结尾（列表项的 position 不含子块，要把后面挂在它下面的项都算上）
export function subtreeEnd(items, root) {
  const rootLine = root.position.start.line;
  const byLine = new Map();
  for (const it of items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const under = (it) => {
    const seen = new Set();
    for (let p = it.parent; p >= 0 && !seen.has(p); p = byLine.has(p) ? byLine.get(p).parent : -1) {
      if (p === rootLine) return true;
      seen.add(p);
    }
    return false;
  };
  let end = root.position.end.offset;
  for (let i = items.indexOf(root) + 1; i < items.length; i++) {
    const it = items[i];
    // 「- 1. xxx」同一行解析出的内层项（parent 是负数）：这一行已经算进来了，跟着算
    const sameLine = byLine.get(it.position.start.line) !== it;
    if (!sameLine && it.position.start.line !== rootLine && !under(it)) break;
    end = Math.max(end, it.position.end.offset);
  }
  return end;
}

// 这一条实际显示（也是就地编辑）的源码范围：列表项 = 自己 + 全部子块；标题行 = 整节；其余 = Obsidian 给的范围
export function displayRange(content, cache, startOffset, endOffset, ctx, { headingSection = true } = {}) {
  const start = startOffset;
  let end = endOffset, heading = null;
  if (ctx) {
    if (startOffset === ctx.lineStart(ctx.item)) end = Math.max(endOffset, ctx.item.position.end.offset);
  } else if (headingSection) {
    const hs = (cache && cache.headings) || [];
    const i = hs.findIndex((h) => h.position.start.offset === startOffset);
    if (i >= 0) {
      heading = hs[i];
      const next = hs.slice(i + 1).find((h) => h.level <= heading.level);
      end = Math.max(endOffset, next ? next.position.start.offset : content.length);
    }
  }
  while (end > start && /\s/.test(content[end - 1])) end--;
  return { start, end, heading };
}

// 点面包屑展开到的那一级（rootLine = 那一级母块 / 标题的行号）
export function expandedView(content, cache, startOffset, rootLine, ctx) {
  if (rootLine == null) return null;
  const trim = (start, end) => {
    while (end > start && /\s/.test(content[end - 1])) end--;
    return end;
  };
  const i = ctx ? ctx.chain.findIndex((it) => it.position.start.line === rootLine) : -1;
  if (i >= 0) {
    const root = ctx.chain[i];
    const start = ctx.lineStart(root);
    return {
      ctx: { item: root, items: ctx.items, chain: ctx.chain.slice(0, i), lineStart: ctx.lineStart },
      range: { start, end: trim(start, subtreeEnd(ctx.items, root)), heading: null },
    };
  }
  const hs = (cache && cache.headings) || [];
  const h = hs.find((x) => x.position.start.line === rootLine);
  if (h && h.position.start.offset <= startOffset) {
    const next = hs.slice(hs.indexOf(h) + 1).find((x) => x.level <= h.level);
    const start = h.position.start.offset;
    return { ctx: null, range: { start, end: trim(start, next ? next.position.start.offset : content.length), heading: h } };
  }
  return null;
}

// Roam 式面包屑：所在的各级标题 + 各级母块，从外到内。每项 { line, text }
export function breadcrumbs(content, cache, ctx, range, { crumbHeadings = true } = {}) {
  const crumbs = [];
  const blockStart = ctx ? ctx.lineStart(ctx.chain[0] || ctx.item) : range.start;
  if (crumbHeadings) {
    const stack = [];
    for (const h of (cache && cache.headings) || []) {
      if (h.position.start.offset >= blockStart) break;
      while (stack.length && stack[stack.length - 1].level >= h.level) stack.pop();
      stack.push(h);
    }
    if (range.heading) while (stack.length && stack[stack.length - 1].level >= range.heading.level) stack.pop();
    for (const h of stack) crumbs.push({ line: h.position.start.line, text: h.heading });
  }
  if (ctx) {
    for (const it of ctx.chain) {
      const first = splitLines(content.substring(ctx.lineStart(it), it.position.end.offset))[0];
      crumbs.push({ line: it.position.start.line, text: first.replace(/^\s*([-*+]|\d+[.)])\s+(\[.\]\s+)?/, "") });
    }
  }
  return crumbs;
}

export function editRange(content, matchStart, matchEnd, ctx, { rootLine = null, range = null } = {}) {
  let start, end;
  if (rootLine != null && range) {
    start = range.start;
    end = range.end;
  } else if (ctx) {
    start = ctx.lineStart(ctx.item);
    end = Math.max(matchEnd, ctx.item.position.end.offset);
    if (matchStart !== start) end = ctx.item.position.end.offset;
  } else if (range) {
    start = range.start;
    end = range.end;
  } else {
    start = matchStart;
    end = matchEnd;
  }
  while (start > 0 && content.charCodeAt(start - 1) !== 10) start--;
  while (end < content.length && content.charCodeAt(end) !== 10) end++;
  while (end > start && /\s/.test(content[end - 1])) end--;
  const indent = content.substring(start, end).match(/^[ \t]*/)[0];
  return { start, end, indent, text: content.substring(start, end) };
}

export function reindent(text, oldIndent, depth) {
  const pad = "\t".repeat(depth);
  return splitLines(text)
    .map((l) => pad + (l.startsWith(oldIndent) ? l.slice(oldIndent.length) : l.replace(/^[ \t]+/, "")))
    .join("\n");
}

export function blockKey(start, ctx) {
  return ctx ? "li:" + ctx.item.position.start.line : "p:" + start;
}

// 「链接当前文件」（Roam）：母块已经作为引用显示了，它子块里的引用不再单独列一条。
// 「提到当前文件」：同一个列表项自己的文字里出现几次关键词只显示一次；子块里再出现的，子块另算一条。
export function isDuplicateMatch(start, key, prev, separateMatches) {
  if (!prev) return false;
  if (separateMatches) return prev.__bdBlockKey === key;
  return start >= prev.__bdRange.start && start < prev.__bdRange.end;
}

// 这一条命中用到了当前页的哪些名字（链接看显示出来的那个名字，纯文字看文字本身）
export function matchForms(content, matches, names) {
  const out = new Set();
  const low = (names || []).map((n) => [n, n.toLowerCase()]);
  for (const p of matches || []) {
    const raw = (content || "").substring(p[0], p[1]);
    let shown = raw, isLink = false, mm;
    if ((mm = raw.match(/^!?\[\[([^\]|]*)(?:\|([^\]]*))?\]\]$/))) {
      isLink = true;
      shown = (mm[2] && mm[2].trim()) || mm[1].split(/[#^]/)[0].split("/").pop().trim();
    } else if ((mm = raw.match(/^!?\[([^\]]*)\]\([^)]*\)$/))) {
      isLink = true;
      shown = mm[1].trim();
    }
    const l = shown.toLowerCase();
    let hit = low.find((x) => x[1] === l);
    if (!hit) hit = isLink ? low[0] : low.find((x) => l.includes(x[1]));
    if (hit) out.add(hit[0]);
  }
  return out;
}

export function isCaseMiss(content, matches, caseNames, separateMatches) {
  if (!separateMatches || typeof content !== "string") return false;
  if (!caseNames || !matches || !matches.length) return false;
  return matches.every((p) => !caseNames.has(content.substring(p[0], p[1])));
}

export function snippetText(content, range) {
  const raw = (content || "").substring(range.start, range.end);
  let line = splitLines(raw).map((s) => s.trim()).find(Boolean) || "";
  line = line
    .replace(/^(#+\s+|>\s*)/, "")
    .replace(/^([-*+]|\d+[.)])\s+(\[.\]\s+)?/, "")
    .replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_s, a, b) => b || a.split("#")[0])
    .replace(/\[([^\]]*)\]\([^)]*\)/g, (_s, a) => a)
    .replace(/[*_=~`#]+/g, "")
    .replace(/\s\^[\w-]+\s*$/, "")
    .trim();
  return line.slice(0, 100);
}

export function plainBreadcrumbText(text) {
  return String(text || "")
    .replace(/\s\^[\w-]+\s*$/, "")
    .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2")
    .replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/(\*\*|__|==|~~)/g, "")
    .trim();
}

export function escapeHtml(text) {
  return String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// 一篇笔记里指向 target 的每一处引用所在的块：{ start, end, indent, crumbs }，按位置排好、去掉被别的块包住的
export function extractBacklinkBlocks(content, cache, hitOffsets, { crumbHeadings = true } = {}) {
  const items = (cache && cache.listItems) || [];
  const lineStart = (it) => it.position.start.offset - it.position.start.col;
  const byLine = new Map();
  for (const it of items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const firstLine = (it) => splitLines(content.substring(it.position.start.offset, it.position.end.offset))[0]
    .replace(/^\s*([-*+]|\d+[.)])\s+(\[.\]\s+)?/, "");
  const sec0 = (at) => {
    if (!crumbHeadings) return null;
    const stack = [];
    for (const h of (cache && cache.headings) || []) {
      if (h.position.start.offset >= at) break;
      while (stack.length && stack[stack.length - 1].level >= h.level) stack.pop();
      stack.push(h);
    }
    return stack.length ? stack.map((h) => h.heading) : null;
  };
  const blocks = [];
  for (const off of hitOffsets) {
    let item = null;
    for (const it of items) {
      if (lineStart(it) > off) break;
      if (off <= it.position.end.offset) item = it;
    }
    let b;
    if (item) {
      item = byLine.get(item.position.start.line) || item;
      const inTree = new Set([item.position.start.line]);
      let end = item.position.end.offset;
      for (const it of items) {
        if (it.position.start.line <= item.position.start.line) continue;
        if (!inTree.has(it.parent)) break;
        inTree.add(it.position.start.line);
        end = Math.max(end, it.position.end.offset);
      }
      const crumbs = [], seen = new Set([item.position.start.line]);
      for (let p = item.parent; p >= 0 && byLine.has(p) && !seen.has(p); p = byLine.get(p).parent) {
        seen.add(p);
        crumbs.unshift(firstLine(byLine.get(p)));
      }
      const start = lineStart(item);
      b = { start, end, indent: content.substring(start, item.position.start.offset), crumbs };
    } else {
      const secs = (cache && cache.sections) || [];
      const sec = secs.find((x) => x.position.start.offset <= off && off <= x.position.end.offset);
      if (!sec) continue;
      let end = sec.position.end.offset;
      if (sec.type === "heading") {
        const hs = (cache && cache.headings) || [];
        const h = hs.find((x) => x.position.start.offset === sec.position.start.offset);
        const next = h && hs.find((x) => x.position.start.offset > h.position.start.offset && x.level <= h.level);
        end = next ? next.position.start.offset : content.length;
      }
      b = { start: sec.position.start.offset, end, indent: "", crumbs: [] };
    }
    const hs = sec0(b.start);
    if (hs) b.crumbs.unshift(...hs);
    const last = blocks[blocks.length - 1];
    if (last && b.start >= last.start && b.end <= last.end) continue;
    blocks.push(b);
  }
  return blocks;
}
