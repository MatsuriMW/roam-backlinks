import { Component, resolveSubpath } from "obsidian";
import { executeCommand, findFirstCommand } from "./obsidian-backlinks-adapter.js";

// ---------- 右侧栏叠放（emacs-logseq-inspired-outline 里有同样的一份，改一边要同步改另一边） ----------
// 两个插件都装时只跑一份：先加载的那个把自己的 id 登记在 workspace.sidebarStackOwner，侧边栏菜单、折叠展开由它管；
// 它停用时让出来、发 sidebar-stack-released，另一个接手。两边打开新页都用 stackLeaf 这条规则，所以叠成同一列。彼此不调用对方的函数
export const STACK_OWNER = "sidebarStackOwner";
export const STACK_RELEASED = "sidebar-stack-released";
export const STACK_COLLAPSED = "sidebar-stack-collapsed";

// 右侧栏里打开的笔记，从上到下：能按扩展名打开文件的视图（Markdown、PDF、画布……）和空白标签都算，反链、大纲、各插件的面板不算。
export function sidebarNotes(app) {
  const ws = app.workspace;
  const types = new Set(["empty", ...Object.values(app.viewRegistry.typeByExtension || {})]);
  const notes = [];
  ws.iterateAllLeaves((leaf) => {
    if (leaf.getRoot() === ws.rightSplit && types.has(leaf.getViewState().type)) notes.push(leaf);
  });
  return notes;
}

// 叠放的新页放哪：接在右侧栏最下面那篇笔记的下面（往下切出新的一组）；右侧栏里还没有笔记，就开在最上面那组的新标签里。
export function stackLeaf(app) {
  const ws = app.workspace;
  const last = sidebarNotes(app).pop();
  const top = ws.rightSplit.children[0];
  if (ws.rightSplit.collapsed) ws.rightSplit.expand();
  let leaf = null;
  if (last) try { leaf = ws.createLeafBySplit(last, "horizontal", false); } catch { /* 手机抽屉不可切分 */ }
  if (!leaf && top) try { leaf = ws.createLeafInParent(top, 0); } catch { /* 回落到 getRightLeaf */ }
  return leaf || ws.getRightLeaf(true);
}

const stackGroup = (leaf) => leaf.parent?.containerEl;
const isStackCollapsed = (leaf) => !!stackGroup(leaf)?.hasClass(STACK_COLLAPSED);
const setStackCollapsed = (leaf, on) => stackGroup(leaf)?.toggleClass(STACK_COLLAPSED, on);

const saveStackCollapsed = (app) =>
  app.saveLocalStorage(STACK_COLLAPSED, sidebarNotes(app).filter(isStackCollapsed).map((l) => l.id));

function restoreStackCollapsed(app) {
  const ids = new Set(app.loadLocalStorage(STACK_COLLAPSED) || []);
  for (const leaf of sidebarNotes(app)) if (ids.has(leaf.id)) setStackCollapsed(leaf, true);
}

export function addStackMenu(app, menu, leaf, text) {
  const notes = sidebarNotes(app);
  if (!notes.includes(leaf)) return;
  const add = (section, key, icon, run) => menu.addItem((item) => item.setSection(section).setTitle(text(key)).setIcon(icon).onClick(run));
  const fold = (key, icon, run) => add("pane", key, icon, () => { run(); saveStackCollapsed(app); });
  const others = notes.filter((l) => l !== leaf);
  const multi = notes.length > 1;
  const collapsed = isStackCollapsed(leaf);
  if (!menu.items.some((it) => it.section === "close")) add("close", "stackClose", "lucide-x", () => leaf.detach());
  if (multi) {
    add("close", "stackCloseOthers", "lucide-x", () => others.forEach((l) => { if (!l.pinned) l.detach(); }));
    add("close", "stackCloseAll", "lucide-x", () => {
      notes.forEach((l) => { if (!l.pinned) l.detach(); });
      if (!sidebarNotes(app).length) app.workspace.rightSplit.collapse();
    });
  }
  if (!collapsed) fold("stackCollapse", "lucide-chevrons-down-up", () => setStackCollapsed(leaf, true));
  if (multi) {
    // 和这一页在同一组里的不折：折了就把这一页也折了
    fold("stackCollapseOthers", "lucide-chevrons-down-up", () => others.forEach((l) => { if (l.parent !== leaf.parent) setStackCollapsed(l, true); }));
    fold("stackCollapseAll", "lucide-chevrons-down-up", () => notes.forEach((l) => setStackCollapsed(l, true)));
  }
  if (collapsed) fold("stackExpand", "lucide-chevrons-up-down", () => setStackCollapsed(leaf, false));
  if (multi) fold("stackExpandAll", "lucide-chevrons-up-down", () => notes.forEach((l) => setStackCollapsed(l, false)));
  if (leaf.getViewState().state?.file) add("open", "stackOpenInMain", "lucide-arrow-up-right", () => openInMain(app, leaf));
}

