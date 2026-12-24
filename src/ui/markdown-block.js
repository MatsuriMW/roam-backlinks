import { Keymap } from "obsidian";
import { t } from "../i18n/i18n.js";
import { splitLines } from "../core/settings.js";
import { offsetToLine } from "../core/block-range.js";
import { getMatchComponent, openGlobalSearch } from "../host/obsidian-backlinks-adapter.js";
import { toggleTaskLine } from "../host/vault-edits.js";

// 命中列表项按子块结构挑出要显示的行：自己 + 一级子块（最多 settings.childLimit 个，其余收成「…」）；
// 有子块的一级子块默认只显示自己那几行，行尾挂「…」，点开后它的子块照同样的规则显示。
export function buildFoldedList(plugin, m, ctx, range) {
  const S = plugin.settings;
  const c = m.content;
  const all = splitLines(c);
  const root = ctx.item;
  const rootLine = root.position.start.line;
  const lastLine = offsetToLine(c, range.end);
  const byLine = new Map();
  for (const it of ctx.items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const nodes = [...byLine.values()]
    .filter((it) => it.position.start.line >= rootLine && it.position.start.line <= lastLine)
    .sort((a, b) => a.position.start.line - b.position.start.line);
  const kidsOf = new Map();
  for (const it of nodes) {
    if (it === byLine.get(rootLine) || it.parent < 0) continue;
    if (!kidsOf.has(it.parent)) kidsOf.set(it.parent, []);
    kidsOf.get(it.parent).push(it);
  }
  const lineOf = (it) => it.position.start.line;

  const need = new Set(), open = new Set();
  const ownerOf = (l) => {
    let o = null;
    for (const it of nodes) {
      if (lineOf(it) > l) break;
      o = it;
    }
    return o;
  };
  const reveal = (l, self) => {
    const o = ownerOf(l);
    if (!o || lineOf(o) === rootLine) return;
    if (self) open.add(lineOf(o));
    for (let it = o, n = 0; it && lineOf(it) !== rootLine && n < 100; it = byLine.get(it.parent), n++) {
      need.add(lineOf(it));
      if (it !== o) open.add(lineOf(it));
    }
  };
  const comp = getMatchComponent(m);
  const target = comp && comp.__bdTarget;
  const src = m.parentDom && m.parentDom.file ? m.parentDom.file.path : "";
  if (target && m.cache) {
    for (const l of (m.cache.links || []).concat(m.cache.embeds || [])) {
      const p = l.position;
      if (!p || p.start.offset < range.start || p.start.offset >= range.end) continue;
      const lp = (l.link || "").split("#")[0].split("|")[0].trim();
      const dest = lp && plugin.app.metadataCache.getFirstLinkpathDest(lp, src);
      if (dest && dest.path === target.path) reveal(p.start.line, false);
    }
  }
  if (m.__bdRoot != null && m.__bdHitLine != null) reveal(m.__bdHitLine, true);

  const fold = (m.__bdFold = m.__bdFold || new Map());
  const more = (m.__bdMore = m.__bdMore || new Set());
  const text = [], map = [], marks = [];
  const mark = (cls, label, extra) => `<span class="bd-ctl ${cls}"${extra || ""}>${label}</span>`;
  const walk = (it, depth) => {
    if (depth > 100) return;
    const L = lineOf(it);
    const kids = kidsOf.get(L) || [];
    const isOpen = L === rootLine || (fold.has(L) ? fold.get(L) : open.has(L));
    const nextNode = nodes.find((x) => lineOf(x) > L);
    const next = kids.length ? lineOf(kids[0]) : (nextNode ? lineOf(nextNode) : lastLine + 1);
    let last = Math.min(next - 1, lastLine);
    while (last > L && !all[last].trim()) last--;
    const own = [];
    for (let l = L; l <= last; l++) own.push(l);
    if (kids.length && L !== rootLine) {
      const at = own.slice(1).some((l) => /^\s*(```|~~~|\$\$|\|)/.test(all[l])) ? L : last;
      marks.push({ kind: "fold", line: L, open: isOpen });
      const tag = isOpen
        ? mark("bd-fold-mark is-open", t("collapse"), ` aria-label="${t("collapseChildren")}"`)
        : mark("bd-fold-mark", "…", ` aria-label="${t("expandChildren", kids.length)}"`);
      for (const l of own) {
        text.push(l === at ? all[l].replace(/(\s+\^[\w-]+)?\s*$/, (tail) => " " + tag + tail) : all[l]);
        map.push(l);
      }
    } else {
      for (const l of own) {
        text.push(all[l]);
        map.push(l);
      }
    }
    if (!kids.length || !isOpen) return;
    let n = kids.length;
    if (!more.has(L) && n > S.childLimit) {
      let lastNeed = -1;
      kids.forEach((k, i) => { if (need.has(lineOf(k))) lastNeed = i; });
      n = Math.max(S.childLimit, lastNeed + 1);
    }
    for (const k of kids.slice(0, n)) walk(k, depth + 1);
    if (n < kids.length) {
      const pre = all[lineOf(kids[n])].match(/^(\s*)([-*+]|\d+[.)])\s/);
      marks.push({ kind: "more", line: L });
      text.push((pre ? pre[1] + pre[2] : "-") + " " + mark("bd-more-mark", t("moreItems", kids.length - n)));
      map.push(-1);
    }
  };
  walk(byLine.get(rootLine) || root, 0);
  return { text: text.join("\n"), map, marks };
}

export function bindFoldMarks(m, box, marks) {
  const els = box.querySelectorAll(".bd-fold-mark, .bd-more-mark");
  els.forEach((el, i) => {
    const mk = marks[i];
    if (!mk) return;
    const li = el.closest("li");
    if (mk.kind === "more") {
      if (li) li.addClass("bd-more-li");
    } else if (li) {
      li.toggleClass("bd-folded", !mk.open);
    }
    el.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (mk.kind === "more") m.__bdMore.add(mk.line);
      else m.__bdFold.set(mk.line, !mk.open);
      m.render();
    });
  });
}

export function highlightText(root, texts) {
  const lower = texts.map((x) => x.toLowerCase());
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    let text = node.nodeValue, cur = node;
    for (;;) {
      const low = text.toLowerCase();
      let best = -1, len = 0;
      lower.forEach((needle) => {
        const i = low.indexOf(needle);
        if (i >= 0 && (best < 0 || i < best)) {
          best = i;
          len = needle.length;
        }
      });
      if (best < 0) break;
      const hit = cur.splitText(best);
      const rest = hit.splitText(len);
      const span = createSpan({ cls: "search-result-file-matched-text", text: hit.nodeValue });
      hit.replaceWith(span);
      cur = rest;
      text = rest.nodeValue;
    }
  }
}

export function wireRenderedBlock(plugin, m, box, sourcePath) {
  const hoverParent = (m.__bdHover = m.__bdHover || { hoverPopover: null });
  box.querySelectorAll("a").forEach((a) => {
    if (a.hasClass("internal-link")) {
      const target = a.getAttribute("data-href") || a.getAttribute("href") || "";
      a.removeAttribute("href");
      a.removeAttribute("target");
      a.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (plugin.settings.shiftStack && e.shiftKey) plugin.openStackedLink(target, sourcePath);
        else plugin.app.workspace.openLinkText(target, sourcePath, Keymap.isModEvent(e));
      });
      a.addEventListener("mouseover", (e) => {
        plugin.app.workspace.trigger("hover-link", { event: e, source: "search", hoverParent, targetEl: a, linktext: target, sourcePath });
      });
    } else if (a.hasClass("tag")) {
      const tag = a.getAttribute("href") || a.textContent || "";
      a.removeAttribute("href");
      a.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGlobalSearch(plugin.app, "tag:" + tag);
      });
    } else {
      a.addEventListener("click", (e) => e.stopPropagation());
    }
  });
  box.querySelectorAll("input.task-list-item-checkbox").forEach((cb) => {
    const holder = cb.closest("[data-line]");
    const rel = parseInt(cb.getAttribute("data-line") || (holder && holder.getAttribute("data-line")), 10);
    const src = m.__bdLineMap ? (m.__bdLineMap[rel] ?? -1) : m.__bdLine0 < 0 ? -1 : m.__bdLine0 + rel;
    if (src < 0 || isNaN(rel)) {
      cb.disabled = true;
      return;
    }
    cb.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleTaskLine(plugin.app, m.parentDom.file, src);
    });
  });
  box.querySelectorAll("input:not(.task-list-item-checkbox)").forEach((i) => { i.disabled = true; });

  const mc = plugin.app.metadataCache;
  const hitFiles = new Set();
  const hitTexts = [];
  for (const [s, e] of m.matches || []) {
    const raw = m.content.substring(s, e);
    const lk = raw.match(/^\[\[([^\]|#^]*)/) || raw.match(/^\[[^\]]*\]\(([^)#\s]*)/);
    if (lk) {
      const f = mc.getFirstLinkpathDest(decodeURIComponent(lk[1]).trim(), sourcePath);
      if (f) hitFiles.add(f.path);
    } else if (raw.trim()) {
      hitTexts.push(raw);
    }
  }
  if (hitFiles.size) {
    box.querySelectorAll("a.internal-link").forEach((a) => {
      const href = (a.getAttribute("data-href") || "").split(/[#|]/)[0];
      const f = mc.getFirstLinkpathDest(href, sourcePath);
      if (f && hitFiles.has(f.path)) a.addClass("search-result-file-matched-text");
    });
  }
  if (hitTexts.length) highlightText(box, hitTexts);
}
