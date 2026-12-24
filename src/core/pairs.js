// 选中文字后输入成对符号 = 包起来，不替换（中文、英文输入法都一样）。
// 选中「文字」输入 [ → [文字]，再输入 [ → [[文字]]；中文输入法下 【 也一样，【文字】 再输入 【 → [[文字]]
export const PAIRS = {
  "(": ")", "[": "]", "{": "}", "<": ">", '"': '"', "'": "'", "`": "`",
  "（": "）", "【": "】", "「": "」", "『": "』", "《": "》", "〈": "〉", "“": "”", "‘": "’",
};

export const CLOSE_TO_OPEN = {};
for (const o in PAIRS) if (o !== PAIRS[o]) CLOSE_TO_OPEN[PAIRS[o]] = o;

export function computePairWrap(prevSnap, nextValue) {
  if (!prevSnap || prevSnap.s === prevSnap.e) return null;
  const v = String(nextValue ?? "");
  if (v.length !== prevSnap.value.length - (prevSnap.e - prevSnap.s) + 1) return null;
  if (v.slice(0, prevSnap.s) !== prevSnap.value.slice(0, prevSnap.s)) return null;
  if (v.slice(prevSnap.s + 1) !== prevSnap.value.slice(prevSnap.e)) return null;
  const ch = v.charAt(prevSnap.s);
  const open = PAIRS[ch] ? ch : CLOSE_TO_OPEN[ch];
  if (!open) return null;
  const text = prevSnap.value.slice(prevSnap.s, prevSnap.e);
  const before = prevSnap.value.charAt(prevSnap.s - 1);
  const after = prevSnap.value.charAt(prevSnap.e);
  let from = prevSnap.s;
  let to = prevSnap.s + 1;
  let insert;
  let selStart;
  if ((open === "[" || open === "【") && prevSnap.s > 0 && ((before === "[" && after === "]") || (before === "【" && after === "】"))) {
    from = prevSnap.s - 1;
    to = prevSnap.s + 2;
    insert = "[[" + text + "]]";
    selStart = prevSnap.s + 1;
  } else {
    insert = open + text + PAIRS[open];
    selStart = prevSnap.s + open.length;
  }
  return { from, to, insert, selStart, selEnd: selStart + text.length, backward: !!prevSnap.back };
}
