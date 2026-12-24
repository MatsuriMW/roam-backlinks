var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.js
var main_exports = {};
__export(main_exports, {
  default: () => RoamBacklinks
});
module.exports = __toCommonJS(main_exports);
var import_obsidian14 = require("obsidian");

// src/i18n/strings-en.js
function buildEnStrings(mod, shift, monthName) {
  return {
    cmdToggleCase: "Toggle case-sensitive unlinked mentions for this note (writes a property)",
    caseOff: "Unlinked mentions: case-insensitive",
    caseOn: "Unlinked mentions: case-sensitive",
    cmdGoto: "Jump to backlinks of the current note",
    linkChanged: "This passage has changed in its note, so nothing was modified. Reopen this note to refresh the backlinks and try again.",
    linked: "Linked ✓",
    internalsChanged: "Roam Backlinks: this Obsidian version changed the backlinks pane internals, so some features are turned off. Details are in the developer console.",
    linkedTip: "Converted to a link. The panel refreshes when you leave or reopen this note.",
    collapse: "Collapse",
    jumpTip: `Open in its note (${mod}click: new tab)`,
    editHint: `${mod}Enter / ${mod}S save · Esc cancel · ${mod}B bold · ${mod}I italic · ${mod}E code · ${mod}${shift}H highlight`,
    cancel: "Cancel",
    save: "Save",
    sourceChanged: "The note was changed elsewhere and this passage can't be found",
    savedTo: (n) => `Saved to ${n}`,
    notSaved: (m) => `Not saved: ${m}`,
    showMoreLines: (n) => `Show ${n} more lines`,
    collapseChildren: "Collapse children",
    expandChildren: (n) => `Expand ${n} children`,
    moreItems: (n) => `… ${n} more`,
    lineChanged: "This line has changed in its note",
    notToggled: (m) => `Couldn't toggle the task: ${m}`,
    pdfInclude: "Include backlinks (linked mentions)",
    pdfIncludeDesc: (n) => `Append the passages in ${n} notes that link here`,
    pdfNoBacklinks: "No notes link to this one",
    pdfBacklinksFailed: "Couldn't add the backlinks to the PDF; only the note was exported",
    pdfLayout: "Layout",
    pdfPretty: "Refined typography",
    pdfPrettyDesc: "Off: export exactly as the reading view looks",
    followObsidian: "Same as Obsidian",
    bodyFont: "Body font",
    headFont: "Heading font",
    headFontDesc: "Empty: same as the body",
    fontSize: "Font size",
    sizes: { small: "Small", medium: "Medium", large: "Large" },
    accent: "Accent color",
    accentDesc: "Heading rules, links, list markers, quotes, table headers",
    printFmLinks: (keys) => `Links here from the ${keys.join(", ")} property`,
    printHeading: (n) => `Linked mentions (${n})`,
    whyMutual: "mutual",
    whyProp: (keys) => `property: ${keys.join("/")}`,
    whyCount: (n) => `${n} mentions`,
    secPages: (n) => `Pages · ${n}`,
    secJournals: (n) => `Daily notes · ${n}`,
    monthHead: (y, mo, n) => `${monthName(mo)} ${y} · ${n}`,
    yearHead: (y, n) => `${y} · ${n}`,
    monthOnly: (mo) => monthName(mo),
    yearCollapseTip: "Click to collapse this year",
    yearExpandTip: "Click to expand this year",
    cooccur: "Co-mentions",
    group: "Group",
    clear: "Clear",
    filterPlaceholder: "Filter backlinks…",
    names: "Names",
    nameTip: (isFile, linked, unlinked) => `${isFile ? "File name" : "Alias"} · ${linked} linked · ${unlinked} unlinked
Click: only this name · Shift-click: exclude it`,
    chipTip: (count, s) => `Mentioned together ${count}× · strength ${s} · Click: only with it · Shift-click: exclude it`,
    openTip: `Click: open · ${mod}click: new tab · Shift-click: stack in the right sidebar`,
    jumpRowTip: `Click: jump · ${mod}click: new tab · Shift-click: stack in the right sidebar`,
    stackClose: "Close",
    stackCloseOthers: "Close other notes in the sidebar",
    stackCloseAll: "Close all notes in the sidebar",
    stackCollapse: "Collapse",
    stackCollapseOthers: "Collapse others",
    stackCollapseAll: "Collapse all",
    stackExpand: "Expand",
    stackExpandAll: "Expand all",
    stackOpenInMain: "Open in main area",
    noGroups: "No co-mentioned pages to group by",
    other: "Other",
    clusterOn: "Showing only this cluster · click to cancel",
    clusterOff: "Show only this cluster (the backlinks below follow)",
    refTip: (n) => `Referenced ${n} times · click to see where`,
    words: "Words",
    wordsBtnTip: "Word stats for this note: frequent words and word pairs in its backlinks (remembered per note)",
    cmdWords: "Toggle word stats for the current note",
    wordsOn: "Word stats on for this note",
    wordsOff: "Word stats off for this note",
    wordsHead: (n, ready) => `In ${n} backlinks${ready ? " · ranked by distinctiveness" : " · counting the vault…"}`,
    wordsPairs: "Pairs",
    wordsNone: "Not enough text in the backlinks",
    wordTip: (count, s) => `In ${count} backlinks · distinctiveness ${s} · Click: only blocks with it`,
    pairTip: (c, a, b) => `Together in ${c} backlinks (${a} and ${b} on their own) · Click: only blocks with both`
  };
}

// src/i18n/strings-zh.js
function buildZhStrings(mod, shift) {
  return {
    cmdToggleCase: "切换：「提到当前文件名」区分大小写（写进当前笔记属性）",
    caseOff: "提到当前文件名：不区分大小写",
    caseOn: "提到当前文件名：区分大小写",
    cmdGoto: "跳到当前笔记的反向链接",
    linkChanged: "这一处原文已经变了，没有改动。重新打开这一页、刷新反链后再试",
    linked: "已链接 ✓",
    internalsChanged: "Roam Backlinks：这一版 Obsidian 改了反链面板的内部结构，部分功能先关掉了，详情在开发者控制台",
    linkedTip: "已转为链接；离开或重新打开这一页后刷新",
    collapse: "收起",
    jumpTip: `跳到原文（${mod}点 = 新标签）`,
    editHint: `${mod}↩/${mod}S 保存 · Esc 取消 · ${mod}B 粗 ${mod}I 斜 ${mod}E 码 ${mod}${shift}H 高亮`,
    cancel: "取消",
    save: "保存",
    sourceChanged: "原文在别处被改过，找不到这一段",
    savedTo: (n) => `已保存到 ${n}`,
    notSaved: (m) => `没保存：${m}`,
    showMoreLines: (n) => `展开其余 ${n} 行`,
    collapseChildren: "收起子块",
    expandChildren: (n) => `展开 ${n} 个子块`,
    moreItems: (n) => `… 还有 ${n} 项`,
    lineChanged: "原文这一行已经变了",
    notToggled: (m) => `没勾上：${m}`,
    pdfInclude: "包含反链（链接到当前文件）",
    pdfIncludeDesc: (n) => `正文后面接上 ${n} 篇笔记里引用这一页的内容`,
    pdfNoBacklinks: "没有笔记链接到这一页",
    pdfBacklinksFailed: "反链没能加进 PDF，只导出了正文",
    pdfLayout: "排版",
    pdfPretty: "精致排版",
    pdfPrettyDesc: "关掉 = 和阅读视图一样，原样导出",
    followObsidian: "跟随 Obsidian",
    bodyFont: "正文字体",
    headFont: "标题字体",
    headFontDesc: "不选 = 和正文一样",
    fontSize: "字号",
    sizes: { small: "小", medium: "中", large: "大" },
    accent: "强调色",
    accentDesc: "标题装饰线、链接、列表符号、引用块、表头",
    printFmLinks: (keys) => `属性·${keys.join("/")} 链接到这里`,
    printHeading: (n) => `链接到当前文件（${n}）`,
    whyMutual: "互链",
    whyProp: (keys) => `属性·${keys.join("/")}`,
    whyCount: (n) => `提到 ${n} 次`,
    secPages: (n) => `页面 · ${n}`,
    secJournals: (n) => `日记 · ${n}`,
    monthHead: (y, mo, n) => `${y} 年 ${mo} 月 · ${n}`,
    yearHead: (y, n) => `${y} 年 · ${n} 条`,
    monthOnly: (mo) => `${mo} 月`,
    yearCollapseTip: "点=折叠这一年",
    yearExpandTip: "点=展开这一年",
    cooccur: "共现筛选",
    group: "分组",
    clear: "清除",
    filterPlaceholder: "筛选反链文字…",
    names: "名字",
    nameTip: (isFile, linked, unlinked) => `${isFile ? "文件名" : "别名"} · 链接 ${linked} 条 · 提到 ${unlinked} 条
点=只看用这个名字的 · Shift 点=排除`,
    chipTip: (count, s) => `共现 ${count} 次 · 紧密度 ${s} · 点=只看含它 · Shift点=排除`,
    openTip: `点=打开 · ${mod}点=新标签 · Shift点=右侧栏叠放`,
    jumpRowTip: `点=跳转 · ${mod}点=新标签 · Shift点=右侧栏叠放`,
    stackClose: "关闭",
    stackCloseOthers: "关闭侧边栏里的其他笔记",
    stackCloseAll: "关闭侧边栏里的全部笔记",
    stackCollapse: "折叠",
    stackCollapseOthers: "折叠其他",
    stackCollapseAll: "全部折叠",
    stackExpand: "展开",
    stackExpandAll: "全部展开",
    stackOpenInMain: "在主区打开",
    noGroups: "没有可分组的共现页",
    other: "其它",
    clusterOn: "正在只看这簇 · 点=取消",
    clusterOff: "只看这簇（下面的反链也跟着收成这一簇）",
    refTip: (n) => `这一块被引用 ${n} 次 · 点开看谁引用`,
    words: "词频",
    wordsBtnTip: "这一页的词频：反链里的高频词和一起出现的词对（按页记住开关）",
    cmdWords: "开关当前页的词频",
    wordsOn: "这一页开了词频",
    wordsOff: "这一页关了词频",
    wordsHead: (n, ready) => `${n} 条反链${ready ? " · 按特征度排" : " · 正在统计全库…"}`,
    wordsPairs: "词对",
    wordsNone: "反链里的文字太少，统计不出来",
    wordTip: (count, s) => `出现在 ${count} 条反链里 · 特征度 ${s} · 点=只看含它的`,
    pairTip: (c, a, b) => `同时出现在 ${c} 条反链里（各自 ${a}、${b} 条）· 点=只看两词都有的`
  };
}

// src/i18n/i18n.js
var defaultMonthName = (mo) => new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(2e3, mo - 1, 1));
var STRINGS = {
  en: buildEnStrings("Ctrl+", "Shift+", defaultMonthName),
  zh: buildZhStrings("Ctrl+", "Shift+")
};
var activeLang = "en";
function initI18n({ lang = "en", isMacOS = false, monthName = defaultMonthName } = {}) {
  const mod = isMacOS ? "⌘" : "Ctrl+";
  const shift = isMacOS ? "⇧" : "Shift+";
  activeLang = /^zh/i.test(String(lang || "")) ? "zh" : "en";
  Object.assign(STRINGS.en, buildEnStrings(mod, shift, monthName));
  Object.assign(STRINGS.zh, buildZhStrings(mod, shift));
  return activeLang;
}
function getLang() {
  return activeLang;
}
function t(key, ...args) {
  const v = (STRINGS[activeLang] && STRINGS[activeLang][key]) ?? STRINGS.en[key];
  return typeof v === "function" ? v(...args) : v;
}

