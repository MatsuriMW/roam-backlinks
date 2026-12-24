import { Keymap, setIcon } from "obsidian";
import { t } from "../i18n/i18n.js";
import { sepFolder } from "../core/settings.js";
import { offsetToLine, snippetText } from "../core/block-range.js";
import { buildClusters, cooccurStrength, isClusterActive, keyLabel } from "../core/cooccur.js";
import { rankWords, wordPairs, wordsOf } from "../core/word-stats.js";
import { eachFileDom } from "../host/obsidian-backlinks-adapter.js";
import { openAt } from "../host/reveal-line.js";

export function refreshNameChips(ctrl, component) {
  const bar = component.__bdNameBar;
  if (!bar) return;
  const names = component.__bdNames || [];
  const st = component.__bd;
  bar.empty();
  bar.toggle(names.length > 1);
  if (names.length < 2) return;
  const counts = new Map(names.map((n) => [n, { linked: 0, unlinked: 0 }]));
  for (const [dom, key] of [[component.backlinkDom, "linked"], [component.unlinkedDom, "unlinked"]]) {
    eachFileDom(dom, (fd) => {
      if (ctrl.isWiki(fd)) return;
      for (const m of ctrl.fileMatches(fd)) {
        for (const f of ctrl.formsOf(component, m)) if (counts.get(f)) counts.get(f)[key]++;
      }
    });
  }
  bar.createSpan({ cls: "bd-names-label", text: t("names") });
  names.forEach((n, i) => {
    const c = counts.get(n);
    const chip = bar.createSpan({ cls: "bd-chip bd-name-chip" });
    chip.toggleClass("bd-chip-inc", st.nameInc.has(n));
    chip.toggleClass("bd-chip-exc", st.nameExc.has(n));
    chip.createSpan({ cls: "bd-chip-name", text: n });
    chip.createSpan({ cls: "bd-chip-count", text: String(c.linked + c.unlinked) });
    chip.setAttribute("aria-label", t("nameTip", i === 0, c.linked, c.unlinked));
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      if (e.shiftKey) {
        if (st.nameExc.has(n)) st.nameExc.delete(n);
        else { st.nameExc.add(n); st.nameInc.delete(n); }
      } else {
        if (st.nameInc.has(n)) st.nameInc.delete(n);
        else { st.nameInc.add(n); st.nameExc.delete(n); }
      }
      ctrl.refreshNow(component);
    });
  });
}

export function refreshChips(ctrl, component, data) {
  const S = ctrl.plugin.settings;
  const chips = component.__bdChips;
  if (!chips) return;
  const st = component.__bd;
  const counts = (data && data.counts) || ctrl.collectCooccur(component).counts;
  for (const k of st.include) if (!counts.has(k)) counts.set(k, { label: keyLabel(k), count: 0 });
  for (const k of st.exclude) if (!counts.has(k)) counts.set(k, { label: keyLabel(k), count: 0 });
  const N = ctrl.plugin.app.vault.getMarkdownFiles().length;
  const score = (k, co) => cooccurStrength(co, ctrl.plugin.relationCache.keyDf(k), N);
  const entries = Array.from(counts.entries());
  if (S.rankByStrength) entries.sort((a, b) => score(b[0], b[1].count) - score(a[0], a[1].count) || b[1].count - a[1].count || a[1].label.localeCompare(b[1].label));
  else entries.sort((a, b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label));
  const active = st.include.size + st.exclude.size;
  if (component.__bdToggle) {
    component.__bdToggle.setText(active ? `${t("cooccur")} · ${active}` : (entries.length ? `${t("cooccur")} · ${entries.length}` : t("cooccur")));
  }
  ctrl.updateClear(component);
  chips.toggle(st.open && entries.length > 0);
  chips.empty();
  if (!st.open) return;
  for (const [k, info] of entries) {
    const chip = chips.createSpan({ cls: "bd-chip" });
    chip.toggleClass("bd-chip-inc", st.include.has(k));
    chip.toggleClass("bd-chip-exc", st.exclude.has(k));
    chip.createSpan({ cls: "bd-chip-name", text: info.label });
    chip.createSpan({ cls: "bd-chip-count", text: String(info.count) });
    chip.setAttribute("aria-label", t("chipTip", info.count, score(k, info.count).toFixed(1)));
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      ctrl.onChipClick(component, k, e.shiftKey);
    });
  }
}

