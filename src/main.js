import { Platform, Plugin, debounce, getLanguage, moment } from "obsidian";
import { initI18n, t } from "./i18n/i18n.js";
import { DEFAULTS, EXTRA_CONTEXT, caseKeys, hideFolders } from "./core/settings.js";
import {
  eachFileDom,
  eachMatch,
  getBacklinkComponents,
  getDomComponent,
  hasValidBacklinkDom,
  hookResultListChanged,
  isEmbeddedComponent,
  patchMatchRenderProto,
  registerCheckboxProperty,
  rerenderFileDom,
  setDomComponent,
  setPaneCollapsed,
  thawComponentQueues,
} from "./host/obsidian-backlinks-adapter.js";
import { ShapeGuard, UndoRegistry } from "./host/undo-registry.js";
import {
  BlockRefIndex,
  RelationCache,
  WordBackgroundIndex,
  caseNames,
  caseSignature,
  targetNames,
} from "./host/vault-index.js";
import { STACK_RELEASED, claimSidebarStack, openStackedFile, openStackedLink } from "./host/sidebar-stack.js";
import { toggleCaseSensitiveFrontmatter } from "./host/vault-edits.js";
import { BacklinkSettingTab } from "./ui/settings-tab.js";
import { MatchRenderer } from "./ui/match-renderer.js";
import { onMatchClick } from "./ui/inline-editor.js";
import { hookSort } from "./ui/sort-sections.js";
import { FilterController } from "./ui/filter-toolbar.js";
import { installPdfExport } from "./ui/pdf-export.js";
import { gotoBacklinks } from "./ui/goto-backlinks.js";

try {
  initI18n({
    lang: (typeof getLanguage === "function" ? getLanguage() : moment.locale()) || "en",
    isMacOS: !!(Platform && Platform.isMacOS),
    monthName: (mo) => moment().locale("en").month(mo - 1).format("MMMM"),
  });
} catch {
  initI18n();
}

