import { t } from "../i18n/i18n.js";

export function relationScore({ mentionCount = 0, mutual = false, fmKeys = [] }) {
  const score = (mutual ? 1000 : 0) + (fmKeys.length ? 500 : 0) + mentionCount;
  const why = [];
  if (mutual) why.push(t("whyMutual"));
  if (fmKeys.length) why.push(t("whyProp", fmKeys));
  if (mentionCount > 1) why.push(t("whyCount", mentionCount));
  return { score, why, fmKeys };
}

export function extractJournalDateInput(filePath, basename, { folder = "", format = "YYYY-MM-DD" } = {}) {
  const path = String(filePath || "").replace(/\.md$/, "");
  if (folder && !path.startsWith(folder + "/")) return null;
  // 日期格式里带 / 的（比如 YYYY/MM/YYYY-MM-DD）按文件夹下的相对路径解析，否则按文件名
  return format.includes("/") ? (folder ? path.slice(folder.length + 1) : path) : basename;
}

// 在条目上方挂分段标题：「页面 · N」「日记 · N」「2026 年 9 月 · N」「2024 年 · N（点开）」
export function computeSectionPlan(entries, { recentMonths = 12, nowYear, nowMonth, yearOpen = new Set() }) {
  const cutoff = (nowYear * 12 + nowMonth) - (recentMonths - 1);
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

// 关联紧密度 = 共现次数 × log(1 + 总笔记数 / 该页被引用总数)：稀有而专属的共现分高，无处不在的高频页被压低
export function cooccurStrength(co, df, totalNotes) {
  return co * Math.log(1 + totalNotes / Math.max(1, df));
}

export function keyLabel(k) {
  const body = k.slice(2);
  if (k[0] === "f") {
    const parts = body.split("/");
    return parts[parts.length - 1].replace(/\.md$/, "");
  }
  return body;
}

// 「只看这簇」：普通簇 = 只含这个共现页；「其它」= 排除所有做了簇的共现页。再点一次取消
export function isClusterActive(st, key, topSet) {
  if (key === "__other") {
    return st.include.size === 0 && st.exclude.size === topSet.size && [...topSet].every((k) => st.exclude.has(k));
  }
  return st.include.size === 1 && st.include.has(key) && st.exclude.size === 0;
}

export function buildClusters(counts, items, scoreFn, groupMax) {
  const scored = Array.from(counts.entries())
    .sort((a, b) => scoreFn(b[0], b[1].count) - scoreFn(a[0], a[1].count) || b[1].count - a[1].count);
  const top = scored.slice(0, groupMax);
  const topSet = new Set(top.map((x) => x[0]));
  const groups = new Map();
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
