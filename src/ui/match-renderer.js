import { Component, MarkdownRenderer, setIcon } from "obsidian";
import { t } from "../i18n/i18n.js";
import { splitLines } from "../core/settings.js";
import {
  blockKey,
  breadcrumbs,
  displayRange,
  expandedView,
  isCaseMiss,
  isDuplicateMatch,
  listContext,
  reindent,
} from "../core/block-range.js";
import {
  canFreezeComponent,
  getDomComponent,
  getFileMatchesRaw,
  getFileTitleEl,
  getMatchDom,
  invalidateMatchLayout,
  openGlobalSearch,
} from "../host/obsidian-backlinks-adapter.js";
import { openAt } from "../host/reveal-line.js";
import { linkUnlinkedMention } from "../host/vault-edits.js";
import { bindFoldMarks, buildFoldedList, wireRenderedBlock } from "./markdown-block.js";
import { addEditButton } from "./inline-editor.js";

export class MatchRenderer {
  constructor(plugin) {
    this.plugin = plugin;
    this.matchComps = new Set();
  }

  dropMatchComp(m) {
    if (m.__bdComp) this.plugin.removeChild(m.__bdComp);
    m.__bdComp = null;
    this.matchComps.delete(m);
  }

  sweepStale(live) {
    for (const m of this.matchComps) {
      if (!live.has(m)) this.dropMatchComp(m);
    }
  }

  prevShown(m) {
    const sibs = getFileMatchesRaw(m.parentDom);
    let at = sibs.indexOf(m);
    if (at < 0) at = sibs.length;
    for (let i = at - 1; i >= 0; i--) {
      if (sibs[i].__bdRange && !sibs[i].__bdDup) return sibs[i];
    }
    return null;
  }

  expandTo(m, line) {
    m.__bdRoot = line;
    if (line != null) m.__bdExpanded = true;
    const sibs = getFileMatchesRaw(m.parentDom);
    const at = sibs.indexOf(m);
    m.render();
    if (at >= 0) for (const s of sibs.slice(at + 1)) s.render();
  }

  decorate(m) {
    const plugin = this.plugin;
    const S = plugin.settings;
    const content = m.content;
    if (typeof content !== "string") return;
    let ctx = listContext(content, m.cache, m.start);
    let range = displayRange(content, m.cache, m.start, m.end, ctx, { headingSection: S.headingSection });
    m.__bdBlockKey = blockKey(m.start, ctx);
    m.__bdHitLine = ctx ? ctx.item.position.start.line : null;
    const ex = expandedView(content, m.cache, m.start, m.__bdRoot, ctx);
    if (ex) {
      ({ ctx, range } = ex);
    } else if (m.__bdRoot != null) {
      m.__bdRoot = null;
    }
    m.__bdRange = range;
    const prev = this.prevShown(m);
    const dom = getMatchDom(m);
    const comp = getDomComponent(dom);
    const caseNames = comp ? comp.__bdCaseNames : null;
    const miss = isCaseMiss(content, m.matches, caseNames, !!(m.parentDom && m.parentDom.separateMatches));
    m.__bdDup = miss || isDuplicateMatch(m.start, m.__bdBlockKey, prev, !!(m.parentDom && m.parentDom.separateMatches));
    m.el.toggleClass("bd-dup", m.__bdDup);
    if (m.__bdDup) {
      for (const n of Array.from(m.el.childNodes)) n.remove();
      if (miss && comp && comp.__bd) plugin.filter.refresh(comp);
      return;
    }
    const crumbs = S.showBreadcrumbs ? breadcrumbs(content, m.cache, ctx, range, { crumbHeadings: S.crumbHeadings }) : [];
    const key = crumbs.map((c) => c.line).join(",");
    const expanded = m.__bdRoot != null;
    const cont = !!(prev && crumbs.length && prev.__bdCrumbKey === key && !expanded);
    m.__bdCrumbKey = key;
    m.el.toggleClass("bd-cont", cont);
    if (prev && prev.el) prev.el.toggleClass("bd-before-cont", cont);
    const crumbEl = (crumbs.length && !cont) || expanded ? this.renderCrumbs(m, crumbs) : null;
    if (S.renderMarkdown) this.renderMarkdown(m, ctx, range, crumbEl);
    else if (crumbEl) m.el.insertBefore(crumbEl, m.el.firstChild);
    if (S.inlineEdit) addEditButton(plugin, m, ctx);
    if (S.blockRefcount) this.addRefBadges(m, range);
    this.shrinkTitleHitArea(m.parentDom);
    if (comp && comp.__bd) {
      m.el.toggleClass("bd-hidden", !plugin.filter.matchVisible(comp, m));
      plugin.filter.refresh(comp);
    }
    if (S.freezeAfterLink && comp && dom === comp.unlinkedDom && canFreezeComponent(comp, plugin.shapeOkBound)) {
      this.takeOverLinkButton(m, comp);
    }
  }

