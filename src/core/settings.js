export const DEFAULTS = {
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
  pdfAccent: "#3a6ea5",
};

export const EXTRA_CONTEXT = true;

export const splitLines = (text) => String(text ?? "").split(/\r?\n/);

export const folderPrefix = (f) => {
  const clean = String(f || "").trim().replace(/^\/+|\/+$/g, "");
  return clean ? clean + "/" : "";
};

export const hideFolders = (settings) =>
  String((settings && settings.hideFolders) || "").split(/[\r\n,]/).map(folderPrefix).filter(Boolean);

export const sepFolder = (settings) =>
  folderPrefix(settings && settings.separateFolder);

export const caseKeys = (settings) => [
  ...new Set([String((settings && settings.caseProperty) || "").trim() || "case-sensitive", "case-sensitive"]),
];

// 字体候选：[英文名, 中文名, CSS 字体栈]。打开对话框时用画布量字宽，只列出本机装了的（按栈里第一个字体判断）
export const PDF_FONTS = [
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
  ["Charter + PingFang", "Charter + 苹方", 'Charter, "PingFang SC", serif'],
];

export const PDF_SIZES = { small: "13px", medium: "14.5px", large: "16px" };

// [key, 类型, 英文名, 英文说明, 中文名, 中文说明]；类型：toggle / number / text / textarea / heading
export const SETTING_ROWS = [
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
  ["pairWrap", "toggle", "Wrap selection with paired symbols", "With text selected, typing ( [ \" etc. wraps it instead of replacing it; [ twice makes a [[link]].", "成对符号包裹选中文字", "选中文字后输入 ( [ \" 等符号会把它包起来；连按两次 [ 变成 [[双链]]"],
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
  ["pdfStyle", "toggle", "Layout options in PDF export", "Add refined typography, fonts, font size and accent color to the dialog. Only affects the exported PDF.", "导出 PDF 的排版选项", "对话框里加精致排版、字体、字号和强调色，只作用于导出的 PDF"],
];
