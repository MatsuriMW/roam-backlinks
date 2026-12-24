import { Notice } from "obsidian";
import { t } from "../i18n/i18n.js";
import { sepFolder } from "../core/settings.js";
import { blockKey, displayRange, isCaseMiss, isDuplicateMatch, listContext, matchForms } from "../core/block-range.js";
import {
  eachFileDom,
  getDomComponent,
  getFileItemEl,
  getFileMatchesRaw,
} from "../host/obsidian-backlinks-adapter.js";
import { refreshChips, refreshNameChips, refreshWords, renderGroups, renderWikiLinks } from "./filter-panels.js";

export class FilterController {
  constructor(plugin) {
    this.plugin = plugin;
  }

  isWiki(fd) {
    const sep = sepFolder(this.plugin.settings);
    return !!(sep && fd && fd.file && fd.file.path.startsWith(sep));
  }

  rangeOf(m) {
    if (m.__bdRange) return m.__bdRange;
    const ctx = listContext(m.content, m.cache, m.start);
    return displayRange(m.content, m.cache, m.start, m.end, ctx, { headingSection: this.plugin.settings.headingSection });
  }

  formsOf(component, m) {
    const names = component.__bdNames || [];
    const sig = names.join("\u0001");
    if (m.__bdForms && m.__bdFormsSig === sig) return m.__bdForms;
    const out = matchForms(m.content, m.matches, names);
    m.__bdForms = out;
    m.__bdFormsSig = sig;
    return out;
  }

  // 反链是懒渲染的：没渲染的文件直接用它的原始命中位置（fd.result.content），按同样规则切范围、合并
  fileMatches(fd) {
    const kids = getFileMatchesRaw(fd);
    if (fd.rendered && kids.length) return kids.filter((m) => !m.__bdDup && typeof m.content === "string");
    return this.virtualMatches(fd);
  }

  virtualMatches(fd) {
    const content = fd.content, file = fd.file;
    const vcomp = getDomComponent(fd.parentDom);
    const caseNames = vcomp ? vcomp.__bdCaseNames : null;
    const caseSig = caseNames ? [...caseNames].join("\u0001") : "";
    if (fd.__bdVirt && fd.__bdVirt.content === content && fd.__bdVirt.caseSig === caseSig) return fd.__bdVirt.list;
    const list = [];
    const pos = ((fd.result && fd.result.content) || []).slice().sort((a, b) => a[0] - b[0]);
    const cache = file && this.plugin.app.metadataCache.getFileCache(file);
    if (typeof content === "string" && cache && pos.length) {
      let i = 0, prev = null;
      while (i < pos.length) {
        let [s, e] = fd.extraContext && typeof fd.getMatchExtraPositions === "function"
          ? fd.getMatchExtraPositions(content, pos[i], cache)
          : pos[i];
        let h = i + 1;
        if (!fd.separateMatches) {
          while (h < pos.length) {
            const q = pos[h];
            if (q[0] >= e) break;
            if (q[1] > e) { e = q[1]; h++; break; }
            h++;
          }
        }
        const m = { parentDom: fd, content, cache, start: s, end: e, matches: pos.slice(i, h), __bdVirtual: true };
        const vctx = listContext(content, cache, s);
        m.__bdRange = displayRange(content, cache, s, e, vctx, { headingSection: this.plugin.settings.headingSection });
        m.__bdBlockKey = blockKey(s, vctx);
        const sep = !!fd.separateMatches;
        if (!isCaseMiss(content, m.matches, caseNames, sep) && !isDuplicateMatch(s, m.__bdBlockKey, prev, sep)) {
          list.push(m);
          prev = m;
        }
        i = h;
      }
    }
    fd.__bdVirt = { content, list, caseSig };
    return list;
  }

  matchPages(m, targetPath) {
    const out = new Map();
    if (!m || !m.cache || typeof m.content !== "string") return out;
    const range = this.rangeOf(m);
    const s = range.start, e = range.end;
    const inRange = (p) => p && p.start.offset >= s && p.start.offset < e;
    const src = m.parentDom && m.parentDom.file ? m.parentDom.file.path : "";
    for (const l of (m.cache.links || []).concat(m.cache.embeds || [])) {
      if (!inRange(l.position)) continue;
      const lp = (l.link || "").split("#")[0].split("|")[0].trim();
      if (!lp) continue;
      const dest = this.plugin.app.metadataCache.getFirstLinkpathDest(lp, src);
      if (dest) {
        if (dest.path === targetPath || (dest.extension && dest.extension !== "md")) continue;
        out.set("f:" + dest.path, dest.basename);
      } else {
        out.set("l:" + lp, lp);
      }
    }
    for (const tag of (m.cache.tags || [])) {
      if (!inRange(tag.position)) continue;
      out.set("t:" + tag.tag, tag.tag);
    }
    return out;
  }