export function refreshWords(ctrl, component) {
  const plugin = ctrl.plugin;
  const box = component.__bdWords;
  const st = component.__bd;
  const on = ctrl.wordStatsOn(component.__bdTargetPath);
  if (component.__bdWordsBtn) component.__bdWordsBtn.toggleClass("is-active", on);
  if (!box) return;
  box.empty();
  box.toggle(on);
  if (!on) return;
  plugin.wordIndex.ensureWordDict();
  const own = new Set();
  for (const n of component.__bdNames || []) {
    own.add(n.toLowerCase());
    for (const w of wordsOf(n)) own.add(w);
  }
  const docs = [];
  eachFileDom(component.backlinkDom, (fd) => {
    if (ctrl.isWiki(fd)) return;
    for (const m of ctrl.fileMatches(fd)) {
      docs.push(new Set(wordsOf(ctrl.matchText(m)).filter((w) => !own.has(w))));
    }
  });
  const bg = plugin.wordIndex.getOrStart(
    () => plugin.unloaded,
    () => plugin.eachComponent((c) => { if (ctrl.wordStatsOn(c.__bdTargetPath)) ctrl.refreshNow(c); }),
  );
  const ranked = rankWords(docs, bg);
  box.createDiv({ cls: "bd-words-head", text: t("wordsHead", docs.length, !!bg) });
  if (!ranked.length) {
    box.createDiv({ cls: "bd-words-head", text: t("wordsNone") });
    return;
  }
  const chips = box.createDiv({ cls: "bd-chips" });
  for (const { w, c, s } of ranked.slice(0, 30)) {
    const chip = chips.createSpan({ cls: "bd-chip" });
    chip.toggleClass("bd-chip-inc", st.words.has(w));
    chip.createSpan({ cls: "bd-chip-name", text: w });
    chip.createSpan({ cls: "bd-chip-count", text: String(c) });
    chip.setAttribute("aria-label", t("wordTip", c, s.toFixed(1)));
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      if (st.words.has(w)) st.words.delete(w);
      else st.words.add(w);
      ctrl.refreshNow(component);
    });
  }
  const pairs = wordPairs(docs, ranked.slice(0, 40).map((r) => r.w), 12);
  if (!pairs.length) return;
  const row = box.createDiv({ cls: "bd-chips" });
  row.createSpan({ cls: "bd-names-label", text: t("wordsPairs") });
  for (const p of pairs) {
    const chip = row.createSpan({ cls: "bd-chip" });
    chip.toggleClass("bd-chip-inc", st.words.size === 2 && st.words.has(p.a) && st.words.has(p.b));
    chip.createSpan({ cls: "bd-chip-name", text: `${p.a} · ${p.b}` });
    chip.createSpan({ cls: "bd-chip-count", text: String(p.c) });
    chip.setAttribute("aria-label", t("pairTip", p.c, p.ca, p.cb));
    chip.addEventListener("click", (e) => {
      e.preventDefault();
      const same = st.words.size === 2 && st.words.has(p.a) && st.words.has(p.b);
      st.words.clear();
      if (!same) {
        st.words.add(p.a);
        st.words.add(p.b);
      }
      ctrl.refreshNow(component);
    });
  }
}

