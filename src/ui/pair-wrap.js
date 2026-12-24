import { computePairWrap } from "../core/pairs.js";

// 给一个 textarea 装上「成对符号包裹」。不管字符是直接输入还是输入法上屏，都是事后看：
// 「选中的文字被换成了一个成对符号」就改成包裹（走 execCommand，⌘Z 能撤销）
export function watchPairWrap(ta) {
  const doc = ta.ownerDocument || document;
  let snap = null, composing = false;
  const takeSnap = () => {
    snap = { value: ta.value, s: ta.selectionStart, e: ta.selectionEnd, back: ta.selectionDirection === "backward" };
  };
  const snapNow = (e) => {
    if (!composing && !(e && e.isComposing)) takeSnap();
  };
  const wrapIfReplaced = (o) => {
    takeSnap();
    if (!ta.isConnected) return;
    const res = computePairWrap(o, ta.value);
    if (!res) return;
    ta.setSelectionRange(res.from, res.to);
    doc.execCommand("insertText", false, res.insert);
    ta.setSelectionRange(res.selStart, res.selEnd, res.backward ? "backward" : "forward");
    takeSnap();
  };
  const onSel = () => {
    if (!ta.isConnected) doc.removeEventListener("selectionchange", onSel);
    else if (doc.activeElement === ta) snapNow();
  };
  doc.addEventListener("selectionchange", onSel);
  ta.addEventListener("keydown", snapNow);
  ta.addEventListener("beforeinput", snapNow);
  ta.addEventListener("compositionstart", () => { takeSnap(); composing = true; });
  // 放到下一个时刻做：输入事件还在分发时调 execCommand 会被忽略
  ta.addEventListener("input", (e) => {
    if (composing || e.isComposing) return;
    const o = snap;
    setTimeout(() => wrapIfReplaced(o), 0);
  });
  ta.addEventListener("compositionend", () => {
    composing = false;
    const o = snap;
    setTimeout(() => wrapIfReplaced(o), 0);
  });
  takeSnap();
}