  matchText(m) {
    const range = this.rangeOf(m);
    return (m.content || "").substring(range.start, range.end).toLowerCase();
  }

  matchVisible(component, m) {
    const st = component.__bd;
    if (!st) return true;
    if (this.plugin.settings.nameFilter && ((st.nameInc && st.nameInc.size) || (st.nameExc && st.nameExc.size))) {
      const forms = this.formsOf(component, m);
      if (st.nameInc.size && ![...forms].some((f) => st.nameInc.has(f))) return false;
      for (const f of forms) if (st.nameExc.has(f)) return false;
    }
    if (st.text && !this.matchText(m).includes(st.text)) return false;
    if (st.words && st.words.size) {
      const txt = this.matchText(m);
      for (const w of st.words) if (!txt.includes(w)) return false;
    }
    if (st.include.size || st.exclude.size) {
      const pages = this.matchPages(m, component.__bdTargetPath);
      for (const k of st.include) if (!pages.has(k)) return false;
      for (const k of st.exclude) if (pages.has(k)) return false;
    }
    return true;
  }

  applyFilter(component) {
    const st = component.__bd;
    if (!st) return;
    const active = !!(st.text || st.include.size || st.exclude.size
      || (st.nameInc && st.nameInc.size) || (st.nameExc && st.nameExc.size)
      || (st.words && st.words.size));
    for (const dom of [component.backlinkDom, component.unlinkedDom]) {
      if (!dom) continue;
      eachFileDom(dom, (fd) => {
        if (this.isWiki(fd)) {
          const it = getFileItemEl(fd);
          if (it) it.addClass("bd-hidden");
          return;
        }
        let anyVisible = false;
        const raw = getFileMatchesRaw(fd);
        for (const m of raw) {
          if (!m.el || m.__bdDup) continue;
          const vis = this.matchVisible(component, m);
          m.el.toggleClass("bd-hidden", !vis);
          if (vis) anyVisible = true;
        }
        if (!(fd.rendered && raw.length)) {
          anyVisible = this.virtualMatches(fd).some((m) => this.matchVisible(component, m));
        }
        const item = getFileItemEl(fd);
        if (item) item.toggleClass("bd-hidden", !anyVisible && (active || !!(fd.separateMatches && component.__bdCaseNames)));
      });
    }
  }

  refresh(component) {
    clearTimeout(component.__bdTimer);
    component.__bdTimer = setTimeout(() => this.refreshNow(component), 120);
  }

  refreshNow(component) {
    if (this.plugin.unloaded || !component.__bd) return;
    const S = this.plugin.settings;
    try {
      const data = (S.showCooccur || S.groupBacklinks) ? this.collectCooccur(component) : null;
      if (sepFolder(S)) renderWikiLinks(this, component);
      if (S.nameFilter) refreshNameChips(this, component);
      if (S.showCooccur) refreshChips(this, component, data);
      if (S.groupBacklinks) renderGroups(this, component, data);
      if (S.wordStats) refreshWords(this, component);
      this.applyFilter(component);
    } catch (e) {
      console.error("[roam-backlinks] filter", e);
    }
  }

  collectCooccur(component) {
    const counts = new Map();
    const items = [];
    eachFileDom(component.backlinkDom, (fd) => {
      if (this.isWiki(fd)) return;
      for (const m of this.fileMatches(fd)) {
        const pages = this.matchPages(m, component.__bdTargetPath);
        for (const [k, label] of pages) {
          const e = counts.get(k) || { label, count: 0 };
          e.count++;
          counts.set(k, e);
        }
        items.push({ m, pages });
      }
    });
    return { counts, items };
  }

