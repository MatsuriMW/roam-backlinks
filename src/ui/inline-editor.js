import { Keymap, Notice, setIcon } from "obsidian";
import { t } from "../i18n/i18n.js";
import { splitLines } from "../core/settings.js";
import { editRange, offsetToLine } from "../core/block-range.js";
import { invalidateMatchLayout } from "../host/obsidian-backlinks-adapter.js";
import { openAt } from "../host/reveal-line.js";
import { saveBlockEdit } from "../host/vault-edits.js";
import { watchPairWrap } from "./pair-wrap.js";

function hitLine(m) {
  const l = offsetToLine(m.content, m.start);
  return l >= 0 ? l : offsetToLine(m.content, (m.__bdRange || {}).start);
}

export function addEditButton(plugin, m, ctx) {
  const file = m.parentDom && m.parentDom.file;
  if (!file || file.extension !== "md") return;
  m.__bdCtx = ctx;
  const btn = createDiv({ cls: "bd-jump-btn clickable-icon", attr: { "aria-label": t("jumpTip") } });
  setIcon(btn, "lucide-arrow-up-right");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openAt(plugin.app, file, hitLine(m), Keymap.isModEvent(e));
  });
  m.el.appendChild(btn);
  m.el.addClass("bd-click-edit");
  m.el.__bdMatch = m;
}

