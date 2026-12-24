import test from "node:test";
import assert from "node:assert/strict";
import {
  getFileItemEl,
  getFileTitleEl,
  hookResultListChanged,
  hookResultListSort,
  setDomComponent,
} from "../src/host/obsidian-backlinks-adapter.js";
import { hookSort } from "../src/ui/sort-sections.js";
import { FilterController } from "../src/ui/filter-toolbar.js";
import { MatchRenderer } from "../src/ui/match-renderer.js";
import { ShapeGuard, UndoRegistry } from "../src/host/undo-registry.js";
import { RelationCache } from "../src/host/vault-index.js";
import { DEFAULTS } from "../src/core/settings.js";

function makeEl(tag = "div", cls = "") {
  const classes = new Set(String(cls || "").split(/\s+/).filter(Boolean));
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    children: [],
    parentElement: null,
    textContent: "",
    isConnected: true,
    get firstChild() { return el.children[0] || null; },
    addClass(...names) { for (const n of names) if (n) classes.add(n); },
    removeClass(...names) { for (const n of names) classes.delete(n); },
    hasClass(n) { return classes.has(n); },
    toggleClass(n, on) {
      const next = on === undefined ? !classes.has(n) : !!on;
      if (next) classes.add(n);
      else classes.delete(n);
    },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.get(k); },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    appendChild(child) {
      if (child.parentElement) child.detach();
      child.parentElement = el;
      el.children.push(child);
      return child;
    },
    insertBefore(child, ref) {
      if (child.parentElement) child.detach();
      child.parentElement = el;
      const idx = ref ? el.children.indexOf(ref) : -1;
      if (idx >= 0) el.children.splice(idx, 0, child);
      else el.children.push(child);
      return child;
    },
    detach() {
      if (!el.parentElement) return;
      const p = el.parentElement;
      p.children = p.children.filter((c) => c !== el);
      el.parentElement = null;
    },
    remove() { el.detach(); },
    after(...nodes) {
      if (!el.parentElement) return;
      const p = el.parentElement;
      const idx = p.children.indexOf(el);
      if (idx < 0) return;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.parentElement) n.detach();
        n.parentElement = p;
        p.children.splice(idx + 1 + i, 0, n);
      }
    },
    createDiv(opts) {
      const c = makeEl("div", typeof opts === "string" ? opts : (opts?.cls || ""));
      if (opts && typeof opts === "object" && opts.text) c.textContent = opts.text;
      return el.appendChild(c);
    },
    createSpan(opts) {
      const c = makeEl("span", typeof opts === "string" ? opts : (opts?.cls || ""));
      if (opts && typeof opts === "object" && opts.text) c.textContent = opts.text;
      return el.appendChild(c);
    },
    matches(sel) {
      if (sel.startsWith(":scope > ")) sel = sel.slice(9);
      const parts = sel.split(".").filter(Boolean);
      return parts.every((clsName) => classes.has(clsName));
    },
    closest(sel) {
      let cur = el;
      while (cur) {
        if (cur.matches(sel)) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    querySelector(sel) {
      return el.querySelectorAll(sel)[0] || null;
    },
    querySelectorAll(sel) {
      const directOnly = sel.startsWith(":scope > ");
      const clsSel = directOnly ? sel.slice(9) : sel;
      const out = [];
      const walk = (node, depth) => {
        for (const ch of node.children) {
          if (ch.matches(clsSel)) out.push(ch);
          if (!directOnly || depth === 0) {
            if (!directOnly) walk(ch, depth + 1);
          }
        }
      };
      walk(el, 0);
      return out;
    },
  };
  return el;
}

globalThis.createDiv = (opts) => makeEl("div", typeof opts === "string" ? opts : (opts?.cls || ""));
globalThis.createSpan = (opts) => makeEl("span", typeof opts === "string" ? opts : (opts?.cls || ""));

function makeFileDom(file, { withSelfEl = false, showTitle = true } = {}) {
  const el = makeEl("div", "tree-item search-result");
  let titleEl = null;
  if (showTitle) {
    titleEl = el.createDiv("tree-item-self search-result-file-title is-clickable");
    titleEl.createDiv("tree-item-inner").textContent = file.basename;
  }
  const fd = {
    file,
    el,
    containerEl: el,
    rendered: true,
    vChildren: { _children: [] },
    content: "",
    result: { content: [] },
    separateMatches: false,
  };
  if (withSelfEl && titleEl) fd.selfEl = titleEl;
  return fd;
}

