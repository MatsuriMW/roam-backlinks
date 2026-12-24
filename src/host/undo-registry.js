import { Notice } from "obsidian";
import { t } from "../i18n/i18n.js";

// 给面板对象（反链组件 / 结果列表）打补丁时统一登记还原函数；卸载时按后进先出撤销。
// 带 key 的同一个对象只登记一次；记号放在插件实例这边，重载后新实例会重新登记。
export class UndoRegistry {
  constructor() {
    this.list = [];
    this.keys = new WeakMap();
  }

  undoOn(owner, fn, key) {
    if (key) {
      let set = this.keys.get(owner);
      if (!set) this.keys.set(owner, (set = new Set()));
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
}

// Obsidian 改了内部结构、对不上时：跳过该功能，控制台记一次、只弹一次提示，其余功能照常
export class ShapeGuard {
  constructor() {
    this.missed = new Set();
  }

  shapeOk(feature, ok, what) {
    if (ok) return true;
    if (!this.missed.has(feature)) {
      this.missed.add(feature);
      console.warn(`[roam-backlinks] ${feature}: Obsidian's internal ${what} has changed, skipping this feature`);
      if (this.missed.size === 1) new Notice(t("internalsChanged"));
    }
    return false;
  }
}
