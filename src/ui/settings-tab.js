import { PluginSettingTab, Setting } from "obsidian";
import { getLang } from "../i18n/i18n.js";
import { DEFAULTS, SETTING_ROWS } from "../core/settings.js";

export class BacklinkSettingTab extends PluginSettingTab {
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
        new Setting(el).setName(name).setHeading();
        continue;
      }
      const row = new Setting(el).setName(name);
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
}