function makeFakeApp(resolvedLinks = {}, caches = {}) {
  return {
    metadataCache: {
      resolvedLinks,
      unresolvedLinks: {},
      getFileCache: (f) => caches[f.path] || {},
      getFirstLinkpathDest: (lp) => ({ path: lp + ".md" }),
      getTags: () => ({}),
    },
    vault: { getMarkdownFiles: () => [] },
  };
}

test("getFileTitleEl and getFileItemEl handle Obsidian 1.15, 1.16.2, and showTitle:false", () => {
  const file = { path: "A.md", basename: "A", extension: "md" };
  const fd15 = makeFileDom(file, { withSelfEl: true });
  const fd16 = makeFileDom(file, { withSelfEl: false });
  const fdNoTitle = makeFileDom(file, { withSelfEl: false, showTitle: false });

  assert.equal(getFileTitleEl(fd15), fd15.selfEl);
  assert.equal(getFileItemEl(fd15), fd15.el);

  assert.ok(getFileTitleEl(fd16));
  assert.equal(getFileTitleEl(fd16).hasClass("tree-item-self"), true);
  assert.equal(getFileItemEl(fd16), fd16.el);

  assert.equal(getFileTitleEl(fdNoTitle), null);
  assert.equal(getFileItemEl(fdNoTitle), fdNoTitle.el);
});

test("Obsidian 1.16.2 regression: recomputeBacklink stopLoader updates count to 6 and renders headers/why without selfEl", () => {
  const target = { path: "DeepMind.md", basename: "DeepMind", extension: "md" };
  const files = [
    { path: "哈萨比斯.md", basename: "哈萨比斯", extension: "md" },
    { path: "AI is eating the world.md", basename: "AI is eating the world", extension: "md" },
    { path: "日记/2026_08_09.md", basename: "2026_08_09", extension: "md" },
    { path: "日记/2025_08_13.md", basename: "2025_08_13", extension: "md" },
    { path: "日记/2025_03_19.md", basename: "2025_03_19", extension: "md" },
    { path: "日记/2025_01_28.md", basename: "2025_01_28", extension: "md" },
  ];
  const resolvedLinks = {
    "哈萨比斯.md": { "DeepMind.md": 1 },
    "DeepMind.md": { "哈萨比斯.md": 1 },
    "AI is eating the world.md": { "DeepMind.md": 1 },
  };
  const caches = {
    "哈萨比斯.md": { frontmatterLinks: [{ key: "sons", link: "DeepMind" }] },
  };
  const app = makeFakeApp(resolvedLinks, caches);
  const undoRegistry = new UndoRegistry();
  const shapeGuard = new ShapeGuard();
  const plugin = {
    app,
    settings: { ...DEFAULTS, journalFolder: "日记", journalFormat: "YYYY_MM_DD" },
    relationCache: new RelationCache(app),
    undoOnBound: (o, fn, k) => undoRegistry.undoOn(o, fn, k),
    shapeOkBound: (f, ok, w) => shapeGuard.shapeOk(f, ok, w),
  };

  // Obsidian 1.16.2 FileResultDom: NO selfEl property!
  const children = files.map((f) => makeFileDom(f, { withSelfEl: false }));
  const emptyStateEl = makeEl("div", "search-empty-state");
  const rootEl = makeEl("div", "backlink-results");
  let countText = "0";
  const dom = {
    el: rootEl,
    emptyStateEl,
    working: false,
    vChildren: {
      _children: children,
      sort(cmp) { this._children.sort(cmp); },
      hasChildren() { return this._children.length > 0; },
    },
    infinityScroll: { queueCompute() {}, invalidateAll() {} },
    changed() { this.onChange(); },
    onChange() {},
    getMatchCount() { return this.vChildren._children.length; },
    stopLoader() {
      this.working = false;
      this.changed.cancel();
      this.onChange();
    },
  };
  dom.changed.cancel = () => {};
  dom.changed.run = () => {};

  const comp = { __bdTargetPath: target.path, __bd: { yearOpen: new Set() } };
  setDomComponent(dom, comp);

  assert.equal(hookResultListChanged(dom, {
    onChanged: () => {},
    shapeOk: plugin.shapeOkBound,
    undoOn: plugin.undoOnBound,
  }), true);
  assert.equal(hookSort(plugin, dom), true);

  // Simulate Obsidian recomputeBacklink onStop callback
  const updateCount = () => { countText = String(dom.getMatchCount()); };
  assert.doesNotThrow(() => {
    dom.stopLoader();
    updateCount();
  });

  assert.equal(countText, "6");
  const hasHeads = dom.vChildren._children.some((fd) => fd.el.querySelectorAll(":scope > .bd-heads").length > 0);
  assert.equal(hasHeads, true);
  // First sorted page must be 哈萨比斯 (mutual + property link) and must render .bd-why
  assert.equal(dom.vChildren._children[0].file.basename, "哈萨比斯");
  const titleEl = getFileTitleEl(dom.vChildren._children[0]);
  assert.equal(titleEl.querySelectorAll(".bd-why").length, 1);

  undoRegistry.undoAll();
});