export function onMatchClick(plugin, e) {
  const S = plugin.settings;
  const target = e.target;
  const el = target && target.closest && target.closest(".bd-click-edit");
  const m = el && el.__bdMatch;
  const file = m && m.parentDom && m.parentDom.file;
  if (!file || m.el !== el) return;
  if (S.shiftStack && e.button === 0 && e.shiftKey && !e.metaKey && !e.ctrlKey) {
    if (target.closest(".bd-jump-btn, .bd-expand, .bd-ctl, .search-result-hover-button, .search-result-file-match-replace-button, .bd-crumbs a, .bd-crumb, .bd-md a, .bd-md input, .bd-refcount")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    plugin.openStackedFile(file, offsetToLine(m.content, (m.__bdRange || {}).start));
    return;
  }
  if (m.el.hasClass("bd-editing")) return;
  if (e.button === 0 && (e.metaKey || e.ctrlKey)) {
    if (target.closest(".bd-jump-btn, .bd-expand, .bd-ctl, .search-result-hover-button, .search-result-file-match-replace-button, .bd-crumbs, .bd-md a, .bd-md input, .bd-refcount")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    openAt(plugin.app, file, hitLine(m), Keymap.isModEvent(e));
    return;
  }
  if (!S.inlineEdit || e.button !== 0) return;
  if (target.closest(".bd-jump-btn, .bd-expand, .bd-ctl, .search-result-hover-button, .search-result-file-match-replace-button, .bd-crumbs, .bd-md a, .bd-md input")) return;
  e.preventDefault();
  const sel = (e.view || window).getSelection();
  if (sel && !sel.isCollapsed && m.el.contains(sel.anchorNode)) return;
  startEdit(plugin, m, m.__bdCtx);
}

export function startEdit(plugin, m, ctx) {
  const file = m.parentDom.file;
  const range = editRange(m.content, m.start, m.end, ctx, { rootLine: m.__bdRoot, range: m.__bdRange });
  const ind = range.indent;
  const shown = splitLines(range.text).map((l) => (l.startsWith(ind) ? l.slice(ind.length) : l)).join("\n");

  const keep = new Set([m.showMoreBeforeEl, m.showMoreAfterEl]);
  for (const n of Array.from(m.el.childNodes)) if (!keep.has(n)) n.remove();
  m.__bdToken = (m.__bdToken || 0) + 1;
  m.el.addClass("bd-editing");
  const wrap = m.el.createDiv({ cls: "bd-edit" });
  const ta = wrap.createEl("textarea", { cls: "bd-edit-input" });
  ta.value = shown;
  ta.spellcheck = false;
  if (plugin.settings.pairWrap) watchPairWrap(ta);
  const bar = wrap.createDiv({ cls: "bd-edit-bar" });
  bar.createSpan({ cls: "bd-edit-hint", text: t("editHint") });
  const cancelBtn = bar.createEl("button", { text: t("cancel") });
  const saveBtn = bar.createEl("button", { cls: "mod-cta", text: t("save") });

  const grow = () => {
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + 2 + "px";
    invalidateMatchLayout(m);
  };
  for (const type of ["click", "mousedown", "mouseup", "dblclick", "contextmenu", "keydown", "keyup", "keypress"]) {
    wrap.addEventListener(type, (e) => {
      e.stopPropagation();
      if (type === "click" && e.target !== ta) e.preventDefault();
    });
  }
  const doc = m.el.ownerDocument || document;
  let done = false;
  let saving = false;
  const finish = () => {
    if (done) return;
    done = true;
    doc.removeEventListener("mousedown", onOutside, true);
    m.el.removeClass("bd-editing");
    m.render();
  };
  const onOutside = (e) => {
    if (!m.el.isConnected) { doc.removeEventListener("mousedown", onOutside, true); return; }
    if (saving || m.el.contains(e.target)) return;
    if (ta.value === shown) finish();
    else save();
  };
  setTimeout(() => { if (!done) doc.addEventListener("mousedown", onOutside, true); }, 0);

  const save = async () => {
    saveBtn.disabled = cancelBtn.disabled = true;
    saving = true;
    const next = splitLines(ta.value.replace(/\s+$/, "")).map((l) => (l.length ? ind + l : l)).join("\n");
    try {
      const changed = await saveBlockEdit(plugin.app, file, range, next);
      if (changed) {
        m.content = m.content.substring(0, range.start) + next + m.content.substring(range.end);
        const delta = next.length - range.text.length;
        if (m.end >= range.end) m.end += delta;
        else m.end = Math.min(m.end, range.start + next.length);
        m.matches = (m.matches || [])
          .filter(([a, b]) => b <= range.start || a >= range.end)
          .map(([a, b]) => (a >= range.end ? [a + delta, b + delta] : [a, b]));
        const cache = plugin.app.metadataCache.getFileCache(file);
        if (cache) m.cache = cache;
        new Notice(t("savedTo", file.basename));
      }
      finish();
    } catch (e) {
      console.error("[roam-backlinks] save", e);
      new Notice(t("notSaved", e.message), 6000);
      saveBtn.disabled = cancelBtn.disabled = false;
      saving = false;
    }
  };
  saveBtn.addEventListener("click", (e) => { e.preventDefault(); save(); });
  cancelBtn.addEventListener("click", (e) => { e.preventDefault(); finish(); });

  const toggleWrap = (mark) => {
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, ml = mark.length, sel = v.substring(a, b);
    if (sel.length >= ml * 2 && sel.startsWith(mark) && sel.endsWith(mark)) {
      const inner = sel.slice(ml, -ml);
      ta.value = v.substring(0, a) + inner + v.substring(b);
      ta.selectionStart = a;
      ta.selectionEnd = a + inner.length;
    } else if (v.substring(a - ml, a) === mark && v.substring(b, b + ml) === mark) {
      ta.value = v.substring(0, a - ml) + sel + v.substring(b + ml);
      ta.selectionStart = a - ml;
      ta.selectionEnd = b - ml + sel.length;
    } else {
      ta.value = v.substring(0, a) + mark + sel + mark + v.substring(b);
      ta.selectionStart = a + ml;
      ta.selectionEnd = a + ml + sel.length;
    }
    grow();
  };
  ta.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key === "Enter") { e.preventDefault(); save(); }
    else if (mod && (e.key === "s" || e.key === "S")) { e.preventDefault(); save(); }
    else if (mod && !e.shiftKey && (e.key === "b" || e.key === "B")) { e.preventDefault(); toggleWrap("**"); }
    else if (mod && !e.shiftKey && (e.key === "i" || e.key === "I")) { e.preventDefault(); toggleWrap("*"); }
    else if (mod && e.shiftKey && (e.key === "h" || e.key === "H")) { e.preventDefault(); toggleWrap("=="); }
    else if (mod && (e.key === "e" || e.key === "E")) { e.preventDefault(); toggleWrap("`"); }
    else if (e.key === "Escape") { e.preventDefault(); finish(); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      const ls = v.lastIndexOf("\n", a - 1) + 1;
      const block = v.substring(ls, b);
      const out = e.shiftKey ? block.replace(/^\t/gm, "") : block.replace(/^/gm, "\t");
      ta.value = v.substring(0, ls) + out + v.substring(b);
      const d = out.length - block.length;
      ta.selectionStart = Math.max(ls, a + (e.shiftKey ? (block.startsWith("\t") ? -1 : 0) : 1));
      ta.selectionEnd = b + d;
      grow();
    }
  });
  ta.addEventListener("input", grow);
  if (typeof ResizeObserver === "function") {
    let lastW = 0;
    const ro = new ResizeObserver(() => {
      if (!ta.isConnected) { ro.disconnect(); return; }
      if (ta.clientWidth !== lastW) { lastW = ta.clientWidth; grow(); }
    });
    ro.observe(ta);
  }
  grow();
  ta.focus();
}