export async function openInMain(app, leaf) {
  const ws = app.workspace;
  const main = ws.getMostRecentLeaf(ws.rootSplit);
  const target = main.pinned ? ws.createLeafInParent(main.parent, main.parent.children.indexOf(main) + 1) : main;
  const { type, state } = leaf.getViewState();
  await target.setViewState({ type, state, active: true });
  ws.setActiveLeaf(target, { focus: true });
}

export function claimSidebarStack(plugin, text) {
  const ws = plugin.app.workspace;
  if (plugin.stackReleased || ws[STACK_OWNER]) return;
  ws[STACK_OWNER] = plugin.manifest.id;
  const c = plugin.addChild(new Component());
  c.registerEvent(ws.on("leaf-menu", (menu, leaf) => addStackMenu(plugin.app, menu, leaf, text)));
  ws.onLayoutReady(() => restoreStackCollapsed(plugin.app));
  c.registerEvent(ws.on("layout-change", () => restoreStackCollapsed(plugin.app)));
  c.registerDomEvent(document, "click", (e) => {
    const group = e.target.closest?.(`.workspace-tabs.${STACK_COLLAPSED}`);
    if (!group || !e.target.closest(".workspace-tab-header-container")) return;
    group.removeClass(STACK_COLLAPSED);
    saveStackCollapsed(plugin.app);
  });
  c.register(() => {
    delete ws[STACK_OWNER];
    plugin.stackReleased = true;
    ws.trigger(STACK_RELEASED);
  });
}

export async function openStackedFile(app, settings, file, line) {
  if (!file) return;
  const ws = app.workspace;
  const leaf = stackLeaf(app);
  // 用实时预览打开：Zoom 是编辑器命令，阅读视图里用不了
  await leaf.setViewState({ type: "markdown", state: { file: file.path, mode: "source", source: false }, active: true });
  ws.revealLeaf(leaf);
  if (line < 0) return;
  ws.setActiveLeaf(leaf, { focus: true });
  const editor = leaf.view && leaf.view.editor;
  if (!editor) return;
  await new Promise((r) => setTimeout(r, 60));
  editor.setCursor({ line, ch: 0 });
  const cache = app.metadataCache.getFileCache(file);
  const isList = !!(cache && cache.listItems && cache.listItems.some((it) => it.position.start.line === line));
  const zoomId = findFirstCommand(app, ["bullet:zoom-in", "obsidian-zoom:zoom-in"]);
  if (settings.stackZoom && isList && zoomId && executeCommand(app, zoomId)) return;
  const cm = editor.cm;
  if (cm && cm.constructor && cm.constructor.scrollIntoView) {
    cm.dispatch({ effects: cm.constructor.scrollIntoView(editor.posToOffset({ line, ch: 0 }), { y: "start" }) });
  } else {
    editor.scrollIntoView({ from: { line, ch: 0 }, to: { line, ch: 0 } }, true);
  }
}

export function openStackedLink(app, settings, linktext, sourcePath) {
  const hash = linktext.indexOf("#");
  const path = (hash < 0 ? linktext : linktext.slice(0, hash)).trim();
  const subpath = hash < 0 ? "" : linktext.slice(hash);
  const dest = app.metadataCache.getFirstLinkpathDest(path || "", sourcePath);
  if (!dest) return;
  let line = -1;
  if (subpath) {
    const c = app.metadataCache.getFileCache(dest);
    const r = c && resolveSubpath(c, subpath);
    if (r) {
      const p = (r.block && r.block.position) || (r.current && r.current.position);
      if (p) line = p.start.line;
    }
  }
  openStackedFile(app, settings, dest, line);
}
