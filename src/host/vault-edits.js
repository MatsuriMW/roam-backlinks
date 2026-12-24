import { Notice } from "obsidian";
import { t } from "../i18n/i18n.js";
import { splitLines } from "../core/settings.js";
import { freezeComponentQueues } from "./obsidian-backlinks-adapter.js";

export async function saveBlockEdit(app, file, range, next) {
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

export async function toggleTaskLine(app, file, line) {
  try {
    await app.vault.process(file, (data) => {
      const eol = data.includes("\r\n") ? "\r\n" : "\n";
      const ls = splitLines(data);
      const mt = ls[line] !== undefined && ls[line].match(/^(\s*(?:[-*+]|\d+[.)])\s+\[)(.)(\])/);
      if (!mt) throw new Error(t("lineChanged"));
      ls[line] = mt[1] + (mt[2] === " " ? "x" : " ") + mt[3] + ls[line].slice(mt[0].length);
      return ls.join(eol);
    });
  } catch (e) {
    new Notice(t("notToggled", e.message), 5000);
  }
}

export async function linkUnlinkedMention(app, comp, m, file, range, undoOn) {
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
    new Notice(t("linkChanged"));
    return false;
  }
  edits.push({ at: range[0], delta: link.length - text.length });
  comp.__bdEdits.set(file.path, edits);
  comp.__bdLinked.add(file.path + ":" + range[0]);
  return true;
}

export function toggleCaseSensitiveFrontmatter(app, file, keys) {
  return app.fileManager.processFrontMatter(file, (fm) => {
    const on = keys.some((k) => fm[k] === true || fm[k] === "true");
    for (const k of keys) delete fm[k];
    if (!on) fm[keys[0]] = true;
    new Notice(on ? t("caseOff") : t("caseOn"));
  });
}
