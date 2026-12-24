import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";

function makeStyle() {
  const map = new Map();
  return {
    setProperty(k, v) { map.set(k, String(v)); },
    removeProperty(k) { map.delete(k); },
    getPropertyValue(k) { return map.get(k) || ""; },
  };
}

function makeFakeEl(tag = "div", opts = null) {
  const clsStr = typeof opts === "string" ? opts : (opts?.cls || "");
  const classes = new Set(String(clsStr).split(/\s+/).filter(Boolean));
  const attrs = new Map();
  const listeners = new Map();
  const el = {
    tagName: tag.toUpperCase(),
    children: [],
    get childNodes() { return el.children; },
    parentElement: null,
    textContent: typeof opts === "object" && opts?.text ? String(opts.text) : "",
    value: "",
    disabled: false,
    hidden: false,
    isConnected: true,
    style: makeStyle(),
    classList: {
      add: (...ns) => el.addClass(...ns),
      remove: (...ns) => el.removeClass(...ns),
      contains: (n) => el.hasClass(n),
      toggle: (n, on) => el.toggleClass(n, on),
    },
    get firstChild() { return el.children[0] || null; },
    get lastChild() { return el.children[el.children.length - 1] || null; },
    addClass(...names) { for (const n of names) if (n) for (const p of String(n).split(/\s+/)) if (p) classes.add(p); },
    removeClass(...names) { for (const n of names) for (const p of String(n).split(/\s+/)) if (p) classes.delete(p); },
    hasClass(n) { return classes.has(n); },
    toggleClass(n, on) {
      const next = on === undefined ? !classes.has(n) : !!on;
      if (next) classes.add(n);
      else classes.delete(n);
      return next;
    },
    setText(t) { el.textContent = String(t ?? ""); return el; },
    appendText(t) { el.textContent += String(t ?? ""); return el; },
    setAttribute(k, v) { attrs.set(k, String(v)); },
    getAttribute(k) { return attrs.get(k); },
    removeAttribute(k) { attrs.delete(k); },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    removeEventListener(type, fn) {
      const arr = listeners.get(type);
      if (!arr) return;
      listeners.set(type, arr.filter((x) => x !== fn));
    },
    dispatchEvent(evt) {
      const e = Object.assign({
        target: el,
        defaultPrevented: false,
        shiftKey: false,
        metaKey: false,
        ctrlKey: false,
        preventDefault() { this.defaultPrevented = true; },
        stopPropagation() {},
        stopImmediatePropagation() {},
      }, evt);
      const list = listeners.get(e.type);
      if (list) for (const fn of list.slice()) fn(e);
      return !e.defaultPrevented;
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
    after(...nodes) {
      if (!el.parentElement) return;
      const p = el.parentElement;
      const idx = p.children.indexOf(el);
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (n.parentElement) n.detach();
        n.parentElement = p;
        p.children.splice(idx + 1 + i, 0, n);
      }
    },
    replaceWith(next) {
      if (!el.parentElement) return;
      const p = el.parentElement;
      const idx = p.children.indexOf(el);
      el.parentElement = null;
      if (next.parentElement) next.detach();
      next.parentElement = p;
      p.children.splice(idx, 1, next);
    },
    cloneNode() {
      const copy = makeFakeEl(el.tagName.toLowerCase(), { cls: [...classes].join(" "), text: el.textContent });
      for (const [k, v] of attrs) copy.setAttribute(k, v);
      return copy;
    },
    detach() {
      if (!el.parentElement) return;
      const p = el.parentElement;
      p.children = p.children.filter((c) => c !== el);
      el.parentElement = null;
    },
    remove() { el.detach(); },
    empty() {
      for (const ch of el.children) ch.parentElement = null;
      el.children = [];
      el.textContent = "";
    },
    toggle(on) { el.hidden = !on; },
    createDiv(o) { return el.appendChild(makeFakeEl("div", o)); },
    createSpan(o) { return el.appendChild(makeFakeEl("span", o)); },
    createEl(tagName, o) {
      const c = makeFakeEl(tagName, o);
      if (o?.attr) for (const [k, v] of Object.entries(o.attr)) c.setAttribute(k, v);
      return el.appendChild(c);
    },
    matches(single) {
      const s = single.trim();
      if (!s) return false;
      const tagMatch = s.match(/^[a-z0-9-]+/i);
      if (tagMatch && tagMatch[0].toUpperCase() !== el.tagName) return false;
      for (const m of s.matchAll(/\.([a-zA-Z0-9_-]+)/g)) {
        if (!classes.has(m[1])) return false;
      }
      return true;
    },
    closest(sel) {
      const parts = String(sel).split(",").map((s) => s.trim());
      let cur = el;
      while (cur) {
        if (parts.some((p) => cur.matches(p))) return cur;
        cur = cur.parentElement;
      }
      return null;
    },
    querySelector(sel) { return el.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      const groups = String(sel).split(",").map((s) => s.trim()).filter(Boolean);
      const out = [];
      const seen = new Set();
      for (const g of groups) {
        const directOnly = g.startsWith(":scope > ");
        const clean = directOnly ? g.slice(9).trim() : g;
        const tokens = clean.split(/\s+/);
        const matchChain = (node) => {
          if (!node.matches(tokens[tokens.length - 1])) return false;
          let cur = node.parentElement;
          for (let i = tokens.length - 2; i >= 0; i--) {
            while (cur && !cur.matches(tokens[i])) cur = cur.parentElement;
            if (!cur) return false;
            cur = cur.parentElement;
          }
          return true;
        };
        const walk = (node, depth) => {
          for (const ch of node.children) {
            const ok = directOnly ? (depth === 0 && ch.matches(clean)) : matchChain(ch);
            if (ok && !seen.has(ch)) { seen.add(ch); out.push(ch); }
            if (!directOnly) walk(ch, depth + 1);
          }
        };
        walk(el, 0);
      }
      return out;
    },
  };
  if (typeof opts === "object" && opts?.attr) {
    for (const [k, v] of Object.entries(opts.attr)) el.setAttribute(k, v);
  }
  return el;
}