test("hookResultListChanged forwards cancel() and run() to both orig and custom sort debounce (1.3.2 regression)", () => {
  let origCancelled = 0;
  let origRan = 0;
  const origChanged = function () {};
  origChanged.cancel = () => { origCancelled++; };
  origChanged.run = () => { origRan++; return "orig"; };

  const dom = {
    el: makeEl("div"),
    emptyStateEl: makeEl("div"),
    vChildren: { _children: [], sort() {}, hasChildren: () => false },
    infinityScroll: { queueCompute() {} },
    changed: origChanged,
    onChange() {},
  };
  const undoRegistry = new UndoRegistry();
  const shapeGuard = new ShapeGuard();
  hookResultListChanged(dom, {
    onChanged: () => {},
    shapeOk: (f, ok, w) => shapeGuard.shapeOk(f, ok, w),
    undoOn: (o, fn, k) => undoRegistry.undoOn(o, fn, k),
  });

  assert.equal(typeof dom.changed.cancel, "function");
  assert.equal(typeof dom.changed.run, "function");
  assert.equal(dom.changed.cancel(), dom.changed);
  assert.equal(origCancelled, 1);
  assert.equal(dom.changed.run(), "orig");
  assert.equal(origRan, 1);

  let sortRuns = 0;
  dom.infinityScroll.queueCompute = () => { sortRuns++; };
  hookSort({
    app: makeFakeApp(),
    settings: { ...DEFAULTS },
    relationCache: new RelationCache(makeFakeApp()),
    shapeOkBound: (f, ok, w) => shapeGuard.shapeOk(f, ok, w),
    undoOnBound: (o, fn, k) => undoRegistry.undoOn(o, fn, k),
  }, dom);
  sortRuns = 0;
  dom.changed();
  dom.changed.run();
  assert.equal(sortRuns, 1);
  dom.changed();
  dom.changed.cancel();
  undoRegistry.undoAll();
});

test("applyFilter and shrinkTitleHitArea work on Obsidian 1.16.2 FileResultDom without selfEl", () => {
  const wikiFile = { path: "wiki/DeepMind.md", basename: "DeepMind", extension: "md" };
  const pageFile = { path: "notes/Other.md", basename: "Other", extension: "md" };
  const wikiFd = makeFileDom(wikiFile, { withSelfEl: false });
  const pageFd = makeFileDom(pageFile, { withSelfEl: false });
  const matchEl = makeEl("div", "search-result-file-match");
  pageFd.vChildren._children.push({
    el: matchEl,
    parentDom: pageFd,
    content: "no matching keyword here",
    cache: {},
    start: 0,
    end: 24,
    matches: [[0, 2]],
    __bdRange: { start: 0, end: 24 },
  });

  const plugin = {
    app: makeFakeApp(),
    settings: { ...DEFAULTS, separateFolder: "wiki" },
  };
  const filter = new FilterController(plugin);
  const comp = {
    backlinkDom: { vChildren: { _children: [wikiFd, pageFd] } },
    unlinkedDom: null,
    __bdTargetPath: "DeepMind.md",
    __bd: { include: new Set(), exclude: new Set(), text: "arxiv", nameInc: new Set(), nameExc: new Set(), words: new Set() },
  };
  filter.applyFilter(comp);
  assert.equal(wikiFd.el.hasClass("bd-hidden"), true);
  assert.equal(pageFd.el.hasClass("bd-hidden"), true);

  comp.__bd.text = "";
  filter.applyFilter(comp);
  assert.equal(pageFd.el.hasClass("bd-hidden"), false);

  const renderer = new MatchRenderer(plugin);
  renderer.shrinkTitleHitArea(pageFd);
  assert.equal(getFileTitleEl(pageFd).hasClass("bd-title-row"), true);
});

