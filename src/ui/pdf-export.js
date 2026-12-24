import { MarkdownRenderer, Notice, Setting, getLinkpath } from "obsidian";
import { getLang, t } from "../i18n/i18n.js";
import { PDF_FONTS, PDF_SIZES, splitLines } from "../core/settings.js";
import { escapeHtml, extractBacklinkBlocks, plainBreadcrumbText, reindent } from "../core/block-range.js";
import { patchPdfExport } from "../host/obsidian-backlinks-adapter.js";
import { wait } from "../host/reveal-line.js";

let cachedPdfFonts = null;

function availablePdfFonts() {
  if (cachedPdfFonts) return cachedPdfFonts;
  const ctx = document.createElement("canvas").getContext("2d");
  const sample = "永和九年岁在癸丑 The quick brown fox 0123";
  const width = (font) => {
    ctx.font = "40px " + font;
    return ctx.measureText(sample).width;
  };
  const has = (family) => ["monospace", "serif", "sans-serif"].some((fb) => width(`${family}, ${fb}`) !== width(fb));
  cachedPdfFonts = PDF_FONTS.filter((f) => has(f[2].split(",")[0].trim()));
  return cachedPdfFonts;
}

function applyPdfStyle(settings, el) {
  if (!settings.pdfPretty) return;
  el.classList.add("bd-pdf");
  el.style.setProperty("--bd-accent", settings.pdfAccent || "#3a6ea5");
  el.style.setProperty("--bd-size", PDF_SIZES[settings.pdfSize] || PDF_SIZES.medium);
  if (settings.pdfFont) el.style.setProperty("--bd-font", settings.pdfFont);
  if (settings.pdfHeadFont) el.style.setProperty("--bd-head-font", settings.pdfHeadFont);
}

function addPdfStyleSettings(plugin, modal) {
  const st = plugin.settings;
  const save = () => plugin.saveData(st);
  const el = modal.contentEl;
  new Setting(el).setName(t("pdfLayout")).setHeading();
  const rows = [];
  new Setting(el)
    .setName(t("pdfPretty"))
    .setDesc(t("pdfPrettyDesc"))
    .addToggle((tg) => tg.setValue(st.pdfPretty).onChange((v) => {
      st.pdfPretty = v;
      save();
      rows.forEach((r) => r.settingEl.toggle(v));
    }));
  const fonts = availablePdfFonts();
  const fontDropdown = (key) => (d) => {
    d.addOption("", t("followObsidian"));
    for (const [en, zh, stack] of fonts) d.addOption(stack, getLang() === "zh" ? zh : en);
    if (st[key] && !fonts.some((f) => f[2] === st[key])) st[key] = "";
    d.setValue(st[key]).onChange((v) => { st[key] = v; save(); });
  };
  rows.push(new Setting(el).setName(t("bodyFont")).addDropdown(fontDropdown("pdfFont")));
  rows.push(new Setting(el).setName(t("headFont")).setDesc(t("headFontDesc")).addDropdown(fontDropdown("pdfHeadFont")));
  rows.push(new Setting(el).setName(t("fontSize")).addDropdown((d) => {
    for (const k in PDF_SIZES) d.addOption(k, `${t("sizes")[k]} (${PDF_SIZES[k]})`);
    d.setValue(st.pdfSize).onChange((v) => { st.pdfSize = v; save(); });
  }));
  rows.push(new Setting(el).setName(t("accent")).setDesc(t("accentDesc")).addColorPicker((c) =>
    c.setValue(st.pdfAccent).onChange((v) => { st.pdfAccent = v; save(); })));
  rows.forEach((r) => r.settingEl.toggle(st.pdfPretty));
}

function collectBlocksForFile(app, content, cache, src, target, crumbHeadings) {
  const mc = app.metadataCache;
  const hitOffsets = [...(cache.links || []), ...(cache.embeds || [])]
    .filter((l) => {
      const d = mc.getFirstLinkpathDest(getLinkpath(l.link), src.path);
      return d && d.path === target.path;
    })
    .map((l) => l.position.start.offset)
    .sort((a, b) => a - b);
  return extractBacklinkBlocks(content, cache, hitOffsets, { crumbHeadings });
}

async function appendPrintBacklinks(plugin, el, target, comp) {
  const files = plugin.relationCache.collectBacklinkFiles(target, plugin.settings);
  if (!files.length) return;
  const parts = [];
  for (const f of files) {
    const cache = plugin.app.metadataCache.getFileCache(f);
    if (!cache) continue;
    const content = await plugin.app.vault.cachedRead(f);
    const blocks = collectBlocksForFile(plugin.app, content, cache, f, target, plugin.settings.crumbHeadings);
    const fmKeys = plugin.relationCache.relation(f, target.path).fmKeys;
    if (!blocks.length && !fmKeys.length) continue;
    parts.push(`### [[${f.path.replace(/\.md$/, "")}|${f.basename}]]`);
    if (fmKeys.length) parts.push(`<div class="bd-print-crumbs">${escapeHtml(t("printFmLinks", fmKeys))}</div>`);
    for (const b of blocks) {
      if (b.crumbs.length) {
        parts.push(`<div class="bd-print-crumbs">${escapeHtml(b.crumbs.map(plainBreadcrumbText).join(" › "))}</div>`);
      }
      const text = splitLines(reindent(content.substring(b.start, b.end), b.indent, 0))
        .map((l) => l.replace(/\s\^[\w-]+\s*$/, ""))
        .join("\n")
        .replace(/\s+$/, "");
      parts.push(text);
    }
  }
  if (!parts.length) return;
  const md = "## " + t("printHeading", files.length) + "\n\n" + parts.join("\n\n");
  const box = el.createDiv({ cls: "bd-print-backlinks markdown-preview-view markdown-rendered" });
  box.createEl("hr");
  await MarkdownRenderer.render(plugin.app, md, box, target.path, comp);
  await wait(300);
  box.querySelectorAll("a.internal-link").forEach((a) => a.removeAttribute("href"));
}

function enhancePdfModal(plugin, modal) {
  const S = plugin.settings;
  if (typeof modal.print !== "function" || !modal.file) return;
  if (!S.pdfBacklinksEnabled && !S.pdfStyle) return;
  modal.__bdBacklinks = !!(S.pdfBacklinksEnabled && S.pdfBacklinks);
  if (S.pdfBacklinksEnabled) {
    const count = plugin.relationCache.collectBacklinkFiles(modal.file, S).length;
    new Setting(modal.contentEl)
      .setName(t("pdfInclude"))
      .setDesc(count ? t("pdfIncludeDesc", count) : t("pdfNoBacklinks"))
      .addToggle((tg) => tg.setValue(modal.__bdBacklinks).setDisabled(!count).onChange((v) => {
        modal.__bdBacklinks = v;
        S.pdfBacklinks = v;
        plugin.saveData(S);
      }));
  }
  const styled = S.pdfStyle;
  if (styled) addPdfStyleSettings(plugin, modal);
  const origPrint = modal.print;
  modal.print = async function (el, comp, includeName) {
    if (styled) applyPdfStyle(S, el);
    const body = await origPrint.call(this, el, comp, includeName);
    if (this.__bdBacklinks) {
      try {
        await appendPrintBacklinks(plugin, body || el, this.file, comp);
      } catch (e) {
        console.error("[roam-backlinks] pdf backlinks", e);
        new Notice(t("pdfBacklinksFailed"));
      }
    }
    return body;
  };
}

export function installPdfExport(plugin) {
  patchPdfExport({
    onModalOpen: (modal) => enhancePdfModal(plugin, modal),
    register: (fn) => plugin.register(fn),
  });
}