export function renderWikiLinks(ctrl, component) {
  const plugin = ctrl.plugin;
  const box = component.__bdWiki;
  if (!box) return;
  box.empty();
  const files = [];
  eachFileDom(component.backlinkDom, (fd) => { if (ctrl.isWiki(fd)) files.push(fd.file); });
  box.toggle(files.length > 0);
  if (!files.length) return;
  const sep = sepFolder(plugin.settings);
  box.createSpan({ cls: "bd-wiki-label", text: plugin.settings.separateLabel || sep.replace(/\/$/, "") });
  for (const f of files) {
    const a = box.createEl("a", { cls: "bd-wiki-link", text: f.basename, attr: { "aria-label": t("openTip") } });
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (plugin.settings.shiftStack && e.shiftKey) plugin.openStackedFile(f, 0);
      else plugin.app.workspace.getLeaf(Keymap.isModEvent(e)).openFile(f);
    });
    a.addEventListener("mouseover", (e) => plugin.app.workspace.trigger("hover-link", {
      event: e, source: "search", hoverParent: box, targetEl: a, linktext: f.path, sourcePath: component.__bdTargetPath || "",
    }));
  }
}

export function renderGroups(ctrl, component, data) {
  const box = component.__bdGroups;
  if (!box) return;
  const st = component.__bd;
  box.toggle(!!st.group);
  box.empty();
  if (!st.group) return;
  if (!data) data = ctrl.collectCooccur(component);
  const N = ctrl.plugin.app.vault.getMarkdownFiles().length;
  const scoreFn = (k, co) => cooccurStrength(co, ctrl.plugin.relationCache.keyDf(k), N);
  const { top, topSet, groups, other } = buildClusters(data.counts, data.items, scoreFn, ctrl.plugin.settings.groupMax);
  if (!top.length && !other.length) {
    box.createDiv({ cls: "bd-group-empty", text: t("noGroups") });
    return;
  }
  for (const [k, info] of top) renderGroup(ctrl, component, box, k, info.label, groups.get(k), topSet);
  if (other.length) renderGroup(ctrl, component, box, "__other", t("other"), other, topSet);
}

function onlyCluster(ctrl, component, key, topSet) {
  const st = component.__bd;
  const on = isClusterActive(st, key, topSet);
  st.include.clear();
  st.exclude.clear();
  if (!on) {
    if (key === "__other") for (const k of topSet) st.exclude.add(k);
    else st.include.add(key);
  }
  ctrl.refreshNow(component);
}

function renderGroup(ctrl, component, box, key, label, items, topSet) {
  const plugin = ctrl.plugin;
  const st = component.__bd;
  const collapsed = st.groupCollapsed && st.groupCollapsed.has(key);
  const sec = box.createDiv({ cls: "bd-group" });
  const head = sec.createDiv({ cls: "bd-group-head" });
  head.toggleClass("is-collapsed", !!collapsed);
  const tw = head.createSpan({ cls: "bd-group-twist" });
  setIcon(tw, "right-triangle");
  head.createSpan({ cls: "bd-group-name", text: label });
  const cnt = head.createSpan({ cls: "bd-group-count", text: String(items.length) });
  const activeTop = topSet || new Set();
  const only = isClusterActive(st, key, activeTop);
  cnt.toggleClass("is-active", only);
  cnt.setAttribute("aria-label", only ? t("clusterOn") : t("clusterOff"));
  cnt.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    onlyCluster(ctrl, component, key, activeTop);
  });
  const list = sec.createDiv({ cls: "bd-group-list" });
  list.toggle(!collapsed);
  head.addEventListener("click", (e) => {
    e.preventDefault();
    const s = st.groupCollapsed || (st.groupCollapsed = new Set());
    const now = !head.hasClass("is-collapsed");
    head.toggleClass("is-collapsed", now);
    list.toggle(!now);
    if (now) s.add(key);
    else s.delete(key);
  });
  for (const it of items) {
    const m = it.m;
    const file = m.parentDom && m.parentDom.file;
    const range = m.__bdRange || ctrl.rangeOf(m);
    const line = offsetToLine(m.content, range.start);
    const row = list.createDiv({ cls: "bd-group-item", attr: { "aria-label": t("jumpRowTip") } });
    if (file) row.createSpan({ cls: "bd-group-file", text: file.basename });
    row.createSpan({ cls: "bd-group-snip", text: snippetText(m.content, range) });
    row.addEventListener("click", (e) => {
      e.preventDefault();
      if (plugin.settings.shiftStack && e.shiftKey) plugin.openStackedFile(file, line);
      else openAt(plugin.app, file, line, Keymap.isModEvent(e));
    });
  }
}