// src/core/settings.js
var DEFAULTS = {
  // 排序：页面按关系紧密度在前（互相链接 > 属性里链过来 > 正文提到次数），日记按日期从新到旧在后，最近 N 个月按月分段、更早的按年折叠
  customSort: true,
  recentMonths: 12,
  // 日记怎么认：留空 = 读 Obsidian 核心插件「日记」的文件夹和日期格式
  journalFolder: "",
  journalFormat: "",
  // 「链接到当前文件」默认展开，「提到当前文件」（未链接提及）默认折叠
  backlinkCollapsed: false,
  unlinkedCollapsed: true,
  // 这些文件夹里的笔记，正文底部不显示反链（每行一个）
  hideFolders: "",
  // 块：面包屑、面包屑带标题层级、命中标题时显示整节、按 Markdown 渲染、按子块结构折叠（一级子块最多列几个）、其余块超过几行先折叠
  showBreadcrumbs: true,
  crumbHeadings: true,
  headingSection: true,
  renderMarkdown: true,
  foldChildren: true,
  childLimit: 6,
  foldLines: 8,
  // 编辑：就地编辑、选中文字后输入成对符号 = 包裹、「转为链接」后不刷新面板
  inlineEdit: true,
  pairWrap: true,
  freezeAfterLink: true,
  // 筛选：共现筛选（默认展开、按紧密度排）、分组（最多几簇）、正文底部的文字筛选框、名字筛选、区分大小写用的属性名
  showCooccur: true,
  cooccurOpen: true,
  rankByStrength: true,
  groupBacklinks: true,
  groupMax: 8,
  textFilter: true,
  nameFilter: true,
  caseProperty: "case-sensitive",
  // 词频：工具栏放「词频」按钮，按页开关（开过的页记在 wordStatsPages 里），不是每页常驻
  wordStats: true,
  wordStatsPages: [],
  // 导航：Shift 点在右侧栏叠放（列表块用 Bullet / Zoom 插件聚焦进去）、块引用计数
  shiftStack: true,
  stackZoom: true,
  blockRefcount: true,
  // 单独列出的文件夹（比如 AI 维护的 wiki 层）：不进反链列表、不参与共现和分组，改在工具栏下方列成一行入口
  separateFolder: "",
  separateLabel: "",
  // 反链片段的字体（没装就回落到正文字体）
  snippetFont: "Lyon Text",
  // 导出 PDF：在自带的导出对话框里加「包含反链」和「排版」
  pdfBacklinksEnabled: true,
  pdfStyle: true,
  // 导出对话框里上次选的值
  pdfBacklinks: false,
  pdfPretty: true,
  pdfFont: "",
  pdfHeadFont: "",
  pdfSize: "medium",
  pdfAccent: "#3a6ea5"
};
var EXTRA_CONTEXT = true;
var splitLines = (text) => String(text ?? "").split(/\r?\n/);
var folderPrefix = (f) => {
  const clean = String(f || "").trim().replace(/^\/+|\/+$/g, "");
  return clean ? clean + "/" : "";
};
var hideFolders = (settings) => String(settings && settings.hideFolders || "").split(/[\r\n,]/).map(folderPrefix).filter(Boolean);
var sepFolder = (settings) => folderPrefix(settings && settings.separateFolder);
var caseKeys = (settings) => [
  .../* @__PURE__ */ new Set([String(settings && settings.caseProperty || "").trim() || "case-sensitive", "case-sensitive"])
];
var PDF_FONTS = [
  ["Georgia", "Georgia", "Georgia, serif"],
  ["Charter", "Charter", 'Charter, "Bitstream Charter", serif'],
  ["Iowan Old Style", "Iowan Old Style", '"Iowan Old Style", serif'],
  ["Palatino", "Palatino", 'Palatino, "Palatino Linotype", serif'],
  ["Times New Roman", "Times New Roman", '"Times New Roman", Times, serif'],
  ["Lyon Text", "Lyon Text", '"Lyon Text", serif'],
  ["Helvetica Neue", "Helvetica Neue", '"Helvetica Neue", Helvetica, Arial, sans-serif'],
  ["Inter", "Inter", "Inter, sans-serif"],
  ["Avenir Next", "Avenir Next", '"Avenir Next", Avenir, sans-serif'],
  ["Segoe UI", "Segoe UI", '"Segoe UI", sans-serif'],
  ["Songti SC", "宋体", '"Songti SC", "STSong", serif'],
  ["Source Han Serif", "思源宋体", '"Source Han Serif SC", "Noto Serif CJK SC", "Noto Serif SC", serif'],
  ["LXGW WenKai", "霞鹜文楷", '"LXGW WenKai", "LXGW WenKai GB", serif'],
  ["Kaiti SC", "楷体", '"Kaiti SC", "STKaiti", serif'],
  ["FZShuSong", "方正书宋", '"FZShuSong-Z01", "FZShuSong-Z01S", serif'],
  ["PingFang SC", "苹方", '"PingFang SC", sans-serif'],
  ["Source Han Sans", "思源黑体", '"Source Han Sans SC", "Noto Sans CJK SC", "Noto Sans SC", sans-serif'],
  ["Hiragino Sans GB", "冬青黑体", '"Hiragino Sans GB", sans-serif'],
  ["Georgia + Songti", "Georgia + 宋体", 'Georgia, "Songti SC", serif'],
  ["Charter + Songti", "Charter + 宋体", 'Charter, "Songti SC", serif'],
  ["Charter + PingFang", "Charter + 苹方", 'Charter, "PingFang SC", serif']
];
var PDF_SIZES = { small: "13px", medium: "14.5px", large: "16px" };
var SETTING_ROWS = [
  ["", "heading", "Blocks", "", "块", ""],
  ["showBreadcrumbs", "toggle", "Breadcrumbs", "Show the path above each block. Click a level to expand the context to it, Cmd/Ctrl-click to open the note there, Shift-click to open it in the right sidebar.", "面包屑", "命中块上方显示它所在的路径。点某一级 = 就地展开到那一级，⌘ 点 = 跳到原文，Shift 点 = 在右侧栏打开"],
  ["crumbHeadings", "toggle", "Headings in breadcrumbs", "Include the headings a block sits under.", "面包屑带标题层级", "面包屑里带上命中块所在的各级标题"],
  ["headingSection", "toggle", "Show whole sections", "When the link is in a heading, show the entire section under it.", "命中标题时显示整节", "链接写在标题里时，把这个标题下的整节一起显示"],
  ["renderMarkdown", "toggle", "Render Markdown", "Render blocks like the reading view instead of showing raw source.", "按 Markdown 渲染", "反链片段像阅读视图一样渲染，而不是显示源码"],
  ["foldChildren", "toggle", "Fold by child blocks", "List items show their first-level children; deeper children fold behind “…”.", "按子块结构折叠", "列表项列出一级子块，更深的子块收在「…」里"],
  ["childLimit", "number", "Children shown before “… N more”", "", "一级子块最多列几个", "超过的收成「… 还有 N 项」"],
  ["foldLines", "number", "Fold other blocks after this many lines", "0 = never fold.", "其余块超过几行先折叠", "0 = 不折叠"],
  ["snippetFont", "text", "Block font", "Font for backlink blocks. Falls back to the text font if it isn't installed. Empty = text font.", "反链片段字体", "没装这个字体时回落到正文字体；留空 = 正文字体"],
  ["", "heading", "Editing", "", "编辑", ""],
  ["inlineEdit", "toggle", "Edit in place", "Click a block to edit its source and write it back to the note, like in Logseq and Roam Research.", "就地编辑", "点一下块就地编辑源码并写回原笔记，和 Logseq、Roam Research 一样"],
  ["pairWrap", "toggle", "Wrap selection with paired symbols", 'With text selected, typing ( [ " etc. wraps it instead of replacing it; [ twice makes a [[link]].', "成对符号包裹选中文字", '选中文字后输入 ( [ " 等符号会把它包起来；连按两次 [ 变成 [[双链]]'],
  ["freezeAfterLink", "toggle", "Keep position after “Link”", "Linking an unlinked mention doesn't refresh or re-sort the panel, so you keep your place.", "「转为链接」后不刷新", "把未链接提及转成链接后，面板不刷新、不重排，阅读位置不变"],
  ["", "heading", "Sorting", "", "排序", ""],
  ["customSort", "toggle", "Sort by relationship", "Pages first, ranked by mutual links, then links from properties, then mention count; daily notes after, newest first, grouped by month and year.", "按关系排序", "页面在前，按互相链接 > 属性里链过来 > 提到次数排；日记在后，从新到旧，按月 / 按年分段"],
  ["recentMonths", "number", "Recent months shown month by month", "Older daily notes fold by year.", "最近几个月按月分段", "更早的日记按年折叠"],
  ["journalFolder", "text", "Daily notes folder", "Leave both empty to use the core Daily notes settings.", "日记文件夹", "和下一项都留空 = 用核心插件「日记」的设置"],
  ["journalFormat", "text", "Daily note date format", "Moment.js format, e.g. YYYY-MM-DD.", "日记日期格式", "Moment.js 格式，比如 YYYY-MM-DD"],
  ["backlinkCollapsed", "toggle", "Collapse linked mentions", "", "默认折叠「链接到当前文件」", ""],
  ["unlinkedCollapsed", "toggle", "Collapse unlinked mentions", "", "默认折叠「提到当前文件」", ""],
  ["hideFolders", "textarea", "Hide in-note backlinks in these folders", "One folder per line. The backlinks at the bottom of notes in these folders are hidden.", "这些文件夹不显示正文底部的反链", "每行一个文件夹"],
  ["", "heading", "Filtering", "", "筛选", ""],
  ["showCooccur", "toggle", "Co-mention filter", "List the other pages mentioned alongside this one. Click to show only blocks with it, Shift-click to exclude it.", "共现筛选", "列出和当前页一起出现的其它页面。点 = 只看含它的，Shift 点 = 排除"],
  ["cooccurOpen", "toggle", "Expand the co-mention filter by default", "", "共现筛选默认展开", ""],
  ["rankByStrength", "toggle", "Rank co-mentions by strength", "Rare, specific pages rank above pages that appear everywhere.", "共现按紧密度排序", "专属的页面排在到处出现的高频页前面"],
  ["groupBacklinks", "toggle", "Group button", "Cluster backlinks by their strongest co-mentioned pages.", "分组按钮", "按最紧密的共现页把反链聚成簇"],
  ["groupMax", "number", "Maximum clusters", "", "最多分几簇", ""],
  ["wordStats", "toggle", "Word stats button", "A “Words” button in the toolbar. Turn it on for a note to see the frequent words and word pairs in its backlinks; each note remembers its own switch.", "词频按钮", "工具栏里放一个「词频」按钮。对某一页打开后，列出它反链里的高频词和一起出现的词对；每页单独记住开关"],
  ["textFilter", "toggle", "Text filter under notes", "Add a filter box to the backlinks at the bottom of notes (the sidebar panel has its own).", "正文底部的文字筛选框", "给正文底部那份反链加一个筛选框（侧栏面板自带搜索）"],
  ["nameFilter", "toggle", "Filter by name", "When a note has aliases, filter backlinks by the name they use.", "名字筛选", "当前页有别名时，可以按用的是哪个名字筛选"],
  ["caseProperty", "text", "Case-sensitivity property", "Set this property to true in a note to show only unlinked mentions that match its name exactly. “case-sensitive” always works too.", "区分大小写的属性名", "笔记属性里把它设为 true，「提到当前文件」只显示大小写完全一致的写法。case-sensitive 也一直有效"],
  ["", "heading", "Navigation", "", "导航", ""],
  ["shiftStack", "toggle", "Shift-click stacks in the right sidebar", "Shift-click a link, block or title to open it below the previous one in the right sidebar.", "Shift 点在右侧栏叠放", "Shift 点链接、块或标题，在右侧栏往下叠放一页"],
  ["stackZoom", "toggle", "Zoom into stacked list blocks", "Uses the Zoom or Bullet plugin when installed.", "叠放的列表块聚焦进去", "装了 Zoom 或 Bullet 插件时生效"],
  ["blockRefcount", "toggle", "Block reference counts", "Show how many times a block with a ^id is referenced.", "块引用计数", "带 ^id 的块显示被引用了几次"],
  ["separateFolder", "text", "Separate folder", "Notes in this folder are listed as a row of links above the backlinks instead of in the list, e.g. an AI-maintained wiki. Empty = off.", "单独列出的文件夹", "这个文件夹里的笔记不进反链列表，改在上方列成一行入口（比如 AI 维护的 wiki）。留空 = 不用"],
  ["separateLabel", "text", "Label for the separate folder", "Empty = the folder name.", "单独列出的文件夹的标签", "留空 = 文件夹名"],
  ["", "heading", "Export to PDF", "", "导出 PDF", ""],
  ["pdfBacklinksEnabled", "toggle", "Backlinks in PDF export", "Add “Include backlinks” to Obsidian's Export to PDF dialog: every passage that links here is appended, grouped by note, with breadcrumbs.", "导出 PDF 带反链", "在自带的「导出为 PDF」对话框里加「包含反链」：引用这一页的每一处都接在正文后面，按来源笔记分组，带面包屑"],
  ["pdfStyle", "toggle", "Layout options in PDF export", "Add refined typography, fonts, font size and accent color to the dialog. Only affects the exported PDF.", "导出 PDF 的排版选项", "对话框里加精致排版、字体、字号和强调色，只作用于导出的 PDF"]
];