function makeEmitter() {
  const map = new Map();
  return {
    on(evt, fn) {
      if (!map.has(evt)) map.set(evt, []);
      map.get(evt).push(fn);
      return { evt, fn };
    },
    offref(ref) {
      if (!ref || !map.has(ref.evt)) return;
      map.set(ref.evt, map.get(ref.evt).filter((x) => x !== ref.fn));
    },
    trigger(evt, ...args) {
      const list = map.get(evt);
      if (list) for (const fn of list.slice()) fn(...args);
    },
  };
}

function loadBuiltPlugin() {
  const mainPath = path.resolve("main.js");
  const req = createRequire(import.meta.url);
  const obsidianStub = req(path.resolve("test/helpers/obsidian-stub.mjs"));
  const code = fs.readFileSync(mainPath, "utf8");
  const mod = { exports: {} };
  const fakeRequire = (id) => (id === "obsidian" ? obsidianStub : req(id));
  vm.runInThisContext(`(function(require, module, exports){${code}\n})`, { filename: mainPath })(
    fakeRequire,
    mod,
    mod.exports,
  );
  return mod.exports;
}

function createObsidian1162Env() {
  const origWindow = globalThis.window;
  const origDocument = globalThis.document;
  const origCreateDiv = globalThis.createDiv;
  const origCreateSpan = globalThis.createSpan;
  const origCreateEl = globalThis.createEl;
  const origNodeFilter = globalThis.NodeFilter;

  const doc = makeFakeEl("document");
  doc.body = makeFakeEl("body");
  doc.activeElement = null;
  doc.createTreeWalker = () => ({ nextNode: () => false });
  const win = { document: doc, getSelection: () => ({ isCollapsed: true }) };
  globalThis.window = win;
  globalThis.document = doc;
  globalThis.createDiv = (o) => makeFakeEl("div", o);
  globalThis.createSpan = (o) => makeFakeEl("span", o);
  globalThis.createEl = (tag, o) => makeFakeEl(tag, o);
  globalThis.NodeFilter = { SHOW_TEXT: 4 };

  const deep = { path: "DeepMind.md", basename: "DeepMind", name: "DeepMind.md", extension: "md" };
  const alpha = { path: "Alpha.md", basename: "Alpha", name: "Alpha.md", extension: "md" };
  const pageMutual = { path: "哈萨比斯.md", basename: "哈萨比斯", name: "哈萨比斯.md", extension: "md" };
  const pageRegular = { path: "AI.md", basename: "AI", name: "AI.md", extension: "md" };
  const jRecent = { path: "日记/2026_12_01.md", basename: "2026_12_01", name: "2026_12_01.md", extension: "md" };
  const jOld1 = { path: "日记/2024_05_10.md", basename: "2024_05_10", name: "2024_05_10.md", extension: "md" };
  const jOld2 = { path: "日记/2024_05_12.md", basename: "2024_05_12", name: "2024_05_12.md", extension: "md" };
  const wikiPage = { path: "wiki/DeepMind.md", basename: "DeepMind", name: "DeepMind.md", extension: "md" };

  const allFiles = [deep, alpha, pageMutual, pageRegular, jRecent, jOld1, jOld2, wikiPage];
  const fileContents = new Map([
    [pageMutual.path, "# 人物\n- 创始人\n\t- sons: [[DeepMind]] ^blk1"],
    [pageRegular.path, "- 关于 [[DeepMind]] 与 [[Alpha]] 的讨论 arxiv\n- 重复项 [[DeepMind]] 与 [[Alpha]] 强化学习"],
    [jRecent.path, "- 今日看 [[DeepMind]] 与 [[Alpha]] 强化学习 思维链"],
    [jOld1.path, "- 旧记录 [[DeepMind]] 思维链"],
    [jOld2.path, "- 另一条旧记录 [[DeepMind]]"],
    [wikiPage.path, "- wiki 摘要 [[DeepMind]]"],
  ]);

  const makeCache = (f) => {
    if (f.path === pageMutual.path) {
      return {
        frontmatterLinks: [{ key: "sons", link: "DeepMind" }],
        headings: [{ level: 1, heading: "人物", position: { start: { line: 0, col: 0, offset: 0 }, end: { line: 0, col: 4, offset: 4 } } }],
        listItems: [
          { parent: -1, position: { start: { line: 1, col: 0, offset: 5 }, end: { line: 1, col: 5, offset: 10 } } },
          { parent: 1, position: { start: { line: 2, col: 1, offset: 12 }, end: { line: 2, col: 36, offset: 47 } } },
        ],
        blocks: { blk1: { position: { start: { line: 2, offset: 12 }, end: { line: 2, offset: 47 } } } },
        links: [{ link: "DeepMind", position: { start: { line: 2, offset: 18 }, end: { line: 2, offset: 30 } } }],
      };
    }
    if (f.path === pageRegular.path) {
      return {
        links: [
          { link: "DeepMind", position: { start: { line: 0, offset: 5 }, end: { line: 0, offset: 17 } } },
          { link: "Alpha", position: { start: { line: 0, offset: 20 }, end: { line: 0, offset: 29 } } },
        ],
      };
    }
    if (f.path === jRecent.path) {
      return {
        links: [
          { link: "DeepMind", position: { start: { line: 0, offset: 6 }, end: { line: 0, offset: 18 } } },
          { link: "Alpha", position: { start: { line: 0, offset: 21 }, end: { line: 0, offset: 30 } } },
        ],
      };
    }
    return { links: [], listItems: [] };
  };

  class MatchItem {
    constructor(parentDom, content, cache, start, end, matches, hasReplaceBtn = false) {
      this.parentDom = parentDom;
      this.content = content;
      this.cache = cache;
      this.start = start;
      this.end = end;
      this.matches = matches;
      this.el = makeFakeEl("div", "search-result-file-match");
      this.hasReplaceBtn = hasReplaceBtn;
      this.showMoreBeforeEl = makeFakeEl("div", "search-result-hover-button");
      this.showMoreAfterEl = makeFakeEl("div", "search-result-hover-button");
    }
    render() {
      this.el.empty();
      this.el.createSpan({ text: this.content.slice(this.start, this.end) });
      if (this.hasReplaceBtn) {
        this.el.createEl("button", { cls: "search-result-file-match-replace-button", text: "Link" });
      }
      this.el.appendChild(this.showMoreBeforeEl);
      this.el.appendChild(this.showMoreAfterEl);
    }
  }

  const makeDom = (emptyText = "No backlinks") => {
    const el = makeFakeEl("div", "search-results");
    const emptyStateEl = makeFakeEl("div", { cls: "search-empty-state", text: emptyText });
    const dom = {
      el,
      emptyStateEl,
      working: false,
      showingEmptyState: false,
      vChildren: {
        _children: [],
        clear() { this._children = []; },
        sort(cmp) { this._children.sort(cmp); },
        hasChildren() { return this._children.length > 0; },
      },
      infinityScroll: {
        queueCompute() {},
        invalidate() {},
        invalidateAll() {},
      },
      changed() { this.onChange(); },
      onChange() {},
      getMatchCount() { return this.vChildren._children.length; },
      startLoader() {
        this.working = true;
        this.onChange();
      },
      stopLoader() {
        this.working = false;
        this.changed.cancel();
        this.onChange();
      },
      addFileResult(file, matches, { separateMatches = false } = {}) {
        const card = el.createDiv("tree-item search-result");
        const titleEl = card.createDiv("tree-item-self search-result-file-title is-clickable");
        titleEl.createDiv("tree-item-inner").textContent = file.basename;
        // Obsidian 1.16.2: NO selfEl property!
        const fd = {
          file,
          el: card,
          containerEl: card,
          parentDom: dom,
          content: fileContents.get(file.path) || "",
          result: { content: matches.map((m) => m.matches[0]) },
          rendered: true,
          separateMatches,
          vChildren: { _children: [] },
          renderContentMatches() {
            for (const m of this.vChildren._children) m.render();
          },
        };
        fd.vChildren._children = matches.map((m) => {
          const item = new MatchItem(fd, fd.content, makeCache(file), m.start, m.end, m.matches, separateMatches);
          item.render();
          return item;
        });
        this.vChildren._children.push(fd);
        this.changed();
        return fd;
      },
    };
    dom.changed.cancel = () => {};
    dom.changed.run = () => {};
    return dom;
  };

  const backlinkDom = makeDom("No backlinks");
  const unlinkedDom = makeDom("No unlinked");
  const backlinkCountEl = makeFakeEl("span", "tree-item-flair");
  backlinkCountEl.textContent = "0";
  const embeddedEl = makeFakeEl("div", "embedded-backlinks");
  embeddedEl.appendChild(backlinkDom.el);
  embeddedEl.appendChild(unlinkedDom.el);
  const viewContainerEl = makeFakeEl("div", "workspace-leaf-content");
  viewContainerEl.appendChild(embeddedEl);

  const makeQueue = () => ({ add() {}, remove() {}, runnable: { isCancelled: () => false, cancel() {} } });
  let recomputeCount = 0;
  const backlinksComp = {
    file: deep,
    backlinkDom,
    unlinkedDom,
    backlinkCountEl,
    backlinkQueue: makeQueue(),
    unlinkedQueue: makeQueue(),
    setExtraContext() {},
    setBacklinkCollapsed() {},
    setUnlinkedCollapsed() {},
    recomputeBacklink() { recomputeCount++; },
    recomputeUnlinked() {},
  };

  const wsEmitter = makeEmitter();
  const mcEmitter = makeEmitter();
  const vaultEmitter = makeEmitter();
  const stackedCalls = [];

  const rightLeaf = {
    id: "r1",
    pinned: false,
    parent: { containerEl: makeFakeEl("div", "workspace-tabs"), children: [] },
    view: { editor: { setCursor(pos) { stackedCalls.push({ cursor: pos }); }, scrollIntoView() {} } },
    getRoot() { return workspace.rightSplit; },
    getViewState() { return { type: "markdown", state: { file: deep.path } }; },
    async setViewState(st) { stackedCalls.push({ viewState: st }); },
  };
  const leaf = {
    getRoot: () => workspace.rootSplit,
    getViewState: () => ({ type: "markdown", state: { file: deep.path } }),
    view: {
      file: deep,
      containerEl: viewContainerEl,
      getViewType: () => "markdown",
      backlinks: backlinksComp,
    },
  };
  const workspace = {
    ...wsEmitter,
    rootSplit: {},
    rightSplit: { collapsed: false, expand() { this.collapsed = false; }, collapse() { this.collapsed = true; }, children: [] },
    iterateAllLeaves(cb) { cb(leaf); },
    onLayoutReady(cb) { cb(); },
    getActiveFile: () => deep,
    createLeafBySplit: () => rightLeaf,
    createLeafInParent: () => rightLeaf,
    getRightLeaf: () => rightLeaf,
    revealLeaf() {},
    setActiveLeaf() {},
    getLeavesOfType: () => [],
  };

  const processCalls = [];
  const vault = {
    ...vaultEmitter,
    getMarkdownFiles: () => allFiles,
    getAbstractFileByPath: (p) => allFiles.find((f) => f.path === p) || null,
    cachedRead: async (f) => fileContents.get(f.path) || "",
    process: async (f, fn) => {
      const prev = fileContents.get(f.path) || "";
      const next = fn(prev);
      processCalls.push({ path: f.path, prev, next });
      fileContents.set(f.path, next);
      return next;
    },
  };

  const metadataCache = {
    ...mcEmitter,
    resolvedLinks: {
      [pageMutual.path]: { [deep.path]: 1 },
      [deep.path]: { [pageMutual.path]: 1 },
      [pageRegular.path]: { [deep.path]: 1, [alpha.path]: 1 },
      [jRecent.path]: { [deep.path]: 1, [alpha.path]: 1 },
      [jOld1.path]: { [deep.path]: 1 },
      [jOld2.path]: { [deep.path]: 1 },
      [wikiPage.path]: { [deep.path]: 1 },
    },
    unresolvedLinks: {},
    getFileCache: makeCache,
    getFirstLinkpathDest: (lp) => allFiles.find((f) => f.basename === lp || f.path === lp || f.path === lp + ".md") || null,
    getTags: () => ({}),
  };

  const app = {
    workspace,
    vault,
    metadataCache,
    viewRegistry: { typeByExtension: { md: "markdown" } },
    fileManager: { generateMarkdownLink: (t, _src, _sub, alias) => `[[${t.basename}|${alias}]]` },
    internalPlugins: { getPluginById: () => null },
    commands: { commands: {}, executeCommandById: () => false },
    loadLocalStorage: () => [],
    saveLocalStorage() {},
  };

  const populate1162 = () => {
    backlinkCountEl.textContent = "0";
    backlinkDom.startLoader();
    backlinkDom.addFileResult(pageMutual, [
      { start: 11, end: 47, matches: [[18, 30]] },
      { start: 12, end: 47, matches: [[18, 30]] }, // duplicate inside parent range
    ]);
    backlinkDom.addFileResult(pageRegular, [{ start: 0, end: 40, matches: [[5, 17]] }]);
    backlinkDom.addFileResult(jRecent, [{ start: 0, end: 36, matches: [[6, 18]] }]);
    backlinkDom.addFileResult(jOld1, [{ start: 0, end: 22, matches: [[6, 18]] }]);
    backlinkDom.addFileResult(jOld2, [{ start: 0, end: 20, matches: [[7, 19]] }]);
    backlinkDom.addFileResult(wikiPage, [{ start: 0, end: 22, matches: [[8, 20]] }]);
    backlinkDom.stopLoader();
    backlinkCountEl.textContent = String(backlinkDom.getMatchCount());
  };

  const populateUnlinked = () => {
    const uFile = { path: "Unlinked.md", basename: "Unlinked", name: "Unlinked.md", extension: "md" };
    fileContents.set(uFile.path, "mention deepmind here");
    unlinkedDom.addFileResult(uFile, [{ start: 0, end: 21, matches: [[8, 16]] }], { separateMatches: true });
    return uFile;
  };

  const cleanup = () => {
    globalThis.window = origWindow;
    globalThis.document = origDocument;
    globalThis.createDiv = origCreateDiv;
    globalThis.createSpan = origCreateSpan;
    globalThis.createEl = origCreateEl;
    globalThis.NodeFilter = origNodeFilter;
  };

  return {
    app,
    doc,
    win,
    deep,
    alpha,
    pageMutual,
    pageRegular,
    jRecent,
    jOld1,
    jOld2,
    wikiPage,
    backlinkDom,
    unlinkedDom,
    backlinkCountEl,
    embeddedEl,
    viewContainerEl,
    backlinksComp,
    wsEmitter,
    stackedCalls,
    processCalls,
    getRecomputeCount: () => recomputeCount,
    populate1162,
    populateUnlinked,
    cleanup,
  };
}

