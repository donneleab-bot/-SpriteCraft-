/* ============================================================
 * SpriteCraft — загрузка пресетов v2.0 (с категориями).
 * ============================================================ */

import { Emitter, toast } from "./utils.js";
import { DEMO_MODE } from "./config.js";
import { hasSupabase, getSupabase } from "./supabase-client.js";
import { auth } from "./auth.js";
import { DEMO_PRESETS, CATEGORIES } from "./demo-presets.js";
import { t, getLang } from "./i18n.js";

class PresetStore extends Emitter {
  constructor() {
    super();
    this._items = [];
    this._selectedId = null;
    this._activeCategory = "all";
  }

  async load() {
    if (DEMO_MODE || !hasSupabase()) {
      this._items = DEMO_PRESETS.map((p) => ({ ...p, _demo: true }));
      this.emit("loaded", this._items);
      return this._items;
    }
    try {
      const sb = getSupabase();
      const { data, error } = await sb
        .from("presets")
        .select("id, title, title_en, category, preview_url, is_free, sort_order")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      this._items = (data || []).map((p) => ({ ...p }));
      if (!this._items.length) {
        toast(t("toast.presets.empty"), "info");
        this._items = DEMO_PRESETS.map((p) => ({ ...p, _demo: true }));
      }
      this.emit("loaded", this._items);
      return this._items;
    } catch (e) {
      console.error("presets.load failed", e);
      toast(t("toast.presets.load.failed"), "error");
      this._items = DEMO_PRESETS.map((p) => ({ ...p, _demo: true }));
      this.emit("loaded", this._items);
      return this._items;
    }
  }

  list(category) {
    if (category && category !== "all") {
      return this._items.filter((p) => p.category === category);
    }
    return this._items;
  }

  categories() {
    const lang = getLang();
    return CATEGORIES.map((c) => ({
      id: c.id,
      label: c[lang] || c.ru,
      count: c.id === "all" ? this._items.length : this._items.filter((p) => p.category === c.id).length,
    }));
  }

  setCategory(cat) {
    this._activeCategory = cat;
    this.emit("category", cat);
  }
  getCategory() { return this._activeCategory; }

  byId(id) { return this._items.find((p) => p.id === id) || null; }

  select(id) {
    const p = this.byId(id);
    if (!p) return false;
    this._selectedId = id;
    this.emit("change", p);
    return true;
  }

  selected() { return this._selectedId ? this.byId(this._selectedId) : null; }

  isAccessible(id) {
    const p = this.byId(id);
    if (!p) return false;
    if (p.is_free) return true;
    return auth.isPro();
  }

  titleOf(p) {
    if (!p) return "";
    const lang = getLang();
    return lang === "en" ? (p.title_en || p.title) : p.title;
  }

  async unlock(id) {
    const p = this.byId(id);
    if (!p) throw new Error("Стиль не найден.");
    if (DEMO_MODE || p._demo) {
      if (p.is_free || auth.isPro()) return p.system_prompt;
      throw new ProLockedError(p);
    }
    if (!this.isAccessible(id)) throw new ProLockedError(p);
    const sb = getSupabase();
    const { data, error } = await sb.from("presets").select("system_prompt").eq("id", id).single();
    if (error) {
      if (error.code === "42501" || error.message?.includes("permission")) {
        throw new ProLockedError(p);
      }
      throw error;
    }
    if (!data?.system_prompt) throw new ProLockedError(p);
    return data.system_prompt;
  }
}

export class ProLockedError extends Error {
  constructor(preset) {
    super(`Стиль «${preset?.title}» доступен в Pro`);
    this.preset = preset;
    this.name = "ProLockedError";
  }
}

export const presets = new PresetStore();
