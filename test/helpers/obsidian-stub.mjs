export class Component {
  constructor() {
    this._cleanups = [];
    this._children = [];
  }
  addChild(c) { this._children.push(c); return c; }
  removeChild(c) { this._children = this._children.filter((x) => x !== c); }
  register(fn) { this._cleanups.push(fn); }
  registerEvent() {}
  registerDomEvent() {}
  unload() {
    for (const c of this._children.slice()) c.unload();
    for (const fn of this._cleanups.splice(0).reverse()) fn();
  }
}

export class Plugin extends Component {
  constructor(app, manifest) {
    super();
    this.app = app;
    this.manifest = manifest;
  }
  addSettingTab() {}
  addCommand() {}
  async loadData() { return null; }
  async saveData() {}
}

export class PluginSettingTab {
  constructor(app, plugin) {
    this.app = app;
    this.plugin = plugin;
    this.containerEl = null;
  }
}

export class Modal {
  open() {}
}

export class MarkdownView {}

export class Setting {
  constructor() { this.settingEl = { toggle() {} }; }
  setName() { return this; }
  setDesc() { return this; }
  setHeading() { return this; }
  addToggle() { return this; }
  addText() { return this; }
  addTextArea() { return this; }
  addDropdown() { return this; }
  addColorPicker() { return this; }
}

export class Notice {
  static notices = [];
  constructor(msg) { Notice.notices.push(msg); }
}

export const MarkdownRenderer = { render: async () => {} };
export const Keymap = { isModEvent: () => false };
export const Platform = { isMacOS: true };

export function debounce(fn, wait = 0) {
  let timer = null;
  let lastArgs = [];
  const debounced = function (...args) {
    lastArgs = args;
    if (timer) clearTimeout(timer);
    if (wait === 0) {
      timer = setTimeout(() => { timer = null; fn(...lastArgs); }, 0);
    } else {
      timer = setTimeout(() => { timer = null; fn(...lastArgs); }, wait);
    }
    return debounced;
  };
  debounced.cancel = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    return debounced;
  };
  debounced.run = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
      return fn(...lastArgs);
    }
  };
  return debounced;
}

export function setIcon() {}
export function getLinkpath(link) { return String(link || "").split("#")[0].split("|")[0]; }
export function resolveSubpath() { return null; }
export function getLanguage() { return "zh"; }

export function moment(input, format, strict) {
  const m = String(input || "").match(/^(\d{4})[_-](\d{2})[_-](\d{2})$/);
  const ok = !!m && (
    !strict
    || (format === "YYYY_MM_DD" && String(input).includes("_"))
    || (format === "YYYY-MM-DD" && String(input).includes("-"))
    || !format
  );
  return {
    isValid: () => ok,
    year: () => ok ? Number(m[1]) : NaN,
    month: () => ok ? Number(m[2]) - 1 : NaN,
    date: () => ok ? Number(m[3]) : NaN,
    locale: () => ({
      month: (idx) => ({
        format: () => new Intl.DateTimeFormat("en", { month: "long" }).format(new Date(2000, idx, 1)),
      }),
    }),
  };
}
moment.locale = () => "zh-cn";