  renderCrumbs(m, crumbs) {
    const plugin = this.plugin;
    const el = createDiv({ cls: "bd-crumbs" });
    el.addEventListener("click", (e) => { e.preventDefault(); e.stopPropagation(); });
    crumbs.forEach((c, i) => {
      if (i) el.createSpan({ cls: "bd-crumb-sep", text: "›" });
      const span = el.createSpan({ cls: "bd-crumb" });
      this.inlineText(span, c.text);
      span.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (plugin.settings.shiftStack && e.shiftKey) plugin.openStackedFile(m.parentDom.file, c.line);
        else if (e.metaKey || e.ctrlKey) openAt(plugin.app, m.parentDom.file, c.line, false);
        else this.expandTo(m, c.line);
      });
    });
    if (m.__bdRoot != null) {
      const back = el.createSpan({ cls: "bd-crumb-reset", text: t("collapse") });
      back.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        m.__bdExpanded = false;
        this.expandTo(m, null);
      });
    }
    return el;
  }

  inlineText(el, text) {
    const clean = text.replace(/\s\^[\w-]+\s*$/, "").replace(/(\*\*|__|==|~~)/g, "").trim();
    const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]*)\]\([^)]*\)|#[^\s#,.;:!?，。；：！？、]+/g;
    let last = 0, mt;
    while ((mt = re.exec(clean))) {
      if (mt.index > last) el.appendText(clean.substring(last, mt.index));
      const shown = mt[2] || (mt[1] ? mt[1].split("#")[0] : null) || mt[3] || mt[0];
      el.createSpan({ cls: mt[0][0] === "#" ? "bd-crumb-tag" : "bd-crumb-link", text: shown });
      last = re.lastIndex;
    }
    if (last < clean.length) el.appendText(clean.substring(last));
  }

  // 文件标题行：只有标题文字（和折叠小三角）能点开文件，行里其他地方是空白，点了什么也不做
  shrinkTitleHitArea(fileDom) {
    const row = getFileTitleEl(fileDom);
    if (!row) return;
    row.__bdFileDom = fileDom;
    row.addClass("bd-title-row");
  }

  onTitleRowClick(e) {
    const target = e.target;
    const row = target && target.closest && target.closest(".bd-title-row");
    const fileDom = row && row.__bdFileDom;
    if (!fileDom) return;
    if (target.closest(".tree-item-inner, .collapse-icon")) {
      if (this.plugin.settings.shiftStack && e.shiftKey && target.closest(".tree-item-inner")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.plugin.openStackedFile(fileDom.file, -1);
      }
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  }

  renderMarkdown(m, ctx, range, crumbEl) {
    const plugin = this.plugin;
    const S = plugin.settings;
    const content = m.content;
    let lines, folded = 0, foldable = false, line0 = -1, tree = null;
    m.__bdLineMap = null;
    if (ctx && (m.__bdRoot != null || m.start === ctx.lineStart(ctx.item))) {
      const indent = content.substring(ctx.lineStart(ctx.item), ctx.item.position.start.offset);
      tree = S.foldChildren ? buildFoldedList(plugin, m, ctx, range) : null;
      lines = splitLines(reindent(tree ? tree.text : content.substring(range.start, range.end), indent, 0));
      line0 = ctx.item.position.start.line;
      if (tree) m.__bdLineMap = tree.map;
    } else if (ctx) {
      let line = content.substring(m.start, m.end).trim().replace(/\r?\n[ \t]*/g, " ");
      if (!/^([-*+]|\d+[.)])\s/.test(line)) line = "- " + line;
      lines = [line];
    } else {
      let s = range.start;
      while (s < range.end && /\s/.test(content[s])) s++;
      lines = splitLines(content.substring(s, range.end));
      if (s === 0 || content[s - 1] === "\n") line0 = splitLines(content.substring(0, s)).length - 1;
    }
    if (!tree && S.foldLines > 0 && lines.length > S.foldLines + 1) {
      foldable = true;
      if (!m.__bdExpanded) {
        folded = lines.length - S.foldLines;
        lines = lines.slice(0, S.foldLines);
      }
    }
    const md = lines.join("\n");
    m.__bdLine0 = line0;

    const keep = new Set([m.showMoreBeforeEl, m.showMoreAfterEl]);
    for (const n of Array.from(m.el.childNodes)) {
      if (keep.has(n) || (n.classList && n.classList.contains("search-result-file-match-replace-button"))) continue;
      n.remove();
    }
    const box = createDiv({ cls: "bd-md markdown-rendered" });
    m.el.insertBefore(box, m.el.firstChild);
    if (crumbEl) m.el.insertBefore(crumbEl, box);
    if (foldable) {
      const tog = createDiv({ cls: "bd-expand", text: folded ? t("showMoreLines", folded) : t("collapse") });
      tog.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        m.__bdExpanded = !!folded;
        m.render();
      });
      box.after(tog);
    }

    this.dropMatchComp(m);
    const comp = (m.__bdComp = plugin.addChild(new Component()));
    this.matchComps.add(m);
    plugin.sweepSoon();
    const token = (m.__bdToken = (m.__bdToken || 0) + 1);
    const sourcePath = m.parentDom && m.parentDom.file ? m.parentDom.file.path : "";
    MarkdownRenderer.render(plugin.app, md, box, sourcePath, comp).then(() => {
      if (m.__bdToken !== token) return;
      if (tree) bindFoldMarks(m, box, tree.marks);
      wireRenderedBlock(plugin, m, box, sourcePath);
      invalidateMatchLayout(m);
    }).catch((e) => console.error("[roam-backlinks] markdown", e));
  }

  takeOverLinkButton(m, comp) {
    const btn = m.el.querySelector(".search-result-file-match-replace-button");
    const file = m.parentDom && m.parentDom.file;
    const range = m.matches && m.matches[0];
    if (!btn || !file || !range || typeof m.content !== "string") return;
    const nb = btn.cloneNode(true);
    btn.replaceWith(nb);
    if (comp.__bdLinked && comp.__bdLinked.has(file.path + ":" + range[0])) this.markLinked(nb);
    nb.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (nb.hasClass("bd-linked")) return;
      const ok = await linkUnlinkedMention(this.plugin.app, comp, m, file, range, this.plugin.undoOnBound);
      if (ok) this.markLinked(nb);
    });
  }

  markLinked(btn) {
    btn.addClass("bd-linked");
    btn.setText(t("linked"));
    btn.setAttribute("aria-label", t("linkedTip"));
  }

  addRefBadges(m, range) {
    const plugin = this.plugin;
    if (!plugin.blockIndex.isBuilt()) return;
    const file = m.parentDom && m.parentDom.file;
    const blocks = m.cache && m.cache.blocks;
    if (!file || !blocks) return;
    const found = [];
    for (const id in blocks) {
      const b = blocks[id];
      if (!b.position) continue;
      const off = b.position.start.offset;
      if (off >= range.start && off < range.end) {
        const n = plugin.blockIndex.getCount(file.path, id);
        if (n > 0) found.push([id, n]);
      }
    }
    if (!found.length) return;
    const wrap = m.el.createDiv({ cls: "bd-refcounts" });
    for (const [id, n] of found) {
      const badge = wrap.createSpan({ cls: "bd-refcount", attr: { "aria-label": t("refTip", n) } });
      setIcon(badge, "lucide-corner-down-left");
      badge.createSpan({ cls: "bd-refcount-n", text: String(n) });
      badge.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGlobalSearch(plugin.app, '"#^' + id + '"');
      });
    }
  }
}
