import { MarkdownView } from "obsidian";
import { executeCommand, isBacklinkInDocumentEnabled } from "../host/obsidian-backlinks-adapter.js";
import { wait } from "../host/reveal-line.js";

// 跳到反向链接：优先滚到正文底部那份并聚焦筛选框；没有就唤出侧栏反链面板
export async function gotoBacklinks(app) {
  const view = app.workspace.getActiveViewOfType(MarkdownView);
  const find = () => {
    const r = view && view.containerEl && view.containerEl.querySelector(".embedded-backlinks");
    return r && r.offsetParent !== null ? r : null;
  };
  let root = find();
  if (!root && view && view.getMode && view.getMode() === "preview" && !view.containerEl.hasClass("no-backlinks")) {
    const sc = view.previewMode && view.previewMode.renderer && view.previewMode.renderer.previewEl;
    if (sc && isBacklinkInDocumentEnabled(app)) {
      for (let i = 0; i < 10 && !root; i++) {
        sc.scrollTop = sc.scrollHeight;
        await wait(100);
        root = find();
      }
      if (root) await wait(150);
    }
  }
  if (root) {
    const sc = root.closest(".cm-scroller, .markdown-preview-view");
    if (sc) {
      const r = root.getBoundingClientRect(), s = sc.getBoundingClientRect();
      const mid = r.height < s.height ? r.top + r.height / 2 : r.top + 24;
      sc.scrollTo({ top: sc.scrollTop + mid - (s.top + s.height / 2), behavior: "smooth" });
    } else {
      root.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    setTimeout(() => {
      const f = root.querySelector(".bd-filter-input");
      if (f) f.focus({ preventScroll: true });
    }, 150);
    return;
  }
  const leaves = app.workspace.getLeavesOfType("backlink");
  if (leaves.length) {
    app.workspace.revealLeaf(leaves[0]);
    setTimeout(() => {
      const f = leaves[0].view.containerEl.querySelector(".search-input-container input");
      if (f) f.focus();
    }, 150);
    return;
  }
  executeCommand(app, "backlink:open");
}
