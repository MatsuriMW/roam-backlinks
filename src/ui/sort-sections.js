import { getLang, t } from "../i18n/i18n.js";
import { computeSectionPlan } from "../core/cooccur.js";
import {
  eachFileDom,
  getDomComponent,
  getFileDoms,
  getFileItemEl,
  getFileTitleEl,
  hookResultListSort,
  invalidateAllLayout,
} from "../host/obsidian-backlinks-adapter.js";
import { getJournalDate } from "../host/vault-index.js";

export function renderHeads(dom, fd, heads, why) {
  const itemEl = getFileItemEl(fd);
  if (!itemEl) return;
  itemEl.querySelectorAll(":scope > .bd-heads").forEach((el) => el.remove());
  const title = getFileTitleEl(fd);
  if (title) {
    title.querySelectorAll(".bd-why").forEach((el) => el.remove());
    if (why && why.length) {
      const w = title.createSpan({ cls: "bd-why", text: why.join(" · ") });
      const inner = title.querySelector(".tree-item-inner");
      if (inner) inner.after(w);
    }
  }
  if (!heads.length) return;
  const box = createDiv({ cls: "bd-heads" });
  for (const h of heads) {
    const el = box.createDiv({ cls: "bd-head " + h.cls, text: h.text });
    if (h.year != null) {
      el.addClass("is-clickable");
      el.toggleClass("is-open", !!h.open);
      el.setAttribute("aria-label", h.open ? t("yearCollapseTip") : t("yearExpandTip"));
      el.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const comp = getDomComponent(dom);
        const st = comp && comp.__bd;
        if (!st) return;
        const set = st.yearOpen || (st.yearOpen = new Set());
        if (set.has(h.year)) set.delete(h.year);
        else set.add(h.year);
        dom.onChange();
        invalidateAllLayout(dom);
      });
    }
  }
  itemEl.insertBefore(box, itemEl.firstChild);
}

export function markSections(dom, { getDate, getWhy, recentMonths }) {
  const comp = getDomComponent(dom);
  const st = comp && comp.__bd;
  const yearOpen = (st && (st.yearOpen || (st.yearOpen = new Set()))) || new Set();
  const now = new Date();
  const entries = getFileDoms(dom).map((fd) => {
    const date = getDate(fd.file);
    return { fd, date, why: date ? null : getWhy(fd.file) };
  });
  const plan = computeSectionPlan(entries, {
    recentMonths,
    nowYear: now.getFullYear(),
    nowMonth: now.getMonth(),
    yearOpen,
  });
  for (const entry of plan) {
    renderHeads(dom, entry.fd, entry.heads, entry.why);
    const itemEl = getFileItemEl(entry.fd);
    if (itemEl) {
      itemEl.toggleClass("bd-year-fold", entry.fold);
      itemEl.toggleClass("bd-year-hidden", entry.hidden);
    }
  }
}

export function hookSort(plugin, dom) {
  const getRel = (file, ctx) => {
    let r = ctx.relCache.get(file.path);
    if (!r) {
      r = plugin.relationCache.relation(file, ctx.target);
      ctx.relCache.set(file.path, r);
    }
    return r;
  };
  return hookResultListSort(dom, {
    createSortContext: (d) => ({
      target: (getDomComponent(d)?.__bdTargetPath) || "",
      relCache: new Map(),
    }),
    compareFiles: (a, b, _d, ctx) => {
      const da = getJournalDate(plugin.app, a.file, plugin.settings);
      const db = getJournalDate(plugin.app, b.file, plugin.settings);
      if (!da !== !db) return da ? 1 : -1;
      if (da) return db.key - da.key;
      return getRel(b.file, ctx).score - getRel(a.file, ctx).score || a.file.basename.localeCompare(b.file.basename, getLang());
    },
    afterSort: (d, ctx) => {
      markSections(d, {
        getDate: (f) => getJournalDate(plugin.app, f, plugin.settings),
        getWhy: (f) => getRel(f, ctx).why,
        recentMonths: plugin.settings.recentMonths,
      });
    },
    onUndoCleanup: (d) => {
      eachFileDom(d, (fd) => {
        const itemEl = getFileItemEl(fd);
        if (!itemEl) return;
        itemEl.querySelectorAll(":scope > .bd-heads").forEach((x) => x.remove());
        itemEl.removeClass("bd-year-fold", "bd-year-hidden");
      });
    },
    shapeOk: plugin.shapeOkBound,
    undoOn: plugin.undoOnBound,
  });
}