// src/host/obsidian-backlinks-adapter.js
var import_obsidian = require("obsidian");
var domComponentMap = /* @__PURE__ */ new WeakMap();
var sortChangedMap = /* @__PURE__ */ new WeakMap();
var hookedDoms = /* @__PURE__ */ new WeakSet();
var sortedDoms = /* @__PURE__ */ new WeakSet();
var matchProtoPatched = /* @__PURE__ */ new WeakSet();
function getFileTitleEl(fd) {
  if (!fd) return null;
  if (fd.selfEl) return fd.selfEl;
  return fd.el && typeof fd.el.querySelector === "function" ? fd.el.querySelector(":scope > .tree-item-self") : null;
}
function getFileItemEl(fd) {
  if (!fd) return null;
  if (fd.el) return fd.el;
  if (fd.containerEl) return fd.containerEl;
  const title = getFileTitleEl(fd);
  return title && typeof title.closest === "function" ? title.closest(".tree-item") || title : null;
}
function getFileDoms(dom) {
  return dom && dom.vChildren && dom.vChildren._children || [];
}
function getFileMatchesRaw(fd) {
  return fd && fd.vChildren && fd.vChildren._children || [];
}
function eachFileDom(dom, cb) {
  for (const fd of getFileDoms(dom)) cb(fd);
}
function eachMatch(dom, cb) {
  eachFileDom(dom, (fd) => {
    for (const m of getFileMatchesRaw(fd)) cb(m, fd);
  });
}
function rerenderFileDom(fd) {
  if (fd && typeof fd.renderContentMatches === "function") fd.renderContentMatches();
}
function getBacklinkComponents(view) {
  if (!view) return [];
  return [view.backlink, view.backlinks].filter(Boolean);
}
function isEmbeddedComponent(view, component) {
  return !!(view && component && component === view.backlinks);
}
function hasValidBacklinkDom(component) {
  return Array.isArray(component && component.backlinkDom && component.backlinkDom.vChildren && component.backlinkDom.vChildren._children);
}
function getDomComponent(dom) {
  return dom ? domComponentMap.get(dom) || null : null;
}
function setDomComponent(dom, component) {
  if (dom) domComponentMap.set(dom, component);
}
function getMatchDom(m) {
  return m && m.parentDom && m.parentDom.parentDom || null;
}
function getMatchComponent(m) {
  return getDomComponent(getMatchDom(m));
}
function invalidateMatchLayout(m) {
  const dom = getMatchDom(m);
  const sc = dom && dom.infinityScroll;
  if (sc && typeof sc.invalidate === "function") sc.invalidate(m);
}
function invalidateAllLayout(dom) {
  const sc = dom && dom.infinityScroll;
  if (sc && typeof sc.invalidateAll === "function") sc.invalidateAll();
}
function hookResultListChanged(dom, { onChanged, shapeOk, undoOn }) {
  if (!dom || hookedDoms.has(dom)) return false;
  if (!shapeOk("refresh", typeof dom.changed === "function", "result list refresh")) return false;
  hookedDoms.add(dom);
  const orig = dom.changed;
  const wrapped = dom.changed = function(...args) {
    const sortChanged = sortChangedMap.get(this);
    const r = sortChanged ? sortChanged() : orig.apply(this, args);
    onChanged(this);
    return r;
  };
  wrapped.cancel = function() {
    if (typeof orig.cancel === "function") orig.cancel();
    const sortChanged = sortChangedMap.get(dom);
    if (sortChanged && typeof sortChanged.cancel === "function") sortChanged.cancel();
    return wrapped;
  };
  wrapped.run = function() {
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
function hookResultListSort(dom, { createSortContext, compareFiles, afterSort, onUndoCleanup, shapeOk, undoOn }) {
  if (!dom || sortedDoms.has(dom)) return false;
  const v = dom.vChildren;
  if (!shapeOk("sort", v && typeof v.sort === "function" && typeof v.hasChildren === "function" && dom.emptyStateEl && dom.infinityScroll && typeof dom.infinityScroll.queueCompute === "function", "backlinks result list")) return false;
  sortedDoms.add(dom);
  const sortChanged = (0, import_obsidian.debounce)(() => dom.onChange(), 0);
  sortChangedMap.set(dom, sortChanged);
  undoOn(dom, () => {
    if (typeof sortChanged.cancel === "function") sortChanged.cancel();
    sortChangedMap.delete(dom);
    sortedDoms.delete(dom);
    delete dom.onChange;
    if (onUndoCleanup) onUndoCleanup(dom);
    try {
      dom.onChange();
    } catch {
    }
  });
  dom.onChange = function() {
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
function patchMatchRenderProto(component, { backlinkDoms, onDecorate, shapeOk, register }) {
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
  proto.render = function(...args) {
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
function canFreezeComponent(c, shapeOk) {
  const q = (x) => x && typeof x.add === "function";
  return shapeOk("freeze", (c.__bdFrozen || q(c.backlinkQueue) && q(c.unlinkedQueue)) && typeof c.recomputeBacklink === "function" && typeof c.recomputeUnlinked === "function", "backlinks update queue");
}
function freezeComponentQueues(c, undoOn) {
  if (c.__bdFrozen) return;
  undoOn(c, () => thawComponentQueues(c, true), "freeze");
  const dummy = { add() {
  }, remove() {
  }, runnable: { isCancelled: () => true, cancel() {
  } } };
  c.__bdQueues = { b: c.backlinkQueue, u: c.unlinkedQueue, dummy };
  c.backlinkQueue = dummy;
  c.unlinkedQueue = dummy;
  c.__bdEdits = /* @__PURE__ */ new Map();
  c.__bdLinked = /* @__PURE__ */ new Set();
  c.__bdFrozen = true;
}
function thawComponentQueues(c, recompute) {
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
function setPaneCollapsed(c, { backlinkCollapsed, unlinkedCollapsed }) {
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
    const collapsed = item && item.classList.contains("is-collapsed") || h.classList.contains("is-collapsed");
    if (unlinkedCollapsed !== collapsed) h.click();
    return true;
  }
  return false;
}
function patchPdfExport({ onModalOpen, register }) {
  const proto = import_obsidian.MarkdownView && import_obsidian.MarkdownView.prototype;
  if (!proto || typeof proto.printToPdf !== "function" || !import_obsidian.Modal) return;
  const orig = proto.printToPdf;
  proto.printToPdf = function(...args) {
    const origOpen = import_obsidian.Modal.prototype.open;
    import_obsidian.Modal.prototype.open = function(...a) {
      import_obsidian.Modal.prototype.open = origOpen;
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
      import_obsidian.Modal.prototype.open = origOpen;
    }
  };
  register(() => {
    proto.printToPdf = orig;
  });
}
function getDailyNotesOptions(app) {
  try {
    const dn = app.internalPlugins && app.internalPlugins.getPluginById("daily-notes");
    return dn && dn.instance && dn.instance.options || null;
  } catch {
    return null;
  }
}
function openGlobalSearch(app, query) {
  const s = app.internalPlugins && app.internalPlugins.getPluginById("global-search");
  if (s && s.instance) s.instance.openGlobalSearch(query);
}
function isBacklinkInDocumentEnabled(app) {
  const opt = app.internalPlugins && app.internalPlugins.getPluginById("backlink");
  return !!(opt && opt.enabled && opt.instance && opt.instance.options && opt.instance.options.backlinkInDocument);
}
function findFirstCommand(app, ids) {
  const cmds = app.commands && app.commands.commands || {};
  return ids.find((id) => cmds[id]) || null;
}
function executeCommand(app, id) {
  if (app.commands && typeof app.commands.executeCommandById === "function") {
    return app.commands.executeCommandById(id);
  }
  return false;
}
function registerCheckboxProperty(app, keys) {
  try {
    const tm = app.metadataTypeManager;
    if (tm && typeof tm.setType === "function" && keys.length) tm.setType(keys[0], "checkbox");
  } catch {
  }
}

// src/host/undo-registry.js
var import_obsidian2 = require("obsidian");
var UndoRegistry = class {
  constructor() {
    this.list = [];
    this.keys = /* @__PURE__ */ new WeakMap();
  }
  undoOn(owner, fn, key) {
    if (key) {
      let set = this.keys.get(owner);
      if (!set) this.keys.set(owner, set = /* @__PURE__ */ new Set());
      if (set.has(key)) return;
      set.add(key);
    }
    this.list.push({ owner, fn });
  }
  prune(liveOwners) {
    this.list = this.list.filter((u) => liveOwners.has(u.owner));
  }
  undoAll() {
    for (const u of this.list.splice(0).reverse()) {
      try {
        u.fn();
      } catch (e) {
        console.error("[roam-backlinks] undo", e);
      }
    }
  }
};
var ShapeGuard = class {
  constructor() {
    this.missed = /* @__PURE__ */ new Set();
  }
  shapeOk(feature, ok, what) {
    if (ok) return true;
    if (!this.missed.has(feature)) {
      this.missed.add(feature);
      console.warn(`[roam-backlinks] ${feature}: Obsidian's internal ${what} has changed, skipping this feature`);
      if (this.missed.size === 1) new import_obsidian2.Notice(t("internalsChanged"));
    }
    return false;
  }
};

// src/host/vault-index.js
var import_obsidian3 = require("obsidian");

// src/core/cooccur.js
function relationScore({ mentionCount = 0, mutual = false, fmKeys = [] }) {
  const score = (mutual ? 1e3 : 0) + (fmKeys.length ? 500 : 0) + mentionCount;
  const why = [];
  if (mutual) why.push(t("whyMutual"));
  if (fmKeys.length) why.push(t("whyProp", fmKeys));
  if (mentionCount > 1) why.push(t("whyCount", mentionCount));
  return { score, why, fmKeys };
}
function extractJournalDateInput(filePath, basename, { folder = "", format = "YYYY-MM-DD" } = {}) {
  const path = String(filePath || "").replace(/\.md$/, "");
  if (folder && !path.startsWith(folder + "/")) return null;
  return format.includes("/") ? folder ? path.slice(folder.length + 1) : path : basename;
}
function computeSectionPlan(entries, { recentMonths = 12, nowYear, nowMonth, yearOpen = /* @__PURE__ */ new Set() }) {
  const cutoff = nowYear * 12 + nowMonth - (recentMonths - 1);
  const info = entries.map(({ fd, date, why }) => {
    if (!date) return { fd, kind: "page", why: why || null };
    const recent = date.y * 12 + (date.mo - 1) >= cutoff;
    return { fd, kind: "journal", d: date, bucket: recent ? `m${date.y}-${date.mo}` : `y${date.y}`, recent, why: null };
  });
  const count = (pred) => info.filter(pred).length;
  const pages = count((x) => x.kind === "page");
  const journals = count((x) => x.kind === "journal");
  const plan = [];
  let prevKind = null, prevBucket = null;
  for (let i = 0; i < info.length; i++) {
    const x = info[i];
    const heads = [];
    if (x.kind !== prevKind) {
      heads.push({ cls: "bd-head-sec", text: x.kind === "page" ? t("secPages", pages) : t("secJournals", journals) });
    }
    let fold = false, hidden = false;
    if (x.kind === "journal") {
      const isOpen = yearOpen.has(x.d.y);
      if (x.bucket !== prevBucket) {
        const n = count((y) => y.bucket === x.bucket);
        if (x.recent) heads.push({ cls: "bd-head-month", text: t("monthHead", x.d.y, x.d.mo, n) });
        else heads.push({ cls: "bd-head-year", text: t("yearHead", x.d.y, n), year: x.d.y, open: isOpen });
        if (!x.recent && !isOpen) fold = true;
      } else if (!x.recent && !isOpen) {
        hidden = true;
      }
      const prev = info[i - 1];
      const prevMo = prev && prev.kind === "journal" && prev.d.y === x.d.y ? prev.d.mo : -1;
      if (!x.recent && isOpen && x.d.mo !== prevMo) {
        heads.push({ cls: "bd-head-month", text: t("monthOnly", x.d.mo) });
      }
    }
    plan.push({ fd: x.fd, kind: x.kind, heads, fold, hidden, why: x.why });
    prevKind = x.kind;
    prevBucket = x.bucket || null;
  }
  return plan;
}
function cooccurStrength(co, df, totalNotes) {
  return co * Math.log(1 + totalNotes / Math.max(1, df));
}
function keyLabel(k) {
  const body = k.slice(2);
  if (k[0] === "f") {
    const parts = body.split("/");
    return parts[parts.length - 1].replace(/\.md$/, "");
  }
  return body;
}
function isClusterActive(st, key, topSet) {
  if (key === "__other") {
    return st.include.size === 0 && st.exclude.size === topSet.size && [...topSet].every((k) => st.exclude.has(k));
  }
  return st.include.size === 1 && st.include.has(key) && st.exclude.size === 0;
}
function buildClusters(counts, items, scoreFn, groupMax) {
  const scored = Array.from(counts.entries()).sort((a, b) => scoreFn(b[0], b[1].count) - scoreFn(a[0], a[1].count) || b[1].count - a[1].count);
  const top = scored.slice(0, groupMax);
  const topSet = new Set(top.map((x) => x[0]));
  const groups = /* @__PURE__ */ new Map();
  for (const [k] of top) groups.set(k, []);
  const other = [];
  for (const it of items) {
    let hit = false;
    for (const k of it.pages.keys()) {
      if (topSet.has(k)) {
        groups.get(k).push(it);
        hit = true;
      }
    }
    if (!hit) other.push(it);
  }
  return { top, topSet, groups, other };
}

// src/core/word-stats.js
var STOP_WORDS = new Set("一个 一些 一下 一点 一种 一样 一直 一起 一次 没有 我们 你们 他们 她们 它们 自己 这个 那个 这些 那些 这样 那样 这么 那么 这种 那种 这里 那里 哪里 什么 怎么 怎样 为什么 因为 所以 但是 如果 然后 还是 已经 可以 就是 不是 还有 只是 而且 或者 不过 虽然 因此 于是 并且 然而 其实 应该 可能 需要 觉得 知道 现在 时候 之后 以后 之前 以前 今天 明天 昨天 非常 比较 很多 不要 不会 不能 有点 有些 出来 起来 进行 通过 关于 对于 以及 等等 东西 事情 问题 方面 情况 部分 所有 每个 直接 主要 之类 感觉 比如 的话 都是 也是 就是 而是 只有 之间 一般 其他 别人 更加 特别 目前 当时 同时 甚至 本身 另外 一定 完全 确实 真的 好像 这次 还会 还能 能够 或许 也许 大概 左右 如何 是否 为了 其中 这是 那是 就会 都有 有的 一件 一条 一样 这一 那一 the and for are but not you all any can had her was one our out has have this that with from they will would there their what when which been were into than then them these those some such just also more most other only over very about after before because could should while where your its get got like how why who todo doing done later now failed canceled cancelled waiting paused scheduled deadline https http www com tok true false null suspended toreview 的是 不错 穿的".split(" "));
var CJK_RE = /[㐀-鿿]/;
var DICT_MAX = 8;
var segmenter = null;
var wordDict = /* @__PURE__ */ new Set();
function setWordDict(names) {
  wordDict = /* @__PURE__ */ new Set();
  for (const n of names) {
    const w = String(n || "").trim().toLowerCase();
    if (w.length >= 2 && w.length <= DICT_MAX && CJK_RE.test(w) && !/\s/.test(w)) wordDict.add(w);
  }
}
function wordsOf(text) {
  if (!segmenter) {
    try {
      segmenter = new Intl.Segmenter("zh", { granularity: "word" });
    } catch {
      return [];
    }
  }
  let s = String(text || "").replace(/!?\[\[[^\]]*\]\]/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, " ").replace(/`[^`]*`/g, " ").replace(/(^|\s)#[^\s#]+/g, " ").replace(/\^[\w-]+/g, " ").replace(/\[?[\w\u3400-\u9fff-]+::[^\]\n]*\]?/g, " ").toLowerCase();
  const out = [];
  if (wordDict.size) {
    let rest = "";
    for (let i = 0; i < s.length; ) {
      let hit = "";
      if (CJK_RE.test(s[i])) {
        for (let L = Math.min(DICT_MAX, s.length - i); L >= 2 && !hit; L--) {
          if (wordDict.has(s.substr(i, L))) hit = s.substr(i, L);
        }
      }
      if (hit) {
        if (!STOP_WORDS.has(hit)) out.push(hit);
        rest += " ";
        i += hit.length;
      } else {
        rest += s[i++];
      }
    }
    s = rest;
  }
  for (const seg of segmenter.segment(s)) {
    const w = seg.segment;
    if (!seg.isWordLike || /^[\d.,:%_-]+[a-z]{0,3}$/.test(w) || STOP_WORDS.has(w)) continue;
    if (CJK_RE.test(w) ? w.length < 2 : w.length < 3) continue;
    out.push(w);
  }
  return out;
}
function wordPairs(docs, words, limit) {
  const df = new Map(words.map((w) => [w, 0]));
  for (const d of docs) for (const w of d) if (df.has(w)) df.set(w, df.get(w) + 1);
  const pairs = [];
  for (let i = 0; i < words.length; i++) {
    for (let j = i + 1; j < words.length; j++) {
      const a = words[i], b = words[j];
      if (a.includes(b) || b.includes(a)) continue;
      let c = 0;
      for (const d of docs) if (d.has(a) && d.has(b)) c++;
      if (c < 2) continue;
      const lmi = c * Math.log2(c * docs.length / (df.get(a) * df.get(b)));
      if (lmi > 0) pairs.push({ a, b, c, ca: df.get(a), cb: df.get(b), lmi });
    }
  }
  return pairs.sort((x, y) => y.lmi - x.lmi).slice(0, limit);
}
function rankWords(docs, bg) {
  const count = /* @__PURE__ */ new Map();
  for (const d of docs) for (const w of d) count.set(w, (count.get(w) || 0) + 1);
  const score = (w, c) => bg ? c * Math.log(1 + bg.N / Math.max(1, bg.df.get(w) || 1)) : c;
  const minC = docs.length < 5 ? 1 : 2;
  return [...count].filter(([, c]) => c >= minC).map(([w, c]) => ({ w, c, s: score(w, c) })).sort((a, b) => b.s - a.s || b.c - a.c);
}

// src/host/reveal-line.js
var nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));
var wait = (ms) => new Promise((r) => setTimeout(r, ms));
var LINE_PREFIX_RE = /^\s*(?:>\s*)*(?:(?:[-*+]|\d+[.)])\s+)?(?:\[.\]\s+)?(?:#{1,6}\s+)?/;
async function centerOn(sc, measure) {
  for (let i = 0; i < 10; i++) {
    await nextFrame();
    await nextFrame();
    const m = measure();
    if (!m) return;
    const s = sc.getBoundingClientRect();
    const delta = m.top + m.height / 2 - (s.top + s.height / 2);
    if (Math.abs(delta) < 2) return;
    const before = sc.scrollTop;
    sc.scrollTop = before + delta;
    if (Math.abs(sc.scrollTop - before) < 1) return;
  }
}
function previewElAt(renderer, line) {
  const sec = (renderer.sections || []).find((s) => s.start && s.end && s.lines !== 0 && s.start.line <= line && line <= s.end.line);
  if (!sec || !sec.el || !sec.el.isConnected || !sec.el.firstElementChild) return null;
  const lis = sec.el.querySelectorAll(`li[data-line="${line - sec.start.line}"]`);
  return lis.length ? lis[lis.length - 1] : sec.el.firstElementChild;
}
function ownRange(el) {
  const range = document.createRange();
  if (el.tagName === "LI") {
    range.setStart(el, 0);
    const sub = [...el.children].find((c) => /^(UL|OL)$/.test(c.tagName) || c.classList.contains("list-children"));
    if (sub) range.setEndBefore(sub);
    else range.setEnd(el, el.childNodes.length);
  } else {
    range.selectNodeContents(el);
  }
  return range;
}
async function revealLine(view, line, select = true) {
  if (!view || !view.getMode) return;
  if (view.getMode() === "source") {
    const ed = view.editor;
    const cm = ed && ed.cm;
    if (!cm) return;
    line = Math.max(0, Math.min(line, ed.lastLine()));
    const text = ed.getLine(line);
    if (select) {
      const from = text.match(LINE_PREFIX_RE)[0].length;
      const to = Math.max(from, text.replace(/\s+\^[\w-]+\s*$/, "").replace(/\s+$/, "").length);
      ed.setSelection({ line, ch: from }, { line, ch: to });
    } else {
      ed.setCursor({ line, ch: text.length });
    }
    ed.focus();
    const pos = cm.state.doc.line(line + 1).from;
    cm.dispatch({ effects: cm.constructor.scrollIntoView(pos, { y: "center" }) });
    await centerOn(cm.scrollDOM, () => {
      const b = cm.lineBlockAt(pos);
      return { top: cm.documentTop + b.top, height: b.height };
    });
    return;
  }
  const pm = view.previewMode;
  const rd = pm && pm.renderer;
  const sc = rd && rd.previewEl;
  if (!sc) return;
  pm.applyScroll(line);
  let el = null;
  for (let i = 0; i < 12 && !el; i++) {
    await wait(i ? 80 : 30);
    el = previewElAt(rd, line);
  }
  if (!el) return;
  await centerOn(sc, () => {
    const cur = previewElAt(rd, line);
    return cur ? ownRange(cur).getBoundingClientRect() : null;
  });
  if (!select) return;
  const target = previewElAt(rd, line);
  if (!target) return;
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(ownRange(target));
}
async function openAt(app, file, line, newLeaf) {
  if (!file) return;
  const leaf = app.workspace.getLeaf(newLeaf);
  await leaf.openFile(file, { active: true, eState: { line } });
  if (line == null || line < 0) return;
  await wait(60);
  await revealLine(leaf.view, line);
}

// src/host/vault-index.js
function targetNames(app, file) {
  if (!file) return [];
  const fm = (app.metadataCache.getFileCache(file) || {}).frontmatter || {};
  const al = fm.aliases == null ? fm.alias == null ? [] : fm.alias : fm.aliases;
  const list = (Array.isArray(al) ? al : String(al).split(",")).map((x) => String(x).trim()).filter(Boolean);
  const out = [];
  for (const n of [file.basename, ...list]) {
    if (!out.some((x) => x.toLowerCase() === n.toLowerCase())) out.push(n);
  }
  return out;
}
function caseNames(app, file, settings) {
  if (!file) return null;
  const cache = app.metadataCache.getFileCache(file);
  const fm = cache && cache.frontmatter || {};
  if (!caseKeys(settings).some((k) => fm[k] === true || fm[k] === "true")) return null;
  const al = fm.aliases == null ? fm.alias == null ? [] : fm.alias : fm.aliases;
  const list = Array.isArray(al) ? al : String(al).split(",");
  return /* @__PURE__ */ new Set([file.basename, ...list.map((x) => String(x).trim()).filter(Boolean)]);
}
function caseSignature(app, file, settings) {
  const n = caseNames(app, file, settings);
  return n ? [...n].join("") : "";
}
function journalConfig(app, settings) {
  let folder = String(settings.journalFolder || "").trim();
  let format = String(settings.journalFormat || "").trim();
  if (!folder && !format) {
    const o = getDailyNotesOptions(app);
    if (o) {
      folder = o.folder || "";
      format = o.format || "";
    }
  }
  return { folder: folder.replace(/^\/+|\/+$/g, ""), format: format || "YYYY-MM-DD" };
}
function getJournalDate(app, file, settings) {
  if (!file || file.extension !== "md") return null;
  const cfg = journalConfig(app, settings);
  const name = extractJournalDateInput(file.path, file.basename, cfg);
  if (name == null) return null;
  const d = (0, import_obsidian3.moment)(name, cfg.format, true);
  if (!d.isValid()) return null;
  const y = d.year(), mo = d.month() + 1;
  return { y, mo, key: y * 1e4 + mo * 100 + d.date() };
}
var BlockRefIndex = class {
  constructor(app) {
    this.app = app;
    this.counts = null;
    this.src = null;
  }
  isBuilt() {
    return !!this.counts;
  }
  getCount(path, id) {
    return this.counts ? this.counts.get(path + "#^" + id) || 0 : 0;
  }
  build() {
    this.counts = /* @__PURE__ */ new Map();
    this.src = /* @__PURE__ */ new Map();
    for (const f of this.app.vault.getMarkdownFiles()) this.indexFile(f);
  }
  removeFile(path) {
    if (!this.counts) return;
    const prev = this.src.get(path);
    if (prev) {
      for (const k of prev) {
        const n = (this.counts.get(k) || 0) - 1;
        if (n <= 0) this.counts.delete(k);
        else this.counts.set(k, n);
      }
    }
    this.src.delete(path);
  }
  indexFile(f) {
    if (!this.counts) return;
    this.removeFile(f.path);
    const c = this.app.metadataCache.getFileCache(f);
    const keys = [];
    if (c) {
      for (const l of (c.links || []).concat(c.embeds || [])) {
        const mm = /^([^#|]*)#\^([\w-]+)/.exec(l.link || "");
        if (!mm) continue;
        const lp = mm[1].trim();
        const dest = lp ? this.app.metadataCache.getFirstLinkpathDest(lp, f.path) : f;
        if (dest) keys.push(dest.path + "#^" + mm[2]);
      }
    }
    this.src.set(f.path, keys);
    for (const k of keys) this.counts.set(k, (this.counts.get(k) || 0) + 1);
  }
  rename(file, oldPath) {
    if (!this.counts) return;
    const pairs = [];
    const walk = (af, old) => {
      if (af.children) for (const ch of af.children) walk(ch, old + "/" + ch.name);
      else if (af.extension === "md") pairs.push([af, old]);
    };
    walk(file, oldPath);
    if (!pairs.length) return;
    const redo = /* @__PURE__ */ new Set();
    const unresolved = this.app.metadataCache.unresolvedLinks || {};
    for (const [f, old] of pairs) {
      const prefix = old + "#^";
      const names = [f.basename, f.path.replace(/\.md$/, "")];
      for (const [src, keys] of this.src) if (src !== old && keys.some((k) => k.startsWith(prefix))) redo.add(src);
      for (const src in unresolved) if (names.some((n) => unresolved[src][n])) redo.add(src);
      this.removeFile(old);
      redo.add(f.path);
    }
    for (const p of redo) {
      const f = this.app.vault.getAbstractFileByPath(p);
      if (f && f.extension === "md") this.indexFile(f);
    }
  }
};
var RelationCache = class {
  constructor(app) {
    this.app = app;
    this._df = null;
    this._udf = null;
    this._tags = null;
  }
  clear() {
    this._df = null;
    this._udf = null;
    this._tags = null;
  }
  pageDf(path) {
    if (!this._df) {
      this._df = /* @__PURE__ */ new Map();
      const rl = this.app.metadataCache.resolvedLinks || {};
      for (const src in rl) {
        const t2 = rl[src];
        for (const tgt in t2) this._df.set(tgt, (this._df.get(tgt) || 0) + t2[tgt]);
      }
    }
    return this._df.get(path) || 0;
  }
  keyDf(key) {
    if (key[0] === "t") {
      if (!this._tags) this._tags = this.app.metadataCache.getTags && this.app.metadataCache.getTags() || {};
      return this._tags[key.slice(2)] || 0;
    }
    if (key[0] === "f") return this.pageDf(key.slice(2));
    if (!this._udf) {
      this._udf = /* @__PURE__ */ new Map();
      const ul = this.app.metadataCache.unresolvedLinks || {};
      for (const src in ul) {
        const t2 = ul[src];
        for (const tgt in t2) this._udf.set(tgt, (this._udf.get(tgt) || 0) + t2[tgt]);
      }
    }
    return this._udf.get(key.slice(2)) || 0;
  }
  relation(srcFile, targetPath) {
    const rl = this.app.metadataCache.resolvedLinks || {};
    const mentionCount = rl[srcFile.path] && rl[srcFile.path][targetPath] || 0;
    const mutual = !!(rl[targetPath] && rl[targetPath][srcFile.path]);
    const fmKeys = [];
    const cache = this.app.metadataCache.getFileCache(srcFile);
    for (const l of cache && cache.frontmatterLinks || []) {
      const lp = (l.link || "").split("#")[0].split("|")[0].trim();
      const dest = lp && this.app.metadataCache.getFirstLinkpathDest(lp, srcFile.path);
      if (dest && dest.path === targetPath) {
        const k = String(l.key || "").split(".")[0];
        if (k && !fmKeys.includes(k)) fmKeys.push(k);
      }
    }
    return relationScore({ mentionCount, mutual, fmKeys });
  }
  collectBacklinkFiles(target, settings) {
    const rl = this.app.metadataCache.resolvedLinks || {};
    const sep = sepFolder(settings);
    const files = [];
    for (const src in rl) {
      if (src === target.path || !rl[src][target.path]) continue;
      if (sep && src.startsWith(sep)) continue;
      const f = this.app.vault.getAbstractFileByPath(src);
      if (f && f.extension === "md") files.push(f);
    }
    const rel = /* @__PURE__ */ new Map();
    const relOf = (f) => {
      if (!rel.has(f.path)) rel.set(f.path, this.relation(f, target.path));
      return rel.get(f.path);
    };
    const lang = getLang();
    return files.sort((a, b) => {
      const da = getJournalDate(this.app, a, settings);
      const db = getJournalDate(this.app, b, settings);
      if (!da !== !db) return da ? 1 : -1;
      if (da) return db.key - da.key;
      return relOf(b).score - relOf(a).score || a.basename.localeCompare(b.basename, lang);
    });
  }
};
var WordBackgroundIndex = class {
  constructor(app) {
    this.app = app;
    this._dictN = -1;
    this._bg = null;
    this._busy = false;
  }
  ensureWordDict() {
    const files = this.app.vault.getMarkdownFiles();
    if (this._dictN === files.length) return;
    const names = [];
    for (const f of files) {
      names.push(f.basename);
      const fm = (this.app.metadataCache.getFileCache(f) || {}).frontmatter;
      const al = fm && (fm.aliases || fm.alias);
      if (al) names.push(...Array.isArray(al) ? al : String(al).split(","));
    }
    setWordDict(names);
    this._dictN = files.length;
  }
  getOrStart(isUnloaded, onReady) {
    if (this._bg || this._busy) return this._bg;
    this._busy = true;
    (async () => {
      const df = /* @__PURE__ */ new Map();
      const files = this.app.vault.getMarkdownFiles();
      for (let i = 0; i < files.length; i++) {
        if (isUnloaded()) return;
        try {
          for (const w of new Set(wordsOf(await this.app.vault.cachedRead(files[i])))) {
            df.set(w, (df.get(w) || 0) + 1);
          }
        } catch {
        }
        if (i % 40 === 39) await wait(0);
      }
      this._bg = { df, N: files.length };
      this._busy = false;
      if (onReady) onReady();
    })();
    return null;
  }
};

// src/host/sidebar-stack.js
var import_obsidian4 = require("obsidian");
var STACK_OWNER = "sidebarStackOwner";
var STACK_RELEASED = "sidebar-stack-released";
var STACK_COLLAPSED = "sidebar-stack-collapsed";
function sidebarNotes(app) {
  const ws = app.workspace;
  const types = /* @__PURE__ */ new Set(["empty", ...Object.values(app.viewRegistry.typeByExtension || {})]);
  const notes = [];
  ws.iterateAllLeaves((leaf) => {
    if (leaf.getRoot() === ws.rightSplit && types.has(leaf.getViewState().type)) notes.push(leaf);
  });
  return notes;
}
function stackLeaf(app) {
  const ws = app.workspace;
  const last = sidebarNotes(app).pop();
  const top = ws.rightSplit.children[0];
  if (ws.rightSplit.collapsed) ws.rightSplit.expand();
  let leaf = null;
  if (last) try {
    leaf = ws.createLeafBySplit(last, "horizontal", false);
  } catch {
  }
  if (!leaf && top) try {
    leaf = ws.createLeafInParent(top, 0);
  } catch {
  }
  return leaf || ws.getRightLeaf(true);
}
var stackGroup = (leaf) => leaf.parent?.containerEl;
var isStackCollapsed = (leaf) => !!stackGroup(leaf)?.hasClass(STACK_COLLAPSED);
var setStackCollapsed = (leaf, on) => stackGroup(leaf)?.toggleClass(STACK_COLLAPSED, on);
var saveStackCollapsed = (app) => app.saveLocalStorage(STACK_COLLAPSED, sidebarNotes(app).filter(isStackCollapsed).map((l) => l.id));
function restoreStackCollapsed(app) {
  const ids = new Set(app.loadLocalStorage(STACK_COLLAPSED) || []);
  for (const leaf of sidebarNotes(app)) if (ids.has(leaf.id)) setStackCollapsed(leaf, true);
}
function addStackMenu(app, menu, leaf, text) {
  const notes = sidebarNotes(app);
  if (!notes.includes(leaf)) return;
  const add = (section, key, icon, run) => menu.addItem((item) => item.setSection(section).setTitle(text(key)).setIcon(icon).onClick(run));
  const fold = (key, icon, run) => add("pane", key, icon, () => {
    run();
    saveStackCollapsed(app);
  });
  const others = notes.filter((l) => l !== leaf);
  const multi = notes.length > 1;
  const collapsed = isStackCollapsed(leaf);
  if (!menu.items.some((it) => it.section === "close")) add("close", "stackClose", "lucide-x", () => leaf.detach());
  if (multi) {
    add("close", "stackCloseOthers", "lucide-x", () => others.forEach((l) => {
      if (!l.pinned) l.detach();
    }));
    add("close", "stackCloseAll", "lucide-x", () => {
      notes.forEach((l) => {
        if (!l.pinned) l.detach();
      });
      if (!sidebarNotes(app).length) app.workspace.rightSplit.collapse();
    });
  }
  if (!collapsed) fold("stackCollapse", "lucide-chevrons-down-up", () => setStackCollapsed(leaf, true));
  if (multi) {
    fold("stackCollapseOthers", "lucide-chevrons-down-up", () => others.forEach((l) => {
      if (l.parent !== leaf.parent) setStackCollapsed(l, true);
    }));
    fold("stackCollapseAll", "lucide-chevrons-down-up", () => notes.forEach((l) => setStackCollapsed(l, true)));
  }
  if (collapsed) fold("stackExpand", "lucide-chevrons-up-down", () => setStackCollapsed(leaf, false));
  if (multi) fold("stackExpandAll", "lucide-chevrons-up-down", () => notes.forEach((l) => setStackCollapsed(l, false)));
  if (leaf.getViewState().state?.file) add("open", "stackOpenInMain", "lucide-arrow-up-right", () => openInMain(app, leaf));
}
async function openInMain(app, leaf) {
  const ws = app.workspace;
  const main = ws.getMostRecentLeaf(ws.rootSplit);
  const target = main.pinned ? ws.createLeafInParent(main.parent, main.parent.children.indexOf(main) + 1) : main;
  const { type, state } = leaf.getViewState();
  await target.setViewState({ type, state, active: true });
  ws.setActiveLeaf(target, { focus: true });
}
function claimSidebarStack(plugin, text) {
  const ws = plugin.app.workspace;
  if (plugin.stackReleased || ws[STACK_OWNER]) return;
  ws[STACK_OWNER] = plugin.manifest.id;
  const c = plugin.addChild(new import_obsidian4.Component());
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
async function openStackedFile(app, settings, file, line) {
  if (!file) return;
  const ws = app.workspace;
  const leaf = stackLeaf(app);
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
function openStackedLink(app, settings, linktext, sourcePath) {
  const hash = linktext.indexOf("#");
  const path = (hash < 0 ? linktext : linktext.slice(0, hash)).trim();
  const subpath = hash < 0 ? "" : linktext.slice(hash);
  const dest = app.metadataCache.getFirstLinkpathDest(path || "", sourcePath);
  if (!dest) return;
  let line = -1;
  if (subpath) {
    const c = app.metadataCache.getFileCache(dest);
    const r = c && (0, import_obsidian4.resolveSubpath)(c, subpath);
    if (r) {
      const p = r.block && r.block.position || r.current && r.current.position;
      if (p) line = p.start.line;
    }
  }
  openStackedFile(app, settings, dest, line);
}

// src/host/vault-edits.js
var import_obsidian5 = require("obsidian");
async function saveBlockEdit(app, file, range, next) {
  let changed = false;
  await app.vault.process(file, (data) => {
    let at = -1;
    if (data.substring(range.start, range.end) === range.text) at = range.start;
    else {
      const first = data.indexOf(range.text);
      if (first >= 0 && data.indexOf(range.text, first + 1) < 0) at = first;
    }
    if (at < 0) throw new Error(t("sourceChanged"));
    changed = next !== range.text;
    return data.substring(0, at) + next + data.substring(at + range.text.length);
  });
  return changed;
}
async function toggleTaskLine(app, file, line) {
  try {
    await app.vault.process(file, (data) => {
      const eol = data.includes("\r\n") ? "\r\n" : "\n";
      const ls = splitLines(data);
      const mt = ls[line] !== void 0 && ls[line].match(/^(\s*(?:[-*+]|\d+[.)])\s+\[)(.)(\])/);
      if (!mt) throw new Error(t("lineChanged"));
      ls[line] = mt[1] + (mt[2] === " " ? "x" : " ") + mt[3] + ls[line].slice(mt[0].length);
      return ls.join(eol);
    });
  } catch (e) {
    new import_obsidian5.Notice(t("notToggled", e.message), 5e3);
  }
}
async function linkUnlinkedMention(app, comp, m, file, range, undoOn) {
  const target = comp.__bdTarget;
  if (!target) return false;
  freezeComponentQueues(comp, undoOn);
  const text = m.content.slice(range[0], range[1]);
  const edits = comp.__bdEdits.get(file.path) || [];
  const at = range[0] + edits.reduce((s, x) => s + (x.at < range[0] ? x.delta : 0), 0);
  const link = app.fileManager.generateMarkdownLink(target, file.path, "", text);
  let ok = false;
  await app.vault.process(file, (data) => {
    if (data.slice(at, at + text.length) !== text) return data;
    ok = true;
    return data.slice(0, at) + link + data.slice(at + text.length);
  });
  if (!ok) {
    new import_obsidian5.Notice(t("linkChanged"));
    return false;
  }
  edits.push({ at: range[0], delta: link.length - text.length });
  comp.__bdEdits.set(file.path, edits);
  comp.__bdLinked.add(file.path + ":" + range[0]);
  return true;
}
function toggleCaseSensitiveFrontmatter(app, file, keys) {
  return app.fileManager.processFrontMatter(file, (fm) => {
    const on = keys.some((k) => fm[k] === true || fm[k] === "true");
    for (const k of keys) delete fm[k];
    if (!on) fm[keys[0]] = true;
    new import_obsidian5.Notice(on ? t("caseOff") : t("caseOn"));
  });
}

// src/ui/settings-tab.js
var import_obsidian6 = require("obsidian");
var BacklinkSettingTab = class extends import_obsidian6.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const el = this.containerEl;
    const S = this.plugin.settings;
    el.empty();
    const zh = getLang() === "zh";
    for (const [key, type, enName, enDesc, zhName, zhDesc] of SETTING_ROWS) {
      const name = zh ? zhName : enName;
      const desc = zh ? zhDesc : enDesc;
      if (type === "heading") {
        new import_obsidian6.Setting(el).setName(name).setHeading();
        continue;
      }
      const row = new import_obsidian6.Setting(el).setName(name);
      if (desc) row.setDesc(desc);
      const save = (v) => {
        S[key] = v;
        this.plugin.saveSettings();
      };
      if (type === "toggle") {
        row.addToggle((c) => c.setValue(!!S[key]).onChange(save));
      } else if (type === "number") {
        row.addText((c) => {
          c.inputEl.type = "number";
          c.inputEl.min = "0";
          c.setValue(String(S[key])).onChange((v) => {
            const n = parseInt(v, 10);
            save(isNaN(n) || n < 0 ? DEFAULTS[key] : n);
          });
        });
      } else if (type === "textarea") {
        row.addTextArea((c) => c.setValue(String(S[key] || "")).onChange(save));
      } else {
        row.addText((c) => c.setPlaceholder(String(DEFAULTS[key] || "")).setValue(String(S[key] || "")).onChange(save));
      }
    }
  }
};

// src/ui/match-renderer.js
var import_obsidian9 = require("obsidian");

// src/core/block-range.js
function offsetToLine(content, off) {
  if (off == null || typeof content !== "string") return -1;
  return splitLines(content.substring(0, off)).length - 1;
}
function listContext(content, cache, startOffset) {
  const items = cache && cache.listItems;
  if (!items || !items.length) return null;
  const lineStart = (it) => it.position.start.offset - it.position.start.col;
  let item = null;
  for (const it of items) {
    if (lineStart(it) > startOffset) break;
    if (startOffset <= it.position.end.offset) item = it;
  }
  if (!item) return null;
  const byLine = /* @__PURE__ */ new Map();
  for (const it of items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const chain = [];
  const seen = /* @__PURE__ */ new Set([item.position.start.line]);
  const from = byLine.get(item.position.start.line) || item;
  for (let p = from.parent; p >= 0 && byLine.has(p) && !seen.has(p) && chain.length < 100; p = byLine.get(p).parent) {
    seen.add(p);
    chain.push(byLine.get(p));
  }
  chain.reverse();
  return { item, items, chain, lineStart };
}
function subtreeEnd(items, root) {
  const rootLine = root.position.start.line;
  const byLine = /* @__PURE__ */ new Map();
  for (const it of items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const under = (it) => {
    const seen = /* @__PURE__ */ new Set();
    for (let p = it.parent; p >= 0 && !seen.has(p); p = byLine.has(p) ? byLine.get(p).parent : -1) {
      if (p === rootLine) return true;
      seen.add(p);
    }
    return false;
  };
  let end = root.position.end.offset;
  for (let i = items.indexOf(root) + 1; i < items.length; i++) {
    const it = items[i];
    const sameLine = byLine.get(it.position.start.line) !== it;
    if (!sameLine && it.position.start.line !== rootLine && !under(it)) break;
    end = Math.max(end, it.position.end.offset);
  }
  return end;
}
function displayRange(content, cache, startOffset, endOffset, ctx, { headingSection = true } = {}) {
  const start = startOffset;
  let end = endOffset, heading = null;
  if (ctx) {
    if (startOffset === ctx.lineStart(ctx.item)) end = Math.max(endOffset, ctx.item.position.end.offset);
  } else if (headingSection) {
    const hs = cache && cache.headings || [];
    const i = hs.findIndex((h) => h.position.start.offset === startOffset);
    if (i >= 0) {
      heading = hs[i];
      const next = hs.slice(i + 1).find((h) => h.level <= heading.level);
      end = Math.max(endOffset, next ? next.position.start.offset : content.length);
    }
  }
  while (end > start && /\s/.test(content[end - 1])) end--;
  return { start, end, heading };
}
function expandedView(content, cache, startOffset, rootLine, ctx) {
  if (rootLine == null) return null;
  const trim = (start, end) => {
    while (end > start && /\s/.test(content[end - 1])) end--;
    return end;
  };
  const i = ctx ? ctx.chain.findIndex((it) => it.position.start.line === rootLine) : -1;
  if (i >= 0) {
    const root = ctx.chain[i];
    const start = ctx.lineStart(root);
    return {
      ctx: { item: root, items: ctx.items, chain: ctx.chain.slice(0, i), lineStart: ctx.lineStart },
      range: { start, end: trim(start, subtreeEnd(ctx.items, root)), heading: null }
    };
  }
  const hs = cache && cache.headings || [];
  const h = hs.find((x) => x.position.start.line === rootLine);
  if (h && h.position.start.offset <= startOffset) {
    const next = hs.slice(hs.indexOf(h) + 1).find((x) => x.level <= h.level);
    const start = h.position.start.offset;
    return { ctx: null, range: { start, end: trim(start, next ? next.position.start.offset : content.length), heading: h } };
  }
  return null;
}
function breadcrumbs(content, cache, ctx, range, { crumbHeadings = true } = {}) {
  const crumbs = [];
  const blockStart = ctx ? ctx.lineStart(ctx.chain[0] || ctx.item) : range.start;
  if (crumbHeadings) {
    const stack = [];
    for (const h of cache && cache.headings || []) {
      if (h.position.start.offset >= blockStart) break;
      while (stack.length && stack[stack.length - 1].level >= h.level) stack.pop();
      stack.push(h);
    }
    if (range.heading) while (stack.length && stack[stack.length - 1].level >= range.heading.level) stack.pop();
    for (const h of stack) crumbs.push({ line: h.position.start.line, text: h.heading });
  }
  if (ctx) {
    for (const it of ctx.chain) {
      const first = splitLines(content.substring(ctx.lineStart(it), it.position.end.offset))[0];
      crumbs.push({ line: it.position.start.line, text: first.replace(/^\s*([-*+]|\d+[.)])\s+(\[.\]\s+)?/, "") });
    }
  }
  return crumbs;
}
function editRange(content, matchStart, matchEnd, ctx, { rootLine = null, range = null } = {}) {
  let start, end;
  if (rootLine != null && range) {
    start = range.start;
    end = range.end;
  } else if (ctx) {
    start = ctx.lineStart(ctx.item);
    end = Math.max(matchEnd, ctx.item.position.end.offset);
    if (matchStart !== start) end = ctx.item.position.end.offset;
  } else if (range) {
    start = range.start;
    end = range.end;
  } else {
    start = matchStart;
    end = matchEnd;
  }
  while (start > 0 && content.charCodeAt(start - 1) !== 10) start--;
  while (end < content.length && content.charCodeAt(end) !== 10) end++;
  while (end > start && /\s/.test(content[end - 1])) end--;
  const indent = content.substring(start, end).match(/^[ \t]*/)[0];
  return { start, end, indent, text: content.substring(start, end) };
}
function reindent(text, oldIndent, depth) {
  const pad = "	".repeat(depth);
  return splitLines(text).map((l) => pad + (l.startsWith(oldIndent) ? l.slice(oldIndent.length) : l.replace(/^[ \t]+/, ""))).join("\n");
}
function blockKey(start, ctx) {
  return ctx ? "li:" + ctx.item.position.start.line : "p:" + start;
}
function isDuplicateMatch(start, key, prev, separateMatches) {
  if (!prev) return false;
  if (separateMatches) return prev.__bdBlockKey === key;
  return start >= prev.__bdRange.start && start < prev.__bdRange.end;
}
function matchForms(content, matches, names) {
  const out = /* @__PURE__ */ new Set();
  const low = (names || []).map((n) => [n, n.toLowerCase()]);
  for (const p of matches || []) {
    const raw = (content || "").substring(p[0], p[1]);
    let shown = raw, isLink = false, mm;
    if (mm = raw.match(/^!?\[\[([^\]|]*)(?:\|([^\]]*))?\]\]$/)) {
      isLink = true;
      shown = mm[2] && mm[2].trim() || mm[1].split(/[#^]/)[0].split("/").pop().trim();
    } else if (mm = raw.match(/^!?\[([^\]]*)\]\([^)]*\)$/)) {
      isLink = true;
      shown = mm[1].trim();
    }
    const l = shown.toLowerCase();
    let hit = low.find((x) => x[1] === l);
    if (!hit) hit = isLink ? low[0] : low.find((x) => l.includes(x[1]));
    if (hit) out.add(hit[0]);
  }
  return out;
}
function isCaseMiss(content, matches, caseNames2, separateMatches) {
  if (!separateMatches || typeof content !== "string") return false;
  if (!caseNames2 || !matches || !matches.length) return false;
  return matches.every((p) => !caseNames2.has(content.substring(p[0], p[1])));
}
function snippetText(content, range) {
  const raw = (content || "").substring(range.start, range.end);
  let line = splitLines(raw).map((s) => s.trim()).find(Boolean) || "";
  line = line.replace(/^(#+\s+|>\s*)/, "").replace(/^([-*+]|\d+[.)])\s+(\[.\]\s+)?/, "").replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_s, a, b) => b || a.split("#")[0]).replace(/\[([^\]]*)\]\([^)]*\)/g, (_s, a) => a).replace(/[*_=~`#]+/g, "").replace(/\s\^[\w-]+\s*$/, "").trim();
  return line.slice(0, 100);
}
function plainBreadcrumbText(text) {
  return String(text || "").replace(/\s\^[\w-]+\s*$/, "").replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/(\*\*|__|==|~~)/g, "").trim();
}
function escapeHtml(text) {
  return String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function extractBacklinkBlocks(content, cache, hitOffsets, { crumbHeadings = true } = {}) {
  const items = cache && cache.listItems || [];
  const lineStart = (it) => it.position.start.offset - it.position.start.col;
  const byLine = /* @__PURE__ */ new Map();
  for (const it of items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const firstLine = (it) => splitLines(content.substring(it.position.start.offset, it.position.end.offset))[0].replace(/^\s*([-*+]|\d+[.)])\s+(\[.\]\s+)?/, "");
  const sec0 = (at) => {
    if (!crumbHeadings) return null;
    const stack = [];
    for (const h of cache && cache.headings || []) {
      if (h.position.start.offset >= at) break;
      while (stack.length && stack[stack.length - 1].level >= h.level) stack.pop();
      stack.push(h);
    }
    return stack.length ? stack.map((h) => h.heading) : null;
  };
  const blocks = [];
  for (const off of hitOffsets) {
    let item = null;
    for (const it of items) {
      if (lineStart(it) > off) break;
      if (off <= it.position.end.offset) item = it;
    }
    let b;
    if (item) {
      item = byLine.get(item.position.start.line) || item;
      const inTree = /* @__PURE__ */ new Set([item.position.start.line]);
      let end = item.position.end.offset;
      for (const it of items) {
        if (it.position.start.line <= item.position.start.line) continue;
        if (!inTree.has(it.parent)) break;
        inTree.add(it.position.start.line);
        end = Math.max(end, it.position.end.offset);
      }
      const crumbs = [], seen = /* @__PURE__ */ new Set([item.position.start.line]);
      for (let p = item.parent; p >= 0 && byLine.has(p) && !seen.has(p); p = byLine.get(p).parent) {
        seen.add(p);
        crumbs.unshift(firstLine(byLine.get(p)));
      }
      const start = lineStart(item);
      b = { start, end, indent: content.substring(start, item.position.start.offset), crumbs };
    } else {
      const secs = cache && cache.sections || [];
      const sec = secs.find((x) => x.position.start.offset <= off && off <= x.position.end.offset);
      if (!sec) continue;
      let end = sec.position.end.offset;
      if (sec.type === "heading") {
        const hs2 = cache && cache.headings || [];
        const h = hs2.find((x) => x.position.start.offset === sec.position.start.offset);
        const next = h && hs2.find((x) => x.position.start.offset > h.position.start.offset && x.level <= h.level);
        end = next ? next.position.start.offset : content.length;
      }
      b = { start: sec.position.start.offset, end, indent: "", crumbs: [] };
    }
    const hs = sec0(b.start);
    if (hs) b.crumbs.unshift(...hs);
    const last = blocks[blocks.length - 1];
    if (last && b.start >= last.start && b.end <= last.end) continue;
    blocks.push(b);
  }
  return blocks;
}

// src/ui/markdown-block.js
var import_obsidian7 = require("obsidian");
function buildFoldedList(plugin, m, ctx, range) {
  const S = plugin.settings;
  const c = m.content;
  const all = splitLines(c);
  const root = ctx.item;
  const rootLine = root.position.start.line;
  const lastLine = offsetToLine(c, range.end);
  const byLine = /* @__PURE__ */ new Map();
  for (const it of ctx.items) if (!byLine.has(it.position.start.line)) byLine.set(it.position.start.line, it);
  const nodes = [...byLine.values()].filter((it) => it.position.start.line >= rootLine && it.position.start.line <= lastLine).sort((a, b) => a.position.start.line - b.position.start.line);
  const kidsOf = /* @__PURE__ */ new Map();
  for (const it of nodes) {
    if (it === byLine.get(rootLine) || it.parent < 0) continue;
    if (!kidsOf.has(it.parent)) kidsOf.set(it.parent, []);
    kidsOf.get(it.parent).push(it);
  }
  const lineOf = (it) => it.position.start.line;
  const need = /* @__PURE__ */ new Set(), open = /* @__PURE__ */ new Set();
  const ownerOf = (l) => {
    let o = null;
    for (const it of nodes) {
      if (lineOf(it) > l) break;
      o = it;
    }
    return o;
  };
  const reveal = (l, self) => {
    const o = ownerOf(l);
    if (!o || lineOf(o) === rootLine) return;
    if (self) open.add(lineOf(o));
    for (let it = o, n = 0; it && lineOf(it) !== rootLine && n < 100; it = byLine.get(it.parent), n++) {
      need.add(lineOf(it));
      if (it !== o) open.add(lineOf(it));
    }
  };
  const comp = getMatchComponent(m);
  const target = comp && comp.__bdTarget;
  const src = m.parentDom && m.parentDom.file ? m.parentDom.file.path : "";
  if (target && m.cache) {
    for (const l of (m.cache.links || []).concat(m.cache.embeds || [])) {
      const p = l.position;
      if (!p || p.start.offset < range.start || p.start.offset >= range.end) continue;
      const lp = (l.link || "").split("#")[0].split("|")[0].trim();
      const dest = lp && plugin.app.metadataCache.getFirstLinkpathDest(lp, src);
      if (dest && dest.path === target.path) reveal(p.start.line, false);
    }
  }
  if (m.__bdRoot != null && m.__bdHitLine != null) reveal(m.__bdHitLine, true);
  const fold = m.__bdFold = m.__bdFold || /* @__PURE__ */ new Map();
  const more = m.__bdMore = m.__bdMore || /* @__PURE__ */ new Set();
  const text = [], map = [], marks = [];
  const mark = (cls, label, extra) => `<span class="bd-ctl ${cls}"${extra || ""}>${label}</span>`;
  const walk = (it, depth) => {
    if (depth > 100) return;
    const L = lineOf(it);
    const kids = kidsOf.get(L) || [];
    const isOpen = L === rootLine || (fold.has(L) ? fold.get(L) : open.has(L));
    const nextNode = nodes.find((x) => lineOf(x) > L);
    const next = kids.length ? lineOf(kids[0]) : nextNode ? lineOf(nextNode) : lastLine + 1;
    let last = Math.min(next - 1, lastLine);
    while (last > L && !all[last].trim()) last--;
    const own = [];
    for (let l = L; l <= last; l++) own.push(l);
    if (kids.length && L !== rootLine) {
      const at = own.slice(1).some((l) => /^\s*(```|~~~|\$\$|\|)/.test(all[l])) ? L : last;
      marks.push({ kind: "fold", line: L, open: isOpen });
      const tag = isOpen ? mark("bd-fold-mark is-open", t("collapse"), ` aria-label="${t("collapseChildren")}"`) : mark("bd-fold-mark", "…", ` aria-label="${t("expandChildren", kids.length)}"`);
      for (const l of own) {
        text.push(l === at ? all[l].replace(/(\s+\^[\w-]+)?\s*$/, (tail) => " " + tag + tail) : all[l]);
        map.push(l);
      }
    } else {
      for (const l of own) {
        text.push(all[l]);
        map.push(l);
      }
    }
    if (!kids.length || !isOpen) return;
    let n = kids.length;
    if (!more.has(L) && n > S.childLimit) {
      let lastNeed = -1;
      kids.forEach((k, i) => {
        if (need.has(lineOf(k))) lastNeed = i;
      });
      n = Math.max(S.childLimit, lastNeed + 1);
    }
    for (const k of kids.slice(0, n)) walk(k, depth + 1);
    if (n < kids.length) {
      const pre = all[lineOf(kids[n])].match(/^(\s*)([-*+]|\d+[.)])\s/);
      marks.push({ kind: "more", line: L });
      text.push((pre ? pre[1] + pre[2] : "-") + " " + mark("bd-more-mark", t("moreItems", kids.length - n)));
      map.push(-1);
    }
  };
  walk(byLine.get(rootLine) || root, 0);
  return { text: text.join("\n"), map, marks };
}
function bindFoldMarks(m, box, marks) {
  const els = box.querySelectorAll(".bd-fold-mark, .bd-more-mark");
  els.forEach((el, i) => {
    const mk = marks[i];
    if (!mk) return;
    const li = el.closest("li");
    if (mk.kind === "more") {
      if (li) li.addClass("bd-more-li");
    } else if (li) {
      li.toggleClass("bd-folded", !mk.open);
    }
    el.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (mk.kind === "more") m.__bdMore.add(mk.line);
      else m.__bdFold.set(mk.line, !mk.open);
      m.render();
    });
  });
}
function highlightText(root, texts) {
  const lower = texts.map((x) => x.toLowerCase());
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const node of nodes) {
    let text = node.nodeValue, cur = node;
    for (; ; ) {
      const low = text.toLowerCase();
      let best = -1, len = 0;
      lower.forEach((needle) => {
        const i = low.indexOf(needle);
        if (i >= 0 && (best < 0 || i < best)) {
          best = i;
          len = needle.length;
        }
      });
      if (best < 0) break;
      const hit = cur.splitText(best);
      const rest = hit.splitText(len);
      const span = createSpan({ cls: "search-result-file-matched-text", text: hit.nodeValue });
      hit.replaceWith(span);
      cur = rest;
      text = rest.nodeValue;
    }
  }
}
function wireRenderedBlock(plugin, m, box, sourcePath) {
  const hoverParent = m.__bdHover = m.__bdHover || { hoverPopover: null };
  box.querySelectorAll("a").forEach((a) => {
    if (a.hasClass("internal-link")) {
      const target = a.getAttribute("data-href") || a.getAttribute("href") || "";
      a.removeAttribute("href");
      a.removeAttribute("target");
      a.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (plugin.settings.shiftStack && e.shiftKey) plugin.openStackedLink(target, sourcePath);
        else plugin.app.workspace.openLinkText(target, sourcePath, import_obsidian7.Keymap.isModEvent(e));
      });
      a.addEventListener("mouseover", (e) => {
        plugin.app.workspace.trigger("hover-link", { event: e, source: "search", hoverParent, targetEl: a, linktext: target, sourcePath });
      });
    } else if (a.hasClass("tag")) {
      const tag = a.getAttribute("href") || a.textContent || "";
      a.removeAttribute("href");
      a.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGlobalSearch(plugin.app, "tag:" + tag);
      });
    } else {
      a.addEventListener("click", (e) => e.stopPropagation());
    }
  });
  box.querySelectorAll("input.task-list-item-checkbox").forEach((cb) => {
    const holder = cb.closest("[data-line]");
    const rel = parseInt(cb.getAttribute("data-line") || holder && holder.getAttribute("data-line"), 10);
    const src = m.__bdLineMap ? m.__bdLineMap[rel] ?? -1 : m.__bdLine0 < 0 ? -1 : m.__bdLine0 + rel;
    if (src < 0 || isNaN(rel)) {
      cb.disabled = true;
      return;
    }
    cb.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      toggleTaskLine(plugin.app, m.parentDom.file, src);
    });
  });
  box.querySelectorAll("input:not(.task-list-item-checkbox)").forEach((i) => {
    i.disabled = true;
  });
  const mc = plugin.app.metadataCache;
  const hitFiles = /* @__PURE__ */ new Set();
  const hitTexts = [];
  for (const [s, e] of m.matches || []) {
    const raw = m.content.substring(s, e);
    const lk = raw.match(/^\[\[([^\]|#^]*)/) || raw.match(/^\[[^\]]*\]\(([^)#\s]*)/);
    if (lk) {
      const f = mc.getFirstLinkpathDest(decodeURIComponent(lk[1]).trim(), sourcePath);
      if (f) hitFiles.add(f.path);
    } else if (raw.trim()) {
      hitTexts.push(raw);
    }
  }
  if (hitFiles.size) {
    box.querySelectorAll("a.internal-link").forEach((a) => {
      const href = (a.getAttribute("data-href") || "").split(/[#|]/)[0];
      const f = mc.getFirstLinkpathDest(href, sourcePath);
      if (f && hitFiles.has(f.path)) a.addClass("search-result-file-matched-text");
    });
  }
  if (hitTexts.length) highlightText(box, hitTexts);
}

// src/ui/inline-editor.js
var import_obsidian8 = require("obsidian");

// src/core/pairs.js
var PAIRS = {
  "(": ")",
  "[": "]",
  "{": "}",
  "<": ">",
  '"': '"',
  "'": "'",
  "`": "`",
  "（": "）",
  "【": "】",
  "「": "」",
  "『": "』",
  "《": "》",
  "〈": "〉",
  "“": "”",
  "‘": "’"
};
var CLOSE_TO_OPEN = {};
for (const o in PAIRS) if (o !== PAIRS[o]) CLOSE_TO_OPEN[PAIRS[o]] = o;
function computePairWrap(prevSnap, nextValue) {
  if (!prevSnap || prevSnap.s === prevSnap.e) return null;
  const v = String(nextValue ?? "");
  if (v.length !== prevSnap.value.length - (prevSnap.e - prevSnap.s) + 1) return null;
  if (v.slice(0, prevSnap.s) !== prevSnap.value.slice(0, prevSnap.s)) return null;
  if (v.slice(prevSnap.s + 1) !== prevSnap.value.slice(prevSnap.e)) return null;
  const ch = v.charAt(prevSnap.s);
  const open = PAIRS[ch] ? ch : CLOSE_TO_OPEN[ch];
  if (!open) return null;
  const text = prevSnap.value.slice(prevSnap.s, prevSnap.e);
  const before = prevSnap.value.charAt(prevSnap.s - 1);
  const after = prevSnap.value.charAt(prevSnap.e);
  let from = prevSnap.s;
  let to = prevSnap.s + 1;
  let insert;
  let selStart;
  if ((open === "[" || open === "【") && prevSnap.s > 0 && (before === "[" && after === "]" || before === "【" && after === "】")) {
    from = prevSnap.s - 1;
    to = prevSnap.s + 2;
    insert = "[[" + text + "]]";
    selStart = prevSnap.s + 1;
  } else {
    insert = open + text + PAIRS[open];
    selStart = prevSnap.s + open.length;
  }
  return { from, to, insert, selStart, selEnd: selStart + text.length, backward: !!prevSnap.back };
}

// src/ui/pair-wrap.js
function watchPairWrap(ta) {
  const doc = ta.ownerDocument || document;
  let snap = null, composing = false;
  const takeSnap = () => {
    snap = { value: ta.value, s: ta.selectionStart, e: ta.selectionEnd, back: ta.selectionDirection === "backward" };
  };
  const snapNow = (e) => {
    if (!composing && !(e && e.isComposing)) takeSnap();
  };
  const wrapIfReplaced = (o) => {
    takeSnap();
    if (!ta.isConnected) return;
    const res = computePairWrap(o, ta.value);
    if (!res) return;
    ta.setSelectionRange(res.from, res.to);
    doc.execCommand("insertText", false, res.insert);
    ta.setSelectionRange(res.selStart, res.selEnd, res.backward ? "backward" : "forward");
    takeSnap();
  };
  const onSel = () => {
    if (!ta.isConnected) doc.removeEventListener("selectionchange", onSel);
    else if (doc.activeElement === ta) snapNow();
  };
  doc.addEventListener("selectionchange", onSel);
  ta.addEventListener("keydown", snapNow);
  ta.addEventListener("beforeinput", snapNow);
  ta.addEventListener("compositionstart", () => {
    takeSnap();
    composing = true;
  });
  ta.addEventListener("input", (e) => {
    if (composing || e.isComposing) return;
    const o = snap;
    setTimeout(() => wrapIfReplaced(o), 0);
  });
  ta.addEventListener("compositionend", () => {
    composing = false;
    const o = snap;
    setTimeout(() => wrapIfReplaced(o), 0);
  });
  takeSnap();
}

// src/ui/inline-editor.js
function hitLine(m) {
  const l = offsetToLine(m.content, m.start);
  return l >= 0 ? l : offsetToLine(m.content, (m.__bdRange || {}).start);
}
function addEditButton(plugin, m, ctx) {
  const file = m.parentDom && m.parentDom.file;
  if (!file || file.extension !== "md") return;
  m.__bdCtx = ctx;
  const btn = createDiv({ cls: "bd-jump-btn clickable-icon", attr: { "aria-label": t("jumpTip") } });
  (0, import_obsidian8.setIcon)(btn, "lucide-arrow-up-right");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    openAt(plugin.app, file, hitLine(m), import_obsidian8.Keymap.isModEvent(e));
  });
  m.el.appendChild(btn);
  m.el.addClass("bd-click-edit");
  m.el.__bdMatch = m;
}
function onMatchClick(plugin, e) {
  const S = plugin.settings;
  const target = e.target;
  const el = target && target.closest && target.closest(".bd-click-edit");
  const m = el && el.__bdMatch;
  const file = m && m.parentDom && m.parentDom.file;
  if (!file || m.el !== el) return;
  if (S.shiftStack && e.button === 0 && e.shiftKey && !e.metaKey && !e.ctrlKey) {
    if (target.closest(".bd-jump-btn, .bd-expand, .bd-ctl, .search-result-hover-button, .search-result-file-match-replace-button, .bd-crumbs a, .bd-crumb, .bd-md a, .bd-md input, .bd-refcount")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    plugin.openStackedFile(file, offsetToLine(m.content, (m.__bdRange || {}).start));
    return;
  }
  if (m.el.hasClass("bd-editing")) return;
  if (e.button === 0 && (e.metaKey || e.ctrlKey)) {
    if (target.closest(".bd-jump-btn, .bd-expand, .bd-ctl, .search-result-hover-button, .search-result-file-match-replace-button, .bd-crumbs, .bd-md a, .bd-md input, .bd-refcount")) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    openAt(plugin.app, file, hitLine(m), import_obsidian8.Keymap.isModEvent(e));
    return;
  }
  if (!S.inlineEdit || e.button !== 0) return;
  if (target.closest(".bd-jump-btn, .bd-expand, .bd-ctl, .search-result-hover-button, .search-result-file-match-replace-button, .bd-crumbs, .bd-md a, .bd-md input")) return;
  e.preventDefault();
  const sel = (e.view || window).getSelection();
  if (sel && !sel.isCollapsed && m.el.contains(sel.anchorNode)) return;
  startEdit(plugin, m, m.__bdCtx);
}
function startEdit(plugin, m, ctx) {
  const file = m.parentDom.file;
  const range = editRange(m.content, m.start, m.end, ctx, { rootLine: m.__bdRoot, range: m.__bdRange });
  const ind = range.indent;
  const shown = splitLines(range.text).map((l) => l.startsWith(ind) ? l.slice(ind.length) : l).join("\n");
  const keep = /* @__PURE__ */ new Set([m.showMoreBeforeEl, m.showMoreAfterEl]);
  for (const n of Array.from(m.el.childNodes)) if (!keep.has(n)) n.remove();
  m.__bdToken = (m.__bdToken || 0) + 1;
  m.el.addClass("bd-editing");
  const wrap = m.el.createDiv({ cls: "bd-edit" });
  const ta = wrap.createEl("textarea", { cls: "bd-edit-input" });
  ta.value = shown;
  ta.spellcheck = false;
  if (plugin.settings.pairWrap) watchPairWrap(ta);
  const bar = wrap.createDiv({ cls: "bd-edit-bar" });
  bar.createSpan({ cls: "bd-edit-hint", text: t("editHint") });
  const cancelBtn = bar.createEl("button", { text: t("cancel") });
  const saveBtn = bar.createEl("button", { cls: "mod-cta", text: t("save") });
  const grow = () => {
    ta.style.height = "auto";
    ta.style.height = ta.scrollHeight + 2 + "px";
    invalidateMatchLayout(m);
  };
  for (const type of ["click", "mousedown", "mouseup", "dblclick", "contextmenu", "keydown", "keyup", "keypress"]) {
    wrap.addEventListener(type, (e) => {
      e.stopPropagation();
      if (type === "click" && e.target !== ta) e.preventDefault();
    });
  }
  const doc = m.el.ownerDocument || document;
  let done = false;
  let saving = false;
  const finish = () => {
    if (done) return;
    done = true;
    doc.removeEventListener("mousedown", onOutside, true);
    m.el.removeClass("bd-editing");
    m.render();
  };
  const onOutside = (e) => {
    if (!m.el.isConnected) {
      doc.removeEventListener("mousedown", onOutside, true);
      return;
    }
    if (saving || m.el.contains(e.target)) return;
    if (ta.value === shown) finish();
    else save();
  };
  setTimeout(() => {
    if (!done) doc.addEventListener("mousedown", onOutside, true);
  }, 0);
  const save = async () => {
    saveBtn.disabled = cancelBtn.disabled = true;
    saving = true;
    const next = splitLines(ta.value.replace(/\s+$/, "")).map((l) => l.length ? ind + l : l).join("\n");
    try {
      const changed = await saveBlockEdit(plugin.app, file, range, next);
      if (changed) {
        m.content = m.content.substring(0, range.start) + next + m.content.substring(range.end);
        const delta = next.length - range.text.length;
        if (m.end >= range.end) m.end += delta;
        else m.end = Math.min(m.end, range.start + next.length);
        m.matches = (m.matches || []).filter(([a, b]) => b <= range.start || a >= range.end).map(([a, b]) => a >= range.end ? [a + delta, b + delta] : [a, b]);
        const cache = plugin.app.metadataCache.getFileCache(file);
        if (cache) m.cache = cache;
        new import_obsidian8.Notice(t("savedTo", file.basename));
      }
      finish();
    } catch (e) {
      console.error("[roam-backlinks] save", e);
      new import_obsidian8.Notice(t("notSaved", e.message), 6e3);
      saveBtn.disabled = cancelBtn.disabled = false;
      saving = false;
    }
  };
  saveBtn.addEventListener("click", (e) => {
    e.preventDefault();
    save();
  });
  cancelBtn.addEventListener("click", (e) => {
    e.preventDefault();
    finish();
  });
  const toggleWrap = (mark) => {
    const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd, ml = mark.length, sel = v.substring(a, b);
    if (sel.length >= ml * 2 && sel.startsWith(mark) && sel.endsWith(mark)) {
      const inner = sel.slice(ml, -ml);
      ta.value = v.substring(0, a) + inner + v.substring(b);
      ta.selectionStart = a;
      ta.selectionEnd = a + inner.length;
    } else if (v.substring(a - ml, a) === mark && v.substring(b, b + ml) === mark) {
      ta.value = v.substring(0, a - ml) + sel + v.substring(b + ml);
      ta.selectionStart = a - ml;
      ta.selectionEnd = b - ml + sel.length;
    } else {
      ta.value = v.substring(0, a) + mark + sel + mark + v.substring(b);
      ta.selectionStart = a + ml;
      ta.selectionEnd = a + ml + sel.length;
    }
    grow();
  };
  ta.addEventListener("keydown", (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key === "Enter") {
      e.preventDefault();
      save();
    } else if (mod && (e.key === "s" || e.key === "S")) {
      e.preventDefault();
      save();
    } else if (mod && !e.shiftKey && (e.key === "b" || e.key === "B")) {
      e.preventDefault();
      toggleWrap("**");
    } else if (mod && !e.shiftKey && (e.key === "i" || e.key === "I")) {
      e.preventDefault();
      toggleWrap("*");
    } else if (mod && e.shiftKey && (e.key === "h" || e.key === "H")) {
      e.preventDefault();
      toggleWrap("==");
    } else if (mod && (e.key === "e" || e.key === "E")) {
      e.preventDefault();
      toggleWrap("`");
    } else if (e.key === "Escape") {
      e.preventDefault();
      finish();
    } else if (e.key === "Tab") {
      e.preventDefault();
      const v = ta.value, a = ta.selectionStart, b = ta.selectionEnd;
      const ls = v.lastIndexOf("\n", a - 1) + 1;
      const block = v.substring(ls, b);
      const out = e.shiftKey ? block.replace(/^\t/gm, "") : block.replace(/^/gm, "	");
      ta.value = v.substring(0, ls) + out + v.substring(b);
      const d = out.length - block.length;
      ta.selectionStart = Math.max(ls, a + (e.shiftKey ? block.startsWith("	") ? -1 : 0 : 1));
      ta.selectionEnd = b + d;
      grow();
    }
  });
  ta.addEventListener("input", grow);
  if (typeof ResizeObserver === "function") {
    let lastW = 0;
    const ro = new ResizeObserver(() => {
      if (!ta.isConnected) {
        ro.disconnect();
        return;
      }
      if (ta.clientWidth !== lastW) {
        lastW = ta.clientWidth;
        grow();
      }
    });
    ro.observe(ta);
  }
  grow();
  ta.focus();
}

// src/ui/match-renderer.js
var MatchRenderer = class {
  constructor(plugin) {
    this.plugin = plugin;
    this.matchComps = /* @__PURE__ */ new Set();
  }
  dropMatchComp(m) {
    if (m.__bdComp) this.plugin.removeChild(m.__bdComp);
    m.__bdComp = null;
    this.matchComps.delete(m);
  }
  sweepStale(live) {
    for (const m of this.matchComps) {
      if (!live.has(m)) this.dropMatchComp(m);
    }
  }
  prevShown(m) {
    const sibs = getFileMatchesRaw(m.parentDom);
    let at = sibs.indexOf(m);
    if (at < 0) at = sibs.length;
    for (let i = at - 1; i >= 0; i--) {
      if (sibs[i].__bdRange && !sibs[i].__bdDup) return sibs[i];
    }
    return null;
  }
  expandTo(m, line) {
    m.__bdRoot = line;
    if (line != null) m.__bdExpanded = true;
    const sibs = getFileMatchesRaw(m.parentDom);
    const at = sibs.indexOf(m);
    m.render();
    if (at >= 0) for (const s of sibs.slice(at + 1)) s.render();
  }
  decorate(m) {
    const plugin = this.plugin;
    const S = plugin.settings;
    const content = m.content;
    if (typeof content !== "string") return;
    let ctx = listContext(content, m.cache, m.start);
    let range = displayRange(content, m.cache, m.start, m.end, ctx, { headingSection: S.headingSection });
    m.__bdBlockKey = blockKey(m.start, ctx);
    m.__bdHitLine = ctx ? ctx.item.position.start.line : null;
    const ex = expandedView(content, m.cache, m.start, m.__bdRoot, ctx);
    if (ex) {
      ({ ctx, range } = ex);
    } else if (m.__bdRoot != null) {
      m.__bdRoot = null;
    }
    m.__bdRange = range;
    const prev = this.prevShown(m);
    const dom = getMatchDom(m);
    const comp = getDomComponent(dom);
    const caseNames2 = comp ? comp.__bdCaseNames : null;
    const miss = isCaseMiss(content, m.matches, caseNames2, !!(m.parentDom && m.parentDom.separateMatches));
    m.__bdDup = miss || isDuplicateMatch(m.start, m.__bdBlockKey, prev, !!(m.parentDom && m.parentDom.separateMatches));
    m.el.toggleClass("bd-dup", m.__bdDup);
    if (m.__bdDup) {
      for (const n of Array.from(m.el.childNodes)) n.remove();
      if (miss && comp && comp.__bd) plugin.filter.refresh(comp);
      return;
    }
    const crumbs = S.showBreadcrumbs ? breadcrumbs(content, m.cache, ctx, range, { crumbHeadings: S.crumbHeadings }) : [];
    const key = crumbs.map((c) => c.line).join(",");
    const expanded = m.__bdRoot != null;
    const cont = !!(prev && crumbs.length && prev.__bdCrumbKey === key && !expanded);
    m.__bdCrumbKey = key;
    m.el.toggleClass("bd-cont", cont);
    if (prev && prev.el) prev.el.toggleClass("bd-before-cont", cont);
    const crumbEl = crumbs.length && !cont || expanded ? this.renderCrumbs(m, crumbs) : null;
    if (S.renderMarkdown) this.renderMarkdown(m, ctx, range, crumbEl);
    else if (crumbEl) m.el.insertBefore(crumbEl, m.el.firstChild);
    if (S.inlineEdit) addEditButton(plugin, m, ctx);
    if (S.blockRefcount) this.addRefBadges(m, range);
    this.shrinkTitleHitArea(m.parentDom);
    if (comp && comp.__bd) {
      m.el.toggleClass("bd-hidden", !plugin.filter.matchVisible(comp, m));
      plugin.filter.refresh(comp);
    }
    if (S.freezeAfterLink && comp && dom === comp.unlinkedDom && canFreezeComponent(comp, plugin.shapeOkBound)) {
      this.takeOverLinkButton(m, comp);
    }
  }
  renderCrumbs(m, crumbs) {
    const plugin = this.plugin;
    const el = createDiv({ cls: "bd-crumbs" });
    el.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
    });
    crumbs.forEach((c, i) => {
      if (i) el.createSpan({ cls: "bd-crumb-sep", text: "›" });
      const span = el.createSpan({ cls: "bd-crumb" });
      this.inlineText(span, c.text);
      span.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (plugin.settings.shiftStack && e.shiftKey) plugin.openStackedFile(m.parentDom.file, c.line);
        else if (e.metaKey || e.ctrlKey) openAt(plugin.app, m.parentDom.file, c.line, false);
        else this.expandTo(m, c.line);
      });
    });
    if (m.__bdRoot != null) {
      const back = el.createSpan({ cls: "bd-crumb-reset", text: t("collapse") });
      back.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        m.__bdExpanded = false;
        this.expandTo(m, null);
      });
    }
    return el;
  }
  inlineText(el, text) {
    const clean = text.replace(/\s\^[\w-]+\s*$/, "").replace(/(\*\*|__|==|~~)/g, "").trim();
    const re = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\[([^\]]*)\]\([^)]*\)|#[^\s#,.;:!?，。；：！？、]+/g;
    let last = 0, mt;
    while (mt = re.exec(clean)) {
      if (mt.index > last) el.appendText(clean.substring(last, mt.index));
      const shown = mt[2] || (mt[1] ? mt[1].split("#")[0] : null) || mt[3] || mt[0];
      el.createSpan({ cls: mt[0][0] === "#" ? "bd-crumb-tag" : "bd-crumb-link", text: shown });
      last = re.lastIndex;
    }
    if (last < clean.length) el.appendText(clean.substring(last));
  }
  // 文件标题行：只有标题文字（和折叠小三角）能点开文件，行里其他地方是空白，点了什么也不做
  shrinkTitleHitArea(fileDom) {
    const row = getFileTitleEl(fileDom);
    if (!row) return;
    row.__bdFileDom = fileDom;
    row.addClass("bd-title-row");
  }
  onTitleRowClick(e) {
    const target = e.target;
    const row = target && target.closest && target.closest(".bd-title-row");
    const fileDom = row && row.__bdFileDom;
    if (!fileDom) return;
    if (target.closest(".tree-item-inner, .collapse-icon")) {
      if (this.plugin.settings.shiftStack && e.shiftKey && target.closest(".tree-item-inner")) {
        e.preventDefault();
        e.stopImmediatePropagation();
        this.plugin.openStackedFile(fileDom.file, -1);
      }
      return;
    }
    e.preventDefault();
    e.stopImmediatePropagation();
  }
  renderMarkdown(m, ctx, range, crumbEl) {
    const plugin = this.plugin;
    const S = plugin.settings;
    const content = m.content;
    let lines, folded = 0, foldable = false, line0 = -1, tree = null;
    m.__bdLineMap = null;
    if (ctx && (m.__bdRoot != null || m.start === ctx.lineStart(ctx.item))) {
      const indent = content.substring(ctx.lineStart(ctx.item), ctx.item.position.start.offset);
      tree = S.foldChildren ? buildFoldedList(plugin, m, ctx, range) : null;
      lines = splitLines(reindent(tree ? tree.text : content.substring(range.start, range.end), indent, 0));
      line0 = ctx.item.position.start.line;
      if (tree) m.__bdLineMap = tree.map;
    } else if (ctx) {
      let line = content.substring(m.start, m.end).trim().replace(/\r?\n[ \t]*/g, " ");
      if (!/^([-*+]|\d+[.)])\s/.test(line)) line = "- " + line;
      lines = [line];
    } else {
      let s = range.start;
      while (s < range.end && /\s/.test(content[s])) s++;
      lines = splitLines(content.substring(s, range.end));
      if (s === 0 || content[s - 1] === "\n") line0 = splitLines(content.substring(0, s)).length - 1;
    }
    if (!tree && S.foldLines > 0 && lines.length > S.foldLines + 1) {
      foldable = true;
      if (!m.__bdExpanded) {
        folded = lines.length - S.foldLines;
        lines = lines.slice(0, S.foldLines);
      }
    }
    const md = lines.join("\n");
    m.__bdLine0 = line0;
    const keep = /* @__PURE__ */ new Set([m.showMoreBeforeEl, m.showMoreAfterEl]);
    for (const n of Array.from(m.el.childNodes)) {
      if (keep.has(n) || n.classList && n.classList.contains("search-result-file-match-replace-button")) continue;
      n.remove();
    }
    const box = createDiv({ cls: "bd-md markdown-rendered" });
    m.el.insertBefore(box, m.el.firstChild);
    if (crumbEl) m.el.insertBefore(crumbEl, box);
    if (foldable) {
      const tog = createDiv({ cls: "bd-expand", text: folded ? t("showMoreLines", folded) : t("collapse") });
      tog.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        m.__bdExpanded = !!folded;
        m.render();
      });
      box.after(tog);
    }
    this.dropMatchComp(m);
    const comp = m.__bdComp = plugin.addChild(new import_obsidian9.Component());
    this.matchComps.add(m);
    plugin.sweepSoon();
    const token = m.__bdToken = (m.__bdToken || 0) + 1;
    const sourcePath = m.parentDom && m.parentDom.file ? m.parentDom.file.path : "";
    import_obsidian9.MarkdownRenderer.render(plugin.app, md, box, sourcePath, comp).then(() => {
      if (m.__bdToken !== token) return;
      if (tree) bindFoldMarks(m, box, tree.marks);
      wireRenderedBlock(plugin, m, box, sourcePath);
      invalidateMatchLayout(m);
    }).catch((e) => console.error("[roam-backlinks] markdown", e));
  }
  takeOverLinkButton(m, comp) {
    const btn = m.el.querySelector(".search-result-file-match-replace-button");
    const file = m.parentDom && m.parentDom.file;
    const range = m.matches && m.matches[0];
    if (!btn || !file || !range || typeof m.content !== "string") return;
    const nb = btn.cloneNode(true);
    btn.replaceWith(nb);
    if (comp.__bdLinked && comp.__bdLinked.has(file.path + ":" + range[0])) this.markLinked(nb);
    nb.addEventListener("click", async (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (nb.hasClass("bd-linked")) return;
      const ok = await linkUnlinkedMention(this.plugin.app, comp, m, file, range, this.plugin.undoOnBound);
      if (ok) this.markLinked(nb);
    });
  }
  markLinked(btn) {
    btn.addClass("bd-linked");
    btn.setText(t("linked"));
    btn.setAttribute("aria-label", t("linkedTip"));
  }
  addRefBadges(m, range) {
    const plugin = this.plugin;
    if (!plugin.blockIndex.isBuilt()) return;
    const file = m.parentDom && m.parentDom.file;
    const blocks = m.cache && m.cache.blocks;
    if (!file || !blocks) return;
    const found = [];
    for (const id in blocks) {
      const b = blocks[id];
      if (!b.position) continue;
      const off = b.position.start.offset;
      if (off >= range.start && off < range.end) {
        const n = plugin.blockIndex.getCount(file.path, id);
        if (n > 0) found.push([id, n]);
      }
    }
    if (!found.length) return;
    const wrap = m.el.createDiv({ cls: "bd-refcounts" });
    for (const [id, n] of found) {
      const badge = wrap.createSpan({ cls: "bd-refcount", attr: { "aria-label": t("refTip", n) } });
      (0, import_obsidian9.setIcon)(badge, "lucide-corner-down-left");
      badge.createSpan({ cls: "bd-refcount-n", text: String(n) });
      badge.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openGlobalSearch(plugin.app, '"#^' + id + '"');
      });
    }
  }
};

