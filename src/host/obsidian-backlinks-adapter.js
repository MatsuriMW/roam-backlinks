import { MarkdownView, Modal, debounce } from "obsidian";

// 唯一允许接触 Obsidian 未公开反链/搜索/PDF 内部属性与原型补丁的适配层。
// 其余模块通过 ESLint no-restricted-syntax 禁止直接访问 .selfEl / .vChildren / ._children 等内部字段。

const domComponentMap = new WeakMap();
const sortChangedMap = new WeakMap();
const hookedDoms = new WeakSet();
const sortedDoms = new WeakSet();
const matchProtoPatched = new WeakSet();

// Obsidian 1.16.2 移除了 FileResultDom.selfEl，只保留 el / containerEl 与直接子元素 .tree-item-self
export function getFileTitleEl(fd) {
  if (!fd) return null;
  if (fd.selfEl) return fd.selfEl;
  return (fd.el && typeof fd.el.querySelector === "function")
    ? fd.el.querySelector(":scope > .tree-item-self")
    : null;
}

export function getFileItemEl(fd) {
  if (!fd) return null;
  if (fd.el) return fd.el;
  if (fd.containerEl) return fd.containerEl;
  const title = getFileTitleEl(fd);
  return title && typeof title.closest === "function" ? (title.closest(".tree-item") || title) : null;
}

export function getFileDoms(dom) {
  return (dom && dom.vChildren && dom.vChildren._children) || [];
}

export function getFileMatchesRaw(fd) {
  return (fd && fd.vChildren && fd.vChildren._children) || [];
}

export function eachFileDom(dom, cb) {
  for (const fd of getFileDoms(dom)) cb(fd);
}

export function eachMatch(dom, cb) {
  eachFileDom(dom, (fd) => {
    for (const m of getFileMatchesRaw(fd)) cb(m, fd);
  });
}

export function rerenderFileDom(fd) {
  if (fd && typeof fd.renderContentMatches === "function") fd.renderContentMatches();
}

export function getBacklinkComponents(view) {
  if (!view) return [];
  return [view.backlink, view.backlinks].filter(Boolean);
}

export function isEmbeddedComponent(view, component) {
  return !!(view && component && component === view.backlinks);
}

export function hasValidBacklinkDom(component) {
  return Array.isArray(component && component.backlinkDom && component.backlinkDom.vChildren && component.backlinkDom.vChildren._children);
}

export function getDomComponent(dom) {
  return dom ? domComponentMap.get(dom) || null : null;
}

export function setDomComponent(dom, component) {
  if (dom) domComponentMap.set(dom, component);
}

export function getMatchDom(m) {
  return (m && m.parentDom && m.parentDom.parentDom) || null;
}

export function getMatchComponent(m) {
  return getDomComponent(getMatchDom(m));
}

export function invalidateMatchLayout(m) {
  const dom = getMatchDom(m);
  const sc = dom && dom.infinityScroll;
  if (sc && typeof sc.invalidate === "function") sc.invalidate(m);
}

export function invalidateAllLayout(dom) {
  const sc = dom && dom.infinityScroll;
  if (sc && typeof sc.invalidateAll === "function") sc.invalidateAll();
}

// 结果列表每次加/删结果都会调 changed()；包一层，顺便刷新共现统计。
// 原生的 changed 是 debounce，搜索停下时 stopLoader 会调 changed.cancel()；
// 包装必须转发 cancel / run 到 orig 与自定义排序的 sortChanged，否则搜索途中切笔记会报错打不开。
export function hookResultListChanged(dom, { onChanged, shapeOk, undoOn }) {
  if (!dom || hookedDoms.has(dom)) return false;
  if (!shapeOk("refresh", typeof dom.changed === "function", "result list refresh")) return false;
  hookedDoms.add(dom);
  const orig = dom.changed;
  const wrapped = dom.changed = function (...args) {
    const sortChanged = sortChangedMap.get(this);
    const r = sortChanged ? sortChanged() : orig.apply(this, args);
    onChanged(this);
    return r;
  };
  wrapped.cancel = function () {
    if (typeof orig.cancel === "function") orig.cancel();
    const sortChanged = sortChangedMap.get(dom);
    if (sortChanged && typeof sortChanged.cancel === "function") sortChanged.cancel();
    return wrapped;
  };
  wrapped.run = function () {
    const sortChanged = sortChangedMap.get(dom);
    if (sortChanged && typeof sortChanged.run === "function") return sortChanged.run();
    if (typeof orig.run === "function") return orig.run();
  };
  undoOn(dom, () => {
    if (dom.changed === wrapped) dom.changed = orig;
    hookedDoms.delete(dom);
  });
  return true;
}