  setupToolbar(component, rootEl) {
    const S = this.plugin.settings;
    this.plugin.undoOnBound(component, () => {
      clearTimeout(component.__bdTimer);
      if (component.__bdToolbar) component.__bdToolbar.remove();
    }, "toolbar");
    let bar = component.__bdToolbar;
    if (bar && bar.isConnected) return;
    if (bar) bar.remove();
    bar = createDiv({ cls: "bd-toolbar" });
    const row = bar.createDiv({ cls: "bd-toolbar-row" });
    if (S.showCooccur) {
      const toggle = row.createEl("button", { cls: "bd-filter-toggle", text: t("cooccur") });
      toggle.addEventListener("click", (e) => {
        e.preventDefault();
        component.__bd.open = !component.__bd.open;
        this.refreshNow(component);
      });
      component.__bdToggle = toggle;
    }
    if (S.groupBacklinks) {
      const gb = row.createEl("button", { cls: "bd-group-toggle", text: t("group") });
      gb.addEventListener("click", (e) => {
        e.preventDefault();
        component.__bd.group = !component.__bd.group;
        gb.toggleClass("is-active", component.__bd.group);
        this.refreshNow(component);
      });
      component.__bdGroupBtn = gb;
    }
    if (S.wordStats) {
      const wb = row.createEl("button", { cls: "bd-words-toggle", text: t("words"), attr: { "aria-label": t("wordsBtnTip") } });
      wb.addEventListener("click", (e) => {
        e.preventDefault();
        this.toggleWordStats(component.__bdTargetPath);
      });
      component.__bdWordsBtn = wb;
    }
    const clear = row.createEl("button", { cls: "bd-filter-clear", text: t("clear") });
    clear.addEventListener("click", (e) => {
      e.preventDefault();
      component.__bd.include.clear();
      component.__bd.exclude.clear();
      component.__bd.text = "";
      if (component.__bd.nameInc) { component.__bd.nameInc.clear(); component.__bd.nameExc.clear(); }
      if (component.__bd.words) component.__bd.words.clear();
      if (component.__bdInput) component.__bdInput.value = "";
      this.refreshNow(component);
    });
    component.__bdClear = clear;
    if (S.textFilter && component.__bdEmbedded) {
      const input = row.createEl("input", { cls: "bd-filter-input", attr: { type: "text", placeholder: t("filterPlaceholder") } });
      input.value = component.__bd.text || "";
      input.addEventListener("input", () => {
        component.__bd.text = input.value.trim().toLowerCase();
        this.applyFilter(component);
        this.updateClear(component);
      });
      input.addEventListener("keydown", (e) => e.stopPropagation());
      component.__bdInput = input;
    }
    component.__bdNameBar = bar.createDiv({ cls: "bd-names" });
    component.__bdWiki = bar.createDiv({ cls: "bd-wiki" });
    component.__bdChips = bar.createDiv({ cls: "bd-chips" });
    component.__bdWords = bar.createDiv({ cls: "bd-words" });
    component.__bdGroups = bar.createDiv({ cls: "bd-groups" });
    rootEl.insertBefore(bar, rootEl.firstChild);
    component.__bdToolbar = bar;
  }

  wordStatsOn(path) {
    return !!path && (this.plugin.settings.wordStatsPages || []).includes(path);
  }

  toggleWordStats(path) {
    if (!path) return;
    const S = this.plugin.settings;
    const on = !this.wordStatsOn(path);
    S.wordStatsPages = (S.wordStatsPages || []).filter((p) => p !== path);
    if (on) S.wordStatsPages.push(path);
    this.plugin.saveSettings();
    new Notice(on ? t("wordsOn") : t("wordsOff"));
    this.plugin.eachComponent((c) => {
      if (c.__bdTargetPath === path) {
        if (!on && c.__bd) c.__bd.words.clear();
        this.refreshNow(c);
      }
    });
  }

  updateClear(component) {
    const st = component.__bd, btn = component.__bdClear;
    if (!st || !btn) return;
    const on = !!(st.include.size || st.exclude.size || st.text
      || (st.nameInc && st.nameInc.size) || (st.nameExc && st.nameExc.size)
      || (st.words && st.words.size));
    btn.toggleClass("is-idle", !on);
    btn.disabled = !on;
  }

  onChipClick(component, key, shift) {
    const st = component.__bd;
    if (shift) {
      if (st.exclude.has(key)) st.exclude.delete(key);
      else { st.exclude.add(key); st.include.delete(key); }
    } else {
      if (st.include.has(key)) st.include.delete(key);
      else { st.include.add(key); st.exclude.delete(key); }
    }
    this.refreshNow(component);
  }
}