// src/ui/sort-sections.js
function renderHeads(dom, fd, heads, why) {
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
        const set = st.yearOpen || (st.yearOpen = /* @__PURE__ */ new Set());
        if (set.has(h.year)) set.delete(h.year);
        else set.add(h.year);
        dom.onChange();
        invalidateAllLayout(dom);
      });
    }
  }
  itemEl.insertBefore(box, itemEl.firstChild);
}
function markSections(dom, { getDate, getWhy, recentMonths }) {
  const comp = getDomComponent(dom);
  const st = comp && comp.__bd;
  const yearOpen = st && (st.yearOpen || (st.yearOpen = /* @__PURE__ */ new Set())) || /* @__PURE__ */ new Set();
  const now = /* @__PURE__ */ new Date();
  const entries = getFileDoms(dom).map((fd) => {
    const date = getDate(fd.file);
    return { fd, date, why: date ? null : getWhy(fd.file) };
  });
  const plan = computeSectionPlan(entries, {
    recentMonths,
    nowYear: now.getFullYear(),
    nowMonth: now.getMonth(),
    yearOpen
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
function hookSort(plugin, dom) {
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
      target: getDomComponent(d)?.__bdTargetPath || "",
      relCache: /* @__PURE__ */ new Map()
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
        recentMonths: plugin.settings.recentMonths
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
    undoOn: plugin.undoOnBound
  });
}

// src/ui/filter-toolbar.js
var import_obsidian11 = require("obsidian");

// src/ui/filter-panels.js
var import_obsidian10 = require("obsidian");
function refreshNameChips(ctrl, component) {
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
        else {
          st.nameExc.add(n);
          st.nameInc.delete(n);
        }
      } else {
        if (st.nameInc.has(n)) st.nameInc.delete(n);
        else {
          st.nameInc.add(n);
          st.nameExc.delete(n);
        }
      }
      ctrl.refreshNow(component);
    });
  });
}
function refreshChips(ctrl, component, data) {
  const S = ctrl.plugin.settings;
  const chips = component.__bdChips;
  if (!chips) return;
  const st = component.__bd;
  const counts = data && data.counts || ctrl.collectCooccur(component).counts;
  for (const k of st.include) if (!counts.has(k)) counts.set(k, { label: keyLabel(k), count: 0 });
  for (const k of st.exclude) if (!counts.has(k)) counts.set(k, { label: keyLabel(k), count: 0 });
  const N = ctrl.plugin.app.vault.getMarkdownFiles().length;
  const score = (k, co) => cooccurStrength(co, ctrl.plugin.relationCache.keyDf(k), N);
  const entries = Array.from(counts.entries());
  if (S.rankByStrength) entries.sort((a, b) => score(b[0], b[1].count) - score(a[0], a[1].count) || b[1].count - a[1].count || a[1].label.localeCompare(b[1].label));
  else entries.sort((a, b) => b[1].count - a[1].count || a[1].label.localeCompare(b[1].label));
  const active = st.include.size + st.exclude.size;
  if (component.__bdToggle) {
    component.__bdToggle.setText(active ? `${t("cooccur")} · ${active}` : entries.length ? `${t("cooccur")} · ${entries.length}` : t("cooccur"));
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
function refreshWords(ctrl, component) {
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
  const own = /* @__PURE__ */ new Set();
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
    () => plugin.eachComponent((c) => {
      if (ctrl.wordStatsOn(c.__bdTargetPath)) ctrl.refreshNow(c);
    })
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
function renderWikiLinks(ctrl, component) {
  const plugin = ctrl.plugin;
  const box = component.__bdWiki;
  if (!box) return;
  box.empty();
  const files = [];
  eachFileDom(component.backlinkDom, (fd) => {
    if (ctrl.isWiki(fd)) files.push(fd.file);
  });
  box.toggle(files.length > 0);
  if (!files.length) return;
  const sep = sepFolder(plugin.settings);
  box.createSpan({ cls: "bd-wiki-label", text: plugin.settings.separateLabel || sep.replace(/\/$/, "") });
  for (const f of files) {
    const a = box.createEl("a", { cls: "bd-wiki-link", text: f.basename, attr: { "aria-label": t("openTip") } });
    a.addEventListener("click", (e) => {
      e.preventDefault();
      if (plugin.settings.shiftStack && e.shiftKey) plugin.openStackedFile(f, 0);
      else plugin.app.workspace.getLeaf(import_obsidian10.Keymap.isModEvent(e)).openFile(f);
    });
    a.addEventListener("mouseover", (e) => plugin.app.workspace.trigger("hover-link", {
      event: e,
      source: "search",
      hoverParent: box,
      targetEl: a,
      linktext: f.path,
      sourcePath: component.__bdTargetPath || ""
    }));
  }
}
function renderGroups(ctrl, component, data) {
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
  (0, import_obsidian10.setIcon)(tw, "right-triangle");
  head.createSpan({ cls: "bd-group-name", text: label });
  const cnt = head.createSpan({ cls: "bd-group-count", text: String(items.length) });
  const activeTop = topSet || /* @__PURE__ */ new Set();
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
    const s = st.groupCollapsed || (st.groupCollapsed = /* @__PURE__ */ new Set());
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
      else openAt(plugin.app, file, line, import_obsidian10.Keymap.isModEvent(e));
    });
  }
}