test("E2E lifecycle: boot, Obsidian 1.16.2 recompute/sort/fold/expand, match decorate/freeze/thaw, toolbar filters, stack contract, and clean unload", async () => {
  const PluginClass = loadBuiltPlugin();
  const env = createObsidian1162Env();
  const plugin = new PluginClass(env.app, { id: "roam-backlinks", version: "1.3.3" });
  plugin.loadData = async () => ({
    journalFolder: "日记",
    journalFormat: "YYYY_MM_DD",
    separateFolder: "wiki",
    cooccurOpen: true,
    showCooccur: true,
    groupBacklinks: true,
    wordStats: true,
    textFilter: true,
    freezeAfterLink: true,
    blockRefcount: true,
  });
  plugin.saveData = async () => {};

  const origSetTimeout = globalThis.setTimeout;
  const scheduledTimers = [];
  globalThis.setTimeout = (fn, ms, ...args) => {
    const id = origSetTimeout(fn, ms, ...args);
    scheduledTimers.push(id);
    return id;
  };

  try {
    // 1. Boot & Obsidian 1.16.2 recomputeBacklink simulation (NO fd.selfEl!)
    await plugin.onload();
    env.populate1162();
    const uFile = env.populateUnlinked();
    plugin.applyAll();
    // Flush async match render & toolbar refresh debounce
    await new Promise((r) => origSetTimeout(r, 180));

    assert.equal(env.backlinkCountEl.textContent, "6");
    assert.equal(env.backlinkDom.vChildren._children[0].file.basename, "哈萨比斯");
    assert.equal(env.backlinkDom.vChildren._children[0].el.querySelectorAll(".bd-why").length, 1);
    const headsText = env.backlinkDom.el.querySelectorAll(".bd-head").map((e) => e.textContent);
    assert.ok(headsText.some((s) => s.includes("页面 · 3")));
    assert.ok(headsText.some((s) => s.includes("日记 · 3")));
    assert.ok(headsText.some((s) => s.includes("2024 年 · 2 条")));

    // Old year starts folded (newest entry in 2024 holds the header & bd-year-fold; older entries are hidden)
    const oldFdNewest = env.backlinkDom.vChildren._children.find((fd) => fd.file.path === env.jOld2.path);
    const oldFdOlder = env.backlinkDom.vChildren._children.find((fd) => fd.file.path === env.jOld1.path);
    assert.equal(oldFdNewest.el.hasClass("bd-year-fold"), true);
    assert.equal(oldFdOlder.el.hasClass("bd-year-hidden"), true);
    const yearHead = oldFdNewest.el.querySelector(".bd-head-year");
    assert.ok(yearHead);
    yearHead.dispatchEvent({ type: "click" });
    assert.equal(oldFdNewest.el.hasClass("bd-year-fold"), false);
    assert.equal(oldFdOlder.el.hasClass("bd-year-hidden"), false);

    // 2. Match rendering & interactions
    const mutualFd = env.backlinkDom.vChildren._children[0];
    const [m1, m2] = mutualFd.vChildren._children;
    assert.equal(m1.el.querySelectorAll(".bd-crumbs").length, 1);
    assert.equal(m2.el.hasClass("bd-dup"), true);
    assert.equal(m1.el.querySelectorAll(".bd-md").length, 1);
    assert.equal(m1.el.querySelectorAll(".bd-jump-btn").length, 1);
    assert.equal(m1.el.hasClass("bd-click-edit"), true);
    assert.equal(mutualFd.el.querySelector(".tree-item-self").hasClass("bd-title-row"), true);

    // Unlinked mention takeover + freeze + thaw on file-open
    const unlinkedMatch = env.unlinkedDom.vChildren._children[0].vChildren._children[0];
    const linkBtn = unlinkedMatch.el.querySelector(".search-result-file-match-replace-button");
    assert.ok(linkBtn);
    linkBtn.dispatchEvent({ type: "click" });
    await new Promise((r) => origSetTimeout(r, 20));
    assert.equal(env.processCalls.length, 1);
    assert.equal(env.processCalls[0].path, uFile.path);
    assert.equal(env.backlinksComp.__bdFrozen, true);
    env.wsEmitter.trigger("file-open", env.deep);
    assert.equal(env.backlinksComp.__bdFrozen, false);
    assert.ok(env.getRecomputeCount() >= 1);

    // 3. Toolbar & filtering E2E
    const toolbar = env.embeddedEl.querySelector(".bd-toolbar");
    assert.ok(toolbar);
    assert.equal(env.embeddedEl.querySelectorAll(".bd-wiki-link").length, 1);
    const wikiFd = env.backlinkDom.vChildren._children.find((fd) => fd.file.path === env.wikiPage.path);
    assert.equal(wikiFd.el.hasClass("bd-hidden"), true);

    const filterInput = toolbar.querySelector(".bd-filter-input");
    assert.ok(filterInput);
    filterInput.value = "arxiv";
    filterInput.dispatchEvent({ type: "input" });
    const hiddenWithArxiv = env.backlinkDom.vChildren._children.filter((fd) => fd.el.hasClass("bd-hidden")).length;
    assert.equal(hiddenWithArxiv, 5);
    filterInput.value = "";
    filterInput.dispatchEvent({ type: "input" });
    // Only wiki card remains hidden after clearing text filter
    assert.equal(env.backlinkDom.vChildren._children.filter((fd) => fd.el.hasClass("bd-hidden")).length, 1);

    // Co-mention chip include & clear
    const chip = toolbar.querySelector(".bd-chips .bd-chip");
    assert.ok(chip);
    chip.dispatchEvent({ type: "click" });
    assert.equal(env.backlinksComp.__bd.include.size, 1);
    assert.ok(toolbar.querySelector(".bd-chips .bd-chip-inc"));
    toolbar.querySelector(".bd-filter-clear").dispatchEvent({ type: "click" });
    assert.equal(env.backlinksComp.__bd.include.size, 0);

    // Group toggle
    const groupBtn = toolbar.querySelector(".bd-group-toggle");
    assert.ok(groupBtn);
    groupBtn.dispatchEvent({ type: "click" });
    assert.ok(toolbar.querySelectorAll(".bd-group").length > 0);
    groupBtn.dispatchEvent({ type: "click" });
    assert.equal(toolbar.querySelectorAll(".bd-group").length, 0);

    // Word stats toggle
    const wordsBtn = toolbar.querySelector(".bd-words-toggle");
    assert.ok(wordsBtn);
    wordsBtn.dispatchEvent({ type: "click" });
    assert.ok(plugin.filter.wordStatsOn(env.deep.path));
    assert.equal(toolbar.querySelector(".bd-words").hidden, false);
    wordsBtn.dispatchEvent({ type: "click" });
    assert.equal(plugin.filter.wordStatsOn(env.deep.path), false);

    // 4. External contracts & clean unload
    assert.equal(env.app.workspace.sidebarStackOwner, "roam-backlinks");
    await plugin.openStackedFile(env.deep, 2);
    assert.equal(env.stackedCalls.length, 2);
    assert.deepEqual(env.stackedCalls[1].cursor, { line: 2, ch: 0 });

    const matchProto = Object.getPrototypeOf(m1);
    const patchedRender = matchProto.render;
    plugin.unload();
    assert.notEqual(matchProto.render, patchedRender);
    assert.equal(env.app.workspace.sidebarStackOwner, undefined);
    assert.equal(env.embeddedEl.querySelector(".bd-toolbar"), null);
    assert.equal(env.backlinkDom.el.querySelectorAll(".bd-heads").length, 0);
    assert.equal(env.backlinkDom.el.querySelectorAll(".bd-title-row").length, 0);
    assert.equal(env.backlinkDom.el.querySelectorAll(".bd-hidden").length, 0);
  } finally {
    for (const id of scheduledTimers) clearTimeout(id);
    globalThis.setTimeout = origSetTimeout;
    env.cleanup();
  }
});
