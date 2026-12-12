/* ============================================================
 * Локальная коллекция сгенерированных ассетов (localStorage).
 *
 * Поля элемента:
 *   { id, dataUrl, styleId, styleTitle, prompt, createdAt }
 *
 * Публичный API:
 *   collection.add(item);   // возвращает сохранённый элемент с id
 *   collection.list();
 *   collection.remove(id);
 *   collection.clear();
 *   collection.count();
 *   collection.onChange(cb);
 * ============================================================ */

import { Emitter, uid } from "./utils.js";

const KEY = "spritecraft.collection.v1";

class CollectionStore extends Emitter {
  constructor() {
    super();
    this._items = [];
    this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return;
      this._items = JSON.parse(raw);
    } catch {
      this._items = [];
    }
  }

  _persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify(this._items));
    } catch (e) {
      // localStorage переполнен — чистим половину старых
      if (e.name === "QuotaExceededError") {
        this._items = this._items.slice(-25);
        try { localStorage.setItem(KEY, JSON.stringify(this._items)); } catch {}
      }
    }
    this.emit("change", this._items);
  }

  add(partial) {
    const item = {
      id: uid(),
      dataUrl: partial.dataUrl,
      styleId: partial.styleId || null,
      styleTitle: partial.styleTitle || "",
      prompt: partial.prompt || "",
      createdAt: Date.now(),
    };
    this._items.push(item);
    this._persist();
    return item;
  }

  list() { return this._items.slice().reverse(); }

  remove(id) {
    this._items = this._items.filter((i) => i.id !== id);
    this._persist();
  }

  clear() {
    this._items = [];
    this._persist();
  }

  count() { return this._items.length; }
}

export const collection = new CollectionStore();