// src/ui/filter-toolbar.js
var FilterController = class {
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
    const sig = names.join("");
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
    const caseNames2 = vcomp ? vcomp.__bdCaseNames : null;
    const caseSig = caseNames2 ? [...caseNames2].join("") : "";
    if (fd.__bdVirt && fd.__bdVirt.content === content && fd.__bdVirt.caseSig === caseSig) return fd.__bdVirt.list;
    const list = [];
    const pos = (fd.result && fd.result.content || []).slice().sort((a, b) => a[0] - b[0]);
    const cache = file && this.plugin.app.metadataCache.getFileCache(file);
    if (typeof content === "string" && cache && pos.length) {
      let i = 0, prev = null;
      while (i < pos.length) {
        let [s, e] = fd.extraContext && typeof fd.getMatchExtraPositions === "function" ? fd.getMatchExtraPositions(content, pos[i], cache) : pos[i];
        let h = i + 1;
        if (!fd.separateMatches) {
          while (h < pos.length) {
            const q = pos[h];
            if (q[0] >= e) break;
            if (q[1] > e) {
              e = q[1];
              h++;
              break;
            }
            h++;
          }
        }
        const m = { parentDom: fd, content, cache, start: s, end: e, matches: pos.slice(i, h), __bdVirtual: true };
        const vctx = listContext(content, cache, s);
        m.__bdRange = displayRange(content, cache, s, e, vctx, { headingSection: this.plugin.settings.headingSection });
        m.__bdBlockKey = blockKey(s, vctx);
        const sep = !!fd.separateMatches;
        if (!isCaseMiss(content, m.matches, caseNames2, sep) && !isDuplicateMatch(s, m.__bdBlockKey, prev, sep)) {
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
    const out = /* @__PURE__ */ new Map();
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
        if (dest.path === targetPath || dest.extension && dest.extension !== "md") continue;
        out.set("f:" + dest.path, dest.basename);
      } else {
        out.set("l:" + lp, lp);
      }
    }
    for (const tag of m.cache.tags || []) {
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
    if (this.plugin.settings.nameFilter && (st.nameInc && st.nameInc.size || st.nameExc && st.nameExc.size)) {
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
    const active = !!(st.text || st.include.size || st.exclude.size || st.nameInc && st.nameInc.size || st.nameExc && st.nameExc.size || st.words && st.words.size);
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
      const data = S.showCooccur || S.groupBacklinks ? this.collectCooccur(component) : null;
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
    const counts = /* @__PURE__ */ new Map();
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
      if (component.__bd.nameInc) {
        component.__bd.nameInc.clear();
        component.__bd.nameExc.clear();
      }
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
    new import_obsidian11.Notice(on ? t("wordsOn") : t("wordsOff"));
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
    const on = !!(st.include.size || st.exclude.size || st.text || st.nameInc && st.nameInc.size || st.nameExc && st.nameExc.size || st.words && st.words.size);
    btn.toggleClass("is-idle", !on);
    btn.disabled = !on;
  }
  onChipClick(component, key, shift) {
    const st = component.__bd;
    if (shift) {
      if (st.exclude.has(key)) st.exclude.delete(key);
      else {
        st.exclude.add(key);
        st.include.delete(key);
      }
    } else {
      if (st.include.has(key)) st.include.delete(key);
      else {
        st.include.add(key);
        st.exclude.delete(key);
      }
    }
    this.refreshNow(component);
  }
};

// src/ui/pdf-export.js
var import_obsidian12 = require("obsidian");
var cachedPdfFonts = null;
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
  new import_obsidian12.Setting(el).setName(t("pdfLayout")).setHeading();
  const rows = [];
  new import_obsidian12.Setting(el).setName(t("pdfPretty")).setDesc(t("pdfPrettyDesc")).addToggle((tg) => tg.setValue(st.pdfPretty).onChange((v) => {
    st.pdfPretty = v;
    save();
    rows.forEach((r) => r.settingEl.toggle(v));
  }));
  const fonts = availablePdfFonts();
  const fontDropdown = (key) => (d) => {
    d.addOption("", t("followObsidian"));
    for (const [en, zh, stack] of fonts) d.addOption(stack, getLang() === "zh" ? zh : en);
    if (st[key] && !fonts.some((f) => f[2] === st[key])) st[key] = "";
    d.setValue(st[key]).onChange((v) => {
      st[key] = v;
      save();
    });
  };
  rows.push(new import_obsidian12.Setting(el).setName(t("bodyFont")).addDropdown(fontDropdown("pdfFont")));
  rows.push(new import_obsidian12.Setting(el).setName(t("headFont")).setDesc(t("headFontDesc")).addDropdown(fontDropdown("pdfHeadFont")));
  rows.push(new import_obsidian12.Setting(el).setName(t("fontSize")).addDropdown((d) => {
    for (const k in PDF_SIZES) d.addOption(k, `${t("sizes")[k]} (${PDF_SIZES[k]})`);
    d.setValue(st.pdfSize).onChange((v) => {
      st.pdfSize = v;
      save();
    });
  }));
  rows.push(new import_obsidian12.Setting(el).setName(t("accent")).setDesc(t("accentDesc")).addColorPicker((c) => c.setValue(st.pdfAccent).onChange((v) => {
    st.pdfAccent = v;
    save();
  })));
  rows.forEach((r) => r.settingEl.toggle(st.pdfPretty));
}
function collectBlocksForFile(app, content, cache, src, target, crumbHeadings) {
  const mc = app.metadataCache;
  const hitOffsets = [...cache.links || [], ...cache.embeds || []].filter((l) => {
    const d = mc.getFirstLinkpathDest((0, import_obsidian12.getLinkpath)(l.link), src.path);
    return d && d.path === target.path;
  }).map((l) => l.position.start.offset).sort((a, b) => a - b);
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
      const text = splitLines(reindent(content.substring(b.start, b.end), b.indent, 0)).map((l) => l.replace(/\s\^[\w-]+\s*$/, "")).join("\n").replace(/\s+$/, "");
      parts.push(text);
    }
  }
  if (!parts.length) return;
  const md = "## " + t("printHeading", files.length) + "\n\n" + parts.join("\n\n");
  const box = el.createDiv({ cls: "bd-print-backlinks markdown-preview-view markdown-rendered" });
  box.createEl("hr");
  await import_obsidian12.MarkdownRenderer.render(plugin.app, md, box, target.path, comp);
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
    new import_obsidian12.Setting(modal.contentEl).setName(t("pdfInclude")).setDesc(count ? t("pdfIncludeDesc", count) : t("pdfNoBacklinks")).addToggle((tg) => tg.setValue(modal.__bdBacklinks).setDisabled(!count).onChange((v) => {
      modal.__bdBacklinks = v;
      S.pdfBacklinks = v;
      plugin.saveData(S);
    }));
  }
  const styled = S.pdfStyle;
  if (styled) addPdfStyleSettings(plugin, modal);
  const origPrint = modal.print;
  modal.print = async function(el, comp, includeName) {
    if (styled) applyPdfStyle(S, el);
    const body = await origPrint.call(this, el, comp, includeName);
    if (this.__bdBacklinks) {
      try {
        await appendPrintBacklinks(plugin, body || el, this.file, comp);
      } catch (e) {
        console.error("[roam-backlinks] pdf backlinks", e);
        new import_obsidian12.Notice(t("pdfBacklinksFailed"));
      }
    }
    return body;
  };
}
function installPdfExport(plugin) {
  patchPdfExport({
    onModalOpen: (modal) => enhancePdfModal(plugin, modal),
    register: (fn) => plugin.register(fn)
  });
}