export default class RoamBacklinks extends Plugin {
  async onload() {
    const S = (this.settings = Object.assign({}, DEFAULTS, await this.loadData()));
    this.undoRegistry = new UndoRegistry();
    this.shapeGuard = new ShapeGuard();
    this.undoOnBound = (owner, fn, key) => this.undoRegistry.undoOn(owner, fn, key);
    this.shapeOkBound = (feature, ok, what) => this.shapeGuard.shapeOk(feature, ok, what);

    this.blockIndex = new BlockRefIndex(this.app);
    this.relationCache = new RelationCache(this.app);
    this.wordIndex = new WordBackgroundIndex(this.app);
    this.filter = new FilterController(this);
    this.renderer = new MatchRenderer(this);

    this.addSettingTab(new BacklinkSettingTab(this.app, this));

    // Component.unload 倒着执行 register 回调：先登记类名清理，最后才撤类名
    this.register(() => this.app.workspace.iterateAllLeaves((leaf) => {
      const root = leaf.view && leaf.view.containerEl;
      if (!root) return;
      root.removeClass("no-backlinks", "rb-inline-backlinks");
      root.querySelectorAll(".bd-hidden, .bd-before-cont, .bd-title-row")
        .forEach((el) => el.removeClass("bd-hidden", "bd-before-cont", "bd-title-row"));
    }));
    this.register(() => {
      clearTimeout(this._redraw);
      this.undoRegistry.undoAll();
    });

    this.applySnippetFont();
    this.register(() => document.body.style.removeProperty("--roam-backlinks-snippet-font"));
    installPdfExport(this);
    this.listenAllWindows("click", (e) => this.renderer.onTitleRowClick(e));
    this.listenAllWindows("click", (e) => onMatchClick(this, e));

    this.applied = new WeakSet();
    this.openInit = new WeakSet();
    this.backlinkDoms = new WeakSet();
    this.caseSig = new Map();
    this.sweepSoon = debounce(() => this.sweepStale(), 1000, true);

    const apply = () => {
      this.applyAll();
      setTimeout(() => this.applyAll(), 50);
      setTimeout(() => this.applyAll(), 600);
      this.sweepSoon();
    };
    this.registerEvent(this.app.workspace.on("layout-change", apply));
    this.registerEvent(this.app.workspace.on("active-leaf-change", apply));
    this.registerEvent(this.app.workspace.on("file-open", apply));
    this.registerEvent(this.app.workspace.on("file-open", (f) => {
      if (f && this.settings.freezeAfterLink) this.thawFor(f.path);
    }));

    this.app.workspace.onLayoutReady(() => {
      if (this.settings.blockRefcount) this.blockIndex.build();
    });
    this.registerEvent(this.app.metadataCache.on("deleted", (f) => {
      if (this.blockIndex.isBuilt()) this.blockIndex.removeFile(f.path);
    }));
    this.registerEvent(this.app.vault.on("rename", (f, oldPath) => {
      if (this.blockIndex.isBuilt()) this.blockIndex.rename(f, oldPath);
    }));
    this.registerEvent(this.app.vault.on("rename", (f, oldPath) => {
      const pages = this.settings.wordStatsPages || [];
      const i = pages.indexOf(oldPath);
      if (i >= 0) {
        pages[i] = f.path;
        this.saveSettings();
      }
    }));

    this.registerEvent(this.app.metadataCache.on("changed", (f) => {
      this.relationCache.clear();
      if (this.blockIndex.isBuilt()) this.blockIndex.indexFile(f);
      const sig = caseSignature(this.app, f, this.settings);
      if (this.caseSig.has(f.path) && this.caseSig.get(f.path) !== sig) {
        this.caseSig.set(f.path, sig);
        this.rerenderAll();
        this.applyAll();
      }
    }));
    this.registerEvent(this.app.metadataCache.on("resolved", () => this.relationCache.clear()));

    this.addCommand({
      id: "toggle-case-sensitive",
      name: t("cmdToggleCase"),
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!f || f.extension !== "md") return false;
        if (!checking) toggleCaseSensitiveFrontmatter(this.app, f, caseKeys(this.settings));
        return true;
      },
    });
    registerCheckboxProperty(this.app, caseKeys(S));

    this.registerEvent(this.app.workspace.on(STACK_RELEASED, () => claimSidebarStack(this, t)));
    claimSidebarStack(this, t);

    this.addCommand({
      id: "goto-backlinks",
      name: t("cmdGoto"),
      callback: () => gotoBacklinks(this.app),
    });
    this.addCommand({
      id: "toggle-word-stats",
      name: t("cmdWords"),
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!this.settings.wordStats || !f || f.extension !== "md") return false;
        if (!checking) this.filter.toggleWordStats(f.path);
        return true;
      },
    });

    // 放在最后：布局已就绪时（比如重载插件）它会立刻执行，上面的初始化得先做完
    this.app.workspace.onLayoutReady(apply);
  }

  unload() {
    this.unloaded = true;
    super.unload();
  }

  onunload() {
    if (this.origRender) this.rerenderAll();
  }

  listenAllWindows(type, handler) {
    const attached = new Map();
    const add = (win) => {
      if (!win || !win.document || attached.has(win)) return;
      win.document.addEventListener(type, handler, true);
      attached.set(win, () => win.document.removeEventListener(type, handler, true));
    };
    add(window);
    this.app.workspace.iterateAllLeaves((leaf) => add(leaf.view && leaf.view.containerEl && leaf.view.containerEl.win));
    this.registerEvent(this.app.workspace.on("window-open", (_w, win) => add(win)));
    this.registerEvent(this.app.workspace.on("window-close", (_w, win) => {
      const off = attached.get(win);
      if (off) {
        off();
        attached.delete(win);
      }
    }));
    this.register(() => {
      for (const off of attached.values()) off();
      attached.clear();
    });
  }

  eachComponent(fn) {
    this.app.workspace.iterateAllLeaves((leaf) => {
      for (const c of getBacklinkComponents(leaf.view)) fn(c);
    });
  }

  thawFor(path) {
    this.eachComponent((c) => {
      if (c.__bdFrozen && c.__bdTargetPath === path) thawComponentQueues(c, true);
    });
  }

  sweepStale() {
    if (this.unloaded) return;
    const live = new Set(), owners = new Set();
    this.eachComponent((c) => {
      owners.add(c);
      for (const dom of [c.backlinkDom, c.unlinkedDom]) {
        if (dom) owners.add(dom);
        eachMatch(dom, (m) => live.add(m));
      }
    });
    this.renderer.sweepStale(live);
    this.undoRegistry.prune(owners);
  }

  rerenderAll() {
    this.app.workspace.iterateAllLeaves((leaf) => {
      for (const component of getBacklinkComponents(leaf.view)) {
        for (const dom of [component.backlinkDom, component.unlinkedDom]) {
          eachFileDom(dom, (fd) => rerenderFileDom(fd));
        }
      }
    });
  }

  applyAll() {
    if (this.unloaded) return;
    const S = this.settings;
    this.app.workspace.iterateAllLeaves((leaf) => {
      const view = leaf.view;
      if (!view) return;
      if (view.getViewType && view.getViewType() === "markdown" && view.containerEl) {
        const path = view.file ? view.file.path : "";
        view.containerEl.toggleClass("no-backlinks", hideFolders(S).some((f) => path.startsWith(f)));
        view.containerEl.toggleClass("rb-inline-backlinks", !!view.containerEl.querySelector(".markdown-source-view .cm-sizer > .embedded-backlinks"));
      }
      for (const component of getBacklinkComponents(view)) {
        if (!this.shapeOkBound("pane", hasValidBacklinkDom(component), "backlinks pane")) continue;
        component.__bdEmbedded = isEmbeddedComponent(view, component);
        component.__bdTarget = view.file || component.file || null;
        component.__bdTargetPath = component.__bdTarget ? component.__bdTarget.path : "";
        component.__bdCaseNames = caseNames(this.app, component.__bdTarget, S);
        if (component.__bdTarget) {
          this.caseSig.set(component.__bdTargetPath, caseSignature(this.app, component.__bdTarget, S));
        }
        if (!component.__bd) {
          component.__bd = { include: new Set(), exclude: new Set(), text: "", open: S.cooccurOpen, group: false, groupCollapsed: new Set() };
        }
        component.__bd.nameInc = component.__bd.nameInc || new Set();
        component.__bd.nameExc = component.__bd.nameExc || new Set();
        component.__bd.words = component.__bd.words || new Set();
        component.__bdNames = targetNames(this.app, component.__bdTarget);
        if (!this.openInit.has(component)) {
          component.__bd.open = S.cooccurOpen;
          this.openInit.add(component);
        }
        if (component.__bdPrevTarget !== component.__bdTargetPath) {
          if (component.__bdFrozen) thawComponentQueues(component, false);
          component.__bd.include.clear();
          component.__bd.exclude.clear();
          component.__bd.text = "";
          component.__bd.nameInc.clear();
          component.__bd.nameExc.clear();
          component.__bd.words.clear();
          if (component.__bdInput) component.__bdInput.value = "";
          component.__bdPrevTarget = component.__bdTargetPath;
        }
        for (const dom of [component.backlinkDom, component.unlinkedDom]) {
          if (!dom) continue;
          this.backlinkDoms.add(dom);
          setDomComponent(dom, component);
          hookResultListChanged(dom, {
            onChanged: (d) => {
              const c = getDomComponent(d);
              if (!this.unloaded && c && c.__bd) this.filter.refresh(c);
              if (!this.unloaded) this.sweepSoon();
            },
            shapeOk: this.shapeOkBound,
            undoOn: this.undoOnBound,
          });
          if (S.customSort) hookSort(this, dom);
        }
        if (!this.matchProto) {
          const patched = patchMatchRenderProto(component, {
            backlinkDoms: this.backlinkDoms,
            onDecorate: (m) => this.renderer.decorate(m),
            shapeOk: this.shapeOkBound,
            register: (fn) => this.register(fn),
          });
          if (patched) {
            this.matchProto = patched.proto;
            if (!patched.alreadyPatched) {
              this.origRender = patched.origRender;
              this.rerenderAll();
            }
          }
        }
        if (!this.applied.has(component)) {
          if (typeof component.setExtraContext === "function") component.setExtraContext(EXTRA_CONTEXT);
          setPaneCollapsed(component, S);
          this.applied.add(component);
        } else if (!component.__bdCollapseDone) {
          setPaneCollapsed(component, S);
        }
        if (S.showCooccur || S.textFilter || S.wordStats) {
          const rootEl = component.__bdEmbedded
            ? view.containerEl && view.containerEl.querySelector(".embedded-backlinks")
            : (view.containerEl && view.containerEl.querySelector(".backlink-pane")) || view.containerEl;
          if (rootEl) {
            this.filter.setupToolbar(component, rootEl);
            this.filter.refresh(component);
          }
        }
      }
    });
  }

  // 对外公开签名：palette-split-open 与 kw-query.js 会直接调用
  openStackedFile(file, line) {
    return openStackedFile(this.app, this.settings, file, line);
  }

  openStackedLink(linktext, sourcePath) {
    return openStackedLink(this.app, this.settings, linktext, sourcePath);
  }

  async saveSettings() {
    await this.saveData(this.settings);
    this.applySnippetFont();
    if (this.settings.blockRefcount && !this.blockIndex.isBuilt()) this.blockIndex.build();
    clearTimeout(this._redraw);
    this._redraw = setTimeout(() => {
      this.rerenderAll();
      this.applyAll();
    }, 300);
  }

  applySnippetFont() {
    const f = String(this.settings.snippetFont || "").trim();
    if (f) document.body.style.setProperty("--roam-backlinks-snippet-font", /[,"']/.test(f) ? f : `"${f}"`);
    else document.body.style.removeProperty("--roam-backlinks-snippet-font");
  }
}
