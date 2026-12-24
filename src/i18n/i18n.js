import { buildEnStrings } from "./strings-en.js";
import { buildZhStrings } from "./strings-zh.js";

const defaultMonthName = (mo) => new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(2000, mo - 1, 1));

export const STRINGS = {
  en: buildEnStrings("Ctrl+", "Shift+", defaultMonthName),
  zh: buildZhStrings("Ctrl+", "Shift+"),
};

let activeLang = "en";

export function initI18n({ lang = "en", isMacOS = false, monthName = defaultMonthName } = {}) {
  const mod = isMacOS ? "⌘" : "Ctrl+";
  const shift = isMacOS ? "⇧" : "Shift+";
  activeLang = /^zh/i.test(String(lang || "")) ? "zh" : "en";
  Object.assign(STRINGS.en, buildEnStrings(mod, shift, monthName));
  Object.assign(STRINGS.zh, buildZhStrings(mod, shift));
  return activeLang;
}

export function getLang() {
  return activeLang;
}

export function t(key, ...args) {
  const v = (STRINGS[activeLang] && STRINGS[activeLang][key]) ?? STRINGS.en[key];
  return typeof v === "function" ? v(...args) : v;
}