// src/ui/goto-backlinks.js
var import_obsidian13 = require("obsidian");
async function gotoBacklinks(app) {
  const view = app.workspace.getActiveViewOfType(import_obsidian13.MarkdownView);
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

// src/main.js
try {
  initI18n({
    lang: (typeof import_obsidian14.getLanguage === "function" ? (0, import_obsidian14.getLanguage)() : import_obsidian14.moment.locale()) || "en",
    isMacOS: !!(import_obsidian14.Platform && import_obsidian14.Platform.isMacOS),
    monthName: (mo) => (0, import_obsidian14.moment)().locale("en").month(mo - 1).format("MMMM")
  });
} catch {
  initI18n();
}
var RoamBacklinks = class extends import_obsidian14.Plugin {
  async onload() {
    const S = this.settings = Object.assign({}, DEFAULTS, await this.loadData());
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
    this.register(() => this.app.workspace.iterateAllLeaves((leaf) => {
      const root = leaf.view && leaf.view.containerEl;
      if (!root) return;
      root.removeClass("no-backlinks", "rb-inline-backlinks");
      root.querySelectorAll(".bd-hidden, .bd-before-cont, .bd-title-row").forEach((el) => el.removeClass("bd-hidden", "bd-before-cont", "bd-title-row"));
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
    this.applied = /* @__PURE__ */ new WeakSet();
    this.openInit = /* @__PURE__ */ new WeakSet();
    this.backlinkDoms = /* @__PURE__ */ new WeakSet();
    this.caseSig = /* @__PURE__ */ new Map();
    this.sweepSoon = (0, import_obsidian14.debounce)(() => this.sweepStale(), 1e3, true);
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
      }
    });
    registerCheckboxProperty(this.app, caseKeys(S));
    this.registerEvent(this.app.workspace.on(STACK_RELEASED, () => claimSidebarStack(this, t)));
    claimSidebarStack(this, t);
    this.addCommand({
      id: "goto-backlinks",
      name: t("cmdGoto"),
      callback: () => gotoBacklinks(this.app)
    });
    this.addCommand({
      id: "toggle-word-stats",
      name: t("cmdWords"),
      checkCallback: (checking) => {
        const f = this.app.workspace.getActiveFile();
        if (!this.settings.wordStats || !f || f.extension !== "md") return false;
        if (!checking) this.filter.toggleWordStats(f.path);
        return true;
      }
    });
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
    const attached = /* @__PURE__ */ new Map();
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
    const live = /* @__PURE__ */ new Set(), owners = /* @__PURE__ */ new Set();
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
          component.__bd = { include: /* @__PURE__ */ new Set(), exclude: /* @__PURE__ */ new Set(), text: "", open: S.cooccurOpen, group: false, groupCollapsed: /* @__PURE__ */ new Set() };
        }
        component.__bd.nameInc = component.__bd.nameInc || /* @__PURE__ */ new Set();
        component.__bd.nameExc = component.__bd.nameExc || /* @__PURE__ */ new Set();
        component.__bd.words = component.__bd.words || /* @__PURE__ */ new Set();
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
            undoOn: this.undoOnBound
          });
          if (S.customSort) hookSort(this, dom);
        }
        if (!this.matchProto) {
          const patched = patchMatchRenderProto(component, {
            backlinkDoms: this.backlinkDoms,
            onDecorate: (m) => this.renderer.decorate(m),
            shapeOk: this.shapeOkBound,
            register: (fn) => this.register(fn)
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
          const rootEl = component.__bdEmbedded ? view.containerEl && view.containerEl.querySelector(".embedded-backlinks") : view.containerEl && view.containerEl.querySelector(".backlink-pane") || view.containerEl;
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
};
module.exports = module.exports.default;