test("hookResultListSort isolates afterSort errors so queueCompute and stopLoader still update count to 6", () => {
  const children = Array.from({ length: 6 }, (_, i) => makeFileDom({ path: `N${i}.md`, basename: `N${i}`, extension: "md" }, { withSelfEl: false }));
  let queued = 0;
  let countText = "0";
  const origError = console.error;
  console.error = () => {};
  const dom = {
    el: makeEl("div"),
    emptyStateEl: makeEl("div", "search-empty-state"),
    working: true,
    showingEmptyState: false,
    vChildren: {
      _children: children,
      sort(cmp) { this._children.sort(cmp); },
      hasChildren() { return this._children.length > 0; },
    },
    infinityScroll: { queueCompute() { queued++; } },
    changed() { this.onChange(); },
    onChange() {},
    getMatchCount() { return this.vChildren._children.length; },
    stopLoader() {
      this.working = false;
      this.changed.cancel();
      this.onChange();
    },
  };
  dom.changed.cancel = () => {};
  const undoRegistry = new UndoRegistry();
  const shapeGuard = new ShapeGuard();
  try {
    hookResultListSort(dom, {
      compareFiles: (a, b) => a.file.basename.localeCompare(b.file.basename),
      afterSort: () => { throw new Error("boom in afterSort"); },
      shapeOk: (f, ok, w) => shapeGuard.shapeOk(f, ok, w),
      undoOn: (o, fn, k) => undoRegistry.undoOn(o, fn, k),
    });
    queued = 0;
    assert.doesNotThrow(() => {
      dom.stopLoader();
      countText = String(dom.getMatchCount());
    });
    assert.equal(queued, 1);
    assert.equal(countText, "6");
    assert.equal(dom.showingEmptyState, false);
  } finally {
    console.error = origError;
    undoRegistry.undoAll();
  }
});

test("hookResultListSort createSortContext creates a fresh relation cache per onChange when target changes", () => {
  const fA = { path: "A.md", basename: "A", extension: "md" };
  const fB = { path: "B.md", basename: "B", extension: "md" };
  const seenTargets = [];
  const dom = {
    el: makeEl("div"),
    emptyStateEl: makeEl("div"),
    working: false,
    showingEmptyState: false,
    vChildren: {
      _children: [makeFileDom(fA), makeFileDom(fB)],
      sort(cmp) { this._children.sort(cmp); },
      hasChildren() { return this._children.length > 0; },
    },
    infinityScroll: { queueCompute() {} },
    onChange() {},
  };
  const comp = { __bdTargetPath: "Target1.md", __bd: { yearOpen: new Set() } };
  setDomComponent(dom, comp);
  const app = makeFakeApp({
    "A.md": { "Target1.md": 5 },
    "B.md": { "Target2.md": 5 },
  });
  const baseCache = new RelationCache(app);
  const plugin = {
    app,
    settings: { ...DEFAULTS },
    relationCache: {
      relation(srcFile, targetPath) {
        seenTargets.push(`${srcFile.path}->${targetPath}`);
        return baseCache.relation(srcFile, targetPath);
      },
    },
    shapeOkBound: (f, ok, w) => new ShapeGuard().shapeOk(f, ok, w),
    undoOnBound: () => {},
  };
  const undoRegistry = new UndoRegistry();
  plugin.undoOnBound = (o, fn, k) => undoRegistry.undoOn(o, fn, k);

  hookSort(plugin, dom);
  assert.equal(dom.vChildren._children[0].file.path, "A.md");
  assert.ok(seenTargets.some((x) => x.endsWith("->Target1.md")));

  seenTargets.length = 0;
  comp.__bdTargetPath = "Target2.md";
  dom.onChange();
  assert.equal(dom.vChildren._children[0].file.path, "B.md");
  assert.ok(seenTargets.every((x) => x.endsWith("->Target2.md")));
  undoRegistry.undoAll();
});