// 给结果列表换上自定义排序（原生 onChange 只是按 sortOrder 排 vChildren 再刷新滚动）
export function hookResultListSort(dom, { createSortContext, compareFiles, afterSort, onUndoCleanup, shapeOk, undoOn }) {
  if (!dom || sortedDoms.has(dom)) return false;
  const v = dom.vChildren;
  if (!shapeOk("sort", v && typeof v.sort === "function" && typeof v.hasChildren === "function" && dom.emptyStateEl
    && dom.infinityScroll && typeof dom.infinityScroll.queueCompute === "function", "backlinks result list")) return false;
  sortedDoms.add(dom);
  const sortChanged = debounce(() => dom.onChange(), 0);
  sortChangedMap.set(dom, sortChanged);
  undoOn(dom, () => {
    if (typeof sortChanged.cancel === "function") sortChanged.cancel();
    sortChangedMap.delete(dom);
    sortedDoms.delete(dom);
    delete dom.onChange;
    if (onUndoCleanup) onUndoCleanup(dom);
    try { dom.onChange(); } catch { /* 面板已关 */ }
  });
  dom.onChange = function () {
    const ctx = createSortContext ? createSortContext(this) : null;
    this.vChildren.sort((a, b) => compareFiles(a, b, this, ctx));
    if (!this.vChildren.hasChildren() && (!this.working || this.showingEmptyState)) {
      this.el.appendChild(this.emptyStateEl);
      this.showingEmptyState = true;
    } else {
      this.emptyStateEl.detach();
      this.showingEmptyState = false;
    }
    if (afterSort) {
      try {
        afterSort(this, ctx);
      } catch (e) {
        console.error("[roam-backlinks] sort sections", e);
      }
    }
    this.infinityScroll.queueCompute();
  };
  dom.onChange();
  return true;
}

// 反链里每一条命中（search-result-file-match）的类没有导出，只能从现成的实例上拿原型
export function patchMatchRenderProto(component, { backlinkDoms, onDecorate, shapeOk, register }) {
  let match = null, seen = false;
  for (const dom of [component.backlinkDom, component.unlinkedDom]) {
    for (const fileDom of getFileDoms(dom)) {
      const m = getFileMatchesRaw(fileDom)[0];
      if (m) seen = true;
      if (m && typeof m.render === "function" && "start" in m && "cache" in m && m.el) {
        match = m;
        break;
      }
    }
    if (match) break;
  }
  if (!match) {
    if (seen) shapeOk("render", false, "search result match");
    return null;
  }
  const proto = Object.getPrototypeOf(match);
  if (matchProtoPatched.has(proto)) return { proto, origRender: proto.render, alreadyPatched: true };
  const orig = proto.render;
  proto.render = function (...args) {
    orig.apply(this, args);
    try {
      const fileDom = this.parentDom;
      if (fileDom && backlinkDoms.has(fileDom.parentDom)) onDecorate(this);
    } catch (e) {
      console.error("[roam-backlinks] render", e);
    }
  };
  matchProtoPatched.add(proto);
  register(() => {
    proto.render = orig;
    matchProtoPatched.delete(proto);
  });
  return { proto, origRender: orig, alreadyPatched: false };
}

export function canFreezeComponent(c, shapeOk) {
  const q = (x) => x && typeof x.add === "function";
  return shapeOk("freeze", (c.__bdFrozen || (q(c.backlinkQueue) && q(c.unlinkedQueue)))
    && typeof c.recomputeBacklink === "function" && typeof c.recomputeUnlinked === "function", "backlinks update queue");
}

export function freezeComponentQueues(c, undoOn) {
  if (c.__bdFrozen) return;
  undoOn(c, () => thawComponentQueues(c, true), "freeze");
  const dummy = { add() {}, remove() {}, runnable: { isCancelled: () => true, cancel() {} } };
  c.__bdQueues = { b: c.backlinkQueue, u: c.unlinkedQueue, dummy };
  c.backlinkQueue = dummy;
  c.unlinkedQueue = dummy;
  c.__bdEdits = new Map();
  c.__bdLinked = new Set();
  c.__bdFrozen = true;
}

