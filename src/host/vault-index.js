import { moment } from "obsidian";
import { getLang } from "../i18n/i18n.js";
import { caseKeys, sepFolder } from "../core/settings.js";
import { extractJournalDateInput, relationScore } from "../core/cooccur.js";
import { setWordDict, wordsOf } from "../core/word-stats.js";
import { getDailyNotesOptions } from "./obsidian-backlinks-adapter.js";
import { wait } from "./reveal-line.js";

// 当前页的所有名字：文件名 + 别名（和「区分大小写」开关无关），按不分大小写去重
export function targetNames(app, file) {
  if (!file) return [];
  const fm = (app.metadataCache.getFileCache(file) || {}).frontmatter || {};
  const al = fm.aliases == null ? (fm.alias == null ? [] : fm.alias) : fm.aliases;
  const list = (Array.isArray(al) ? al : String(al).split(",")).map((x) => String(x).trim()).filter(Boolean);
  const out = [];
  for (const n of [file.basename, ...list]) {
    if (!out.some((x) => x.toLowerCase() === n.toLowerCase())) out.push(n);
  }
  return out;
}

// 这篇笔记开了大小写敏感 → 返回允许的写法（文件名 + 别名）；没开返回 null
export function caseNames(app, file, settings) {
  if (!file) return null;
  const cache = app.metadataCache.getFileCache(file);
  const fm = (cache && cache.frontmatter) || {};
  if (!caseKeys(settings).some((k) => fm[k] === true || fm[k] === "true")) return null;
  const al = fm.aliases == null ? (fm.alias == null ? [] : fm.alias) : fm.aliases;
  const list = Array.isArray(al) ? al : String(al).split(",");
  return new Set([file.basename, ...list.map((x) => String(x).trim()).filter(Boolean)]);
}

export function caseSignature(app, file, settings) {
  const n = caseNames(app, file, settings);
  return n ? [...n].join("\u0001") : "";
}

export function journalConfig(app, settings) {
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

export function getJournalDate(app, file, settings) {
  if (!file || file.extension !== "md") return null;
  const cfg = journalConfig(app, settings);
  const name = extractJournalDateInput(file.path, file.basename, cfg);
  if (name == null) return null;
  const d = moment(name, cfg.format, true);
  if (!d.isValid()) return null;
  const y = d.year(), mo = d.month() + 1;
  return { y, mo, key: y * 10000 + mo * 100 + d.date() };
}

export class BlockRefIndex {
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
    this.counts = new Map();
    this.src = new Map();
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
    const redo = new Set();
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
}

export class RelationCache {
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
      this._df = new Map();
      const rl = this.app.metadataCache.resolvedLinks || {};
      for (const src in rl) {
        const t = rl[src];
        for (const tgt in t) this._df.set(tgt, (this._df.get(tgt) || 0) + t[tgt]);
      }
    }
    return this._df.get(path) || 0;
  }

  keyDf(key) {
    if (key[0] === "t") {
      if (!this._tags) this._tags = (this.app.metadataCache.getTags && this.app.metadataCache.getTags()) || {};
      return this._tags[key.slice(2)] || 0;
    }
    if (key[0] === "f") return this.pageDf(key.slice(2));
    if (!this._udf) {
      this._udf = new Map();
      const ul = this.app.metadataCache.unresolvedLinks || {};
      for (const src in ul) {
        const t = ul[src];
        for (const tgt in t) this._udf.set(tgt, (this._udf.get(tgt) || 0) + t[tgt]);
      }
    }
    return this._udf.get(key.slice(2)) || 0;
  }

  relation(srcFile, targetPath) {
    const rl = this.app.metadataCache.resolvedLinks || {};
    const mentionCount = (rl[srcFile.path] && rl[srcFile.path][targetPath]) || 0;
    const mutual = !!(rl[targetPath] && rl[targetPath][srcFile.path]);
    const fmKeys = [];
    const cache = this.app.metadataCache.getFileCache(srcFile);
    for (const l of (cache && cache.frontmatterLinks) || []) {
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
    const rel = new Map();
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
}

export class WordBackgroundIndex {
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
      if (al) names.push(...(Array.isArray(al) ? al : String(al).split(",")));
    }
    setWordDict(names);
    this._dictN = files.length;
  }

  getOrStart(isUnloaded, onReady) {
    if (this._bg || this._busy) return this._bg;
    this._busy = true;
    (async () => {
      const df = new Map();
      const files = this.app.vault.getMarkdownFiles();
      for (let i = 0; i < files.length; i++) {
        if (isUnloaded()) return;
        try {
          for (const w of new Set(wordsOf(await this.app.vault.cachedRead(files[i])))) {
            df.set(w, (df.get(w) || 0) + 1);
          }
        } catch { /* 读取失败跳过单文件 */ }
        if (i % 40 === 39) await wait(0);
      }
      this._bg = { df, N: files.length };
      this._busy = false;
      if (onReady) onReady();
    })();
    return null;
  }
}
