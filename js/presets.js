/* ============================================================
 * SpriteCraft — загрузка пресетов из Supabase.
 *
 * RLS-логика (см. supabase/schema.sql):
 *   - Любой аноним может выбрать id, title, preview_url, is_free
 *   - Колонка system_prompt видна только если:
 *       preset.is_free = true  ИЛИ  profile.is_pro = true
 *   - В demo-режиме берём пресеты из DEMO_PRESETS.
 *
 * Публичный API:
 *   await presets.load();   // возвращает массив карточек
 *   presets.list();         // закэшированный список
 *   presets.byId(id);
 *   presets.select(id);     // выбрать активный
 *   presets.selected();     // текущий выбранный
 *   presets.onChange(cb);
 *   await presets.unlock(id);  // получить system_prompt (Pro или Free)
 * ============================================================ */

import { Emitter, toast } from "./utils.js";
import { DEMO_MODE } from "./config.js";
import { hasSupabase, getSupabase } from "./supabase-client.js";
import { auth } from "./auth.js";
import { DEMO_PRESETS } from "./demo-presets.js";

class PresetStore extends Emitter {
  constructor() {
    super();
    this._items = [];
    this._selectedId = null;
  }

  async load() {
    if (DEMO_MODE) {
      this._items = DEMO_PRESETS.map((p) => ({ ...p, _demo: true }));
      this.emit("loaded", this._items);
      return this._items;
    }
    if (!hasSupabase()) {
      this._items = DEMO_PRESETS.map((p) => ({ ...p, _demo: true }));
      this.emit("loaded", this._items);
      return this._items;
    }
    try {
      const sb = getSupabase();
      // select без system_prompt — RLS всё равно не отдаст его анониму.
      const { data, error } = await sb
        .from("presets")
        .select("id, title, preview_url, is_free, sort_order")
        .order("sort_order", { ascending: true });
      if (error) throw error;
      this._items = (data || []).map((p) => ({ ...p }));
      if (!this._items.length) {
        // БД пустая — берём demo-набор
        toast("Таблица presets пуста. Подставляю demo-набор.", "info");
        this._items = DEMO_PRESETS.map((p) => ({ ...p, _demo: true }));
      }
      this.emit("loaded", this._items);
      return this._items;
    } catch (e) {
      console.error("presets.load failed", e);
      toast("Не удалось загрузить стили из Supabase. Использую demo.", "error");
      this._items = DEMO_PRESETS.map((p) => ({ ...p, _demo: true }));
      this.emit("loaded", this._items);
      return this._items;
    }
  }

  list() { return this._items; }

  byId(id) { return this._items.find((p) => p.id === id) || null; }

  select(id) {
    const p = this.byId(id);
    if (!p) return false;
    this._selectedId = id;
    this.emit("change", p);
    return true;
  }

  selected() { return this._selectedId ? this.byId(this._selectedId) : null; }

  /** Доступен ли пресет текущему юзеру (Free или Pro). */
  isAccessible(id) {
    const p = this.byId(id);
    if (!p) return false;
    if (p.is_free) return true;
    return auth.isPro();
  }

  /**
   * Получить system_prompt для пресета.
   * Для Free — берём из базы (RLS разрешает).
   * Для Pro — RLS разрешает только если user.is_pro = true.
   * В demo-режиме — из локального массива.
   * Возвращает строку промпта или бросает Error.
   */
  async unlock(id) {
    const p = this.byId(id);
    if (!p) throw new Error("Стиль не найден.");

    if (DEMO_MODE || p._demo) {
      if (p.is_free || auth.isPro()) return p.system_prompt;
      throw new ProLockedError(p);
    }

    if (!this.isAccessible(id)) {
      throw new ProLockedError(p);
    }

    const sb = getSupabase();
    const { data, error } = await sb
      .from("presets")
      .select("system_prompt")
      .eq("id", id)
      .single();
    if (error) {
      // RLS скрыл колонку — это Pro-пресет, но юзер не Pro
      if (error.code === "42501" || error.message?.includes("permission")) {
        throw new ProLockedError(p);
      }
      throw error;
    }
    if (!data?.system_prompt) {
      throw new ProLockedError(p);
    }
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