export function thawComponentQueues(c, recompute) {
  if (!c.__bdFrozen) return;
  const q = c.__bdQueues;
  c.__bdFrozen = false;
  c.__bdQueues = c.__bdEdits = c.__bdLinked = null;
  if (c.backlinkQueue === q.dummy) c.backlinkQueue = q.b;
  if (c.unlinkedQueue === q.dummy) c.unlinkedQueue = q.u;
  if (!recompute) return;
  const f = c.file || c.__bdTarget;
  try {
    c.recomputeBacklink(f);
    c.recomputeUnlinked(f);
  } catch (e) {
    console.error("[roam-backlinks] thaw", e);
  }
}

export function setPaneCollapsed(c, { backlinkCollapsed, unlinkedCollapsed }) {
  let ok = false;
  try {
    if (typeof c.setUnlinkedCollapsed === "function") {
      c.setUnlinkedCollapsed(unlinkedCollapsed, false);
      ok = true;
    } else if ("unlinkedCollapsed" in c) {
      c.unlinkedCollapsed = unlinkedCollapsed;
      ok = true;
    }
    if (typeof c.setBacklinkCollapsed === "function") c.setBacklinkCollapsed(backlinkCollapsed, false);
  } catch {
    ok = false;
  }
  if (!ok) ok = domCollapse(c, unlinkedCollapsed);
  if (ok) c.__bdCollapseDone = true;
}

function domCollapse(c, unlinkedCollapsed) {
  const root = c.containerEl || c.el;
  if (!root) return false;
  const heads = root.querySelectorAll(".tree-item-self, .backlink-pane > div");
  for (const h of heads) {
    const label = (h.textContent || "").trim();
    if (!/^(提到当前文件|未链接|Unlinked mentions)/i.test(label)) continue;
    const item = h.closest(".tree-item") || h.parentElement;
    const collapsed = (item && item.classList.contains("is-collapsed")) || h.classList.contains("is-collapsed");
    if (unlinkedCollapsed !== collapsed) h.click();
    return true;
  }
  return false;
}

// 自带的导出对话框是内部类，拿不到；在 MarkdownView.printToPdf 新建并打开它的那一刻接住这个实例
export function patchPdfExport({ onModalOpen, register }) {
  const proto = MarkdownView && MarkdownView.prototype;
  if (!proto || typeof proto.printToPdf !== "function" || !Modal) return;
  const orig = proto.printToPdf;
  proto.printToPdf = function (...args) {
    const origOpen = Modal.prototype.open;
    Modal.prototype.open = function (...a) {
      Modal.prototype.open = origOpen;
      try {
        onModalOpen(this);
      } catch (e) {
        console.error("[roam-backlinks] pdf modal", e);
      }
      return origOpen.apply(this, a);
    };
    try {
      return orig.apply(this, args);
    } finally {
      Modal.prototype.open = origOpen;
    }
  };
  register(() => {
    proto.printToPdf = orig;
  });
}

export function getDailyNotesOptions(app) {
  try {
    const dn = app.internalPlugins && app.internalPlugins.getPluginById("daily-notes");
    return (dn && dn.instance && dn.instance.options) || null;
  } catch {
    return null;
  }
}

export function openGlobalSearch(app, query) {
  const s = app.internalPlugins && app.internalPlugins.getPluginById("global-search");
  if (s && s.instance) s.instance.openGlobalSearch(query);
}

export function isBacklinkInDocumentEnabled(app) {
  const opt = app.internalPlugins && app.internalPlugins.getPluginById("backlink");
  return !!(opt && opt.enabled && opt.instance && opt.instance.options && opt.instance.options.backlinkInDocument);
}

export function findFirstCommand(app, ids) {
  const cmds = (app.commands && app.commands.commands) || {};
  return ids.find((id) => cmds[id]) || null;
}

export function executeCommand(app, id) {
  if (app.commands && typeof app.commands.executeCommandById === "function") {
    return app.commands.executeCommandById(id);
  }
  return false;
}

export function registerCheckboxProperty(app, keys) {
  try {
    const tm = app.metadataTypeManager;
    if (tm && typeof tm.setType === "function" && keys.length) tm.setType(keys[0], "checkbox");
  } catch { /* 旧版 Obsidian 可能没有该 API */ }
}
