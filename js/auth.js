/* ============================================================
 * SpriteCraft — аутентификация (Supabase Auth или demo-режим).
 *
 * Публичный API:
 *   import { auth } from "./auth.js";
 *   await auth.signUp(email, password);
 *   await auth.signIn(email, password);
 *   await auth.signOut();
 *   auth.getUser();             // { email, id, is_pro } | null
 *   auth.onChange(cb);          // подписка на изменения статуса
 * ============================================================ */

import { Emitter, toast } from "./utils.js";
import { getSupabase, hasSupabase, notifyDemoMode } from "./supabase-client.js";

class AuthManager extends Emitter {
  constructor() {
    super();
    this.user = null;          // { id, email, is_pro }
    this._initialized = false;
  }

  async init() {
    if (this._initialized) return;
    this._initialized = true;

    if (!hasSupabase()) {
      notifyDemoMode();
      return;
    }

    const sb = getSupabase();
    const { data } = await sb.auth.getSession();
    if (data?.session?.user) {
      await this._loadProfile(data.session.user);
    }

    sb.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await this._loadProfile(session.user);
      } else {
        this.user = null;
        this.emit("change", null);
      }
    });
  }

  async _loadProfile(authUser) {
    const sb = getSupabase();
    // profiles может ещё не существовать — тогда трактуем как обычного юзера.
    let is_pro = false;
    let freeGenerations = 0;
    try {
      const { data, error } = await sb
        .from("profiles")
        .select("is_pro, free_generations")
        .eq("id", authUser.id)
        .single();
      if (!error && data) {
        is_pro = !!data.is_pro;
        freeGenerations = data.free_generations ?? 0;
      }
    } catch (e) {
      // игнорируем — профиль создаётся триггером, но БД может быть пустой
    }

    this.user = {
      id: authUser.id,
      email: authUser.email,
      is_pro: is_pro,
      free_generations: freeGenerations,
    };
    this.emit("change", this.user);
  }

  async signUp(email, password) {
    if (!hasSupabase()) {
      toast("Demo-режим: регистрация отключена. Настрой Supabase.", "info");
      throw new Error("Demo mode");
    }
    const sb = getSupabase();
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) throw error;
    toast("Подтверди email и войди.", "success");
    return data;
  }

  async signIn(email, password) {
    if (!hasSupabase()) {
      toast("Demo-режим: вход отключён. Настрой Supabase.", "info");
      throw new Error("Demo mode");
    }
    const sb = getSupabase();
    const { data, error } = await sb.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data;
  }

  async signOut() {
    if (!hasSupabase()) {
      this.user = null;
      this.emit("change", null);
      return;
    }
    const sb = getSupabase();
    await sb.auth.signOut();
  }

  getUser() { return this.user; }
  isPro() { return !!this.user?.is_pro; }
  isLoggedIn() { return !!this.user; }

  /** Временно выставить is_pro=true (для теста/UI). */
  setProForTest() {
    if (!this.user) {
      // Создаём виртуального пользователя для demo-режима
      this.user = {
        id: "demo-user",
        email: "demo@local",
        is_pro: true,
        free_generations: 999,
      };
    } else {
      this.user = { ...this.user, is_pro: true };
    }
    this.emit("change", this.user);
    toast("Pro-режим включён (тест)", "success");
  }
}

export const auth = new AuthManager();
