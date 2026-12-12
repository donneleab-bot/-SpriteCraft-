/* ============================================================
 * SpriteCraft — аутентификация v2.0 (Supabase Auth или demo-режим).
 * ============================================================ */

import { Emitter, toast } from "./utils.js";
import { getSupabase, hasSupabase, notifyDemoMode } from "./supabase-client.js";
import { t } from "./i18n.js";

class AuthManager extends Emitter {
  constructor() {
    super();
    this.user = null;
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
    } catch (e) {}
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
      toast(t("toast.demo.signup"), "info");
      throw new Error("Demo mode");
    }
    const sb = getSupabase();
    const { data, error } = await sb.auth.signUp({ email, password });
    if (error) throw error;
    toast(t("toast.confirm.email"), "success");
    return data;
  }

  async signIn(email, password) {
    if (!hasSupabase()) {
      toast(t("toast.demo.signin.disabled"), "info");
      throw new Error("Demo mode");
    }
    const sb = getSupabase();
    const { data, error } = await sb.auth.signInWithPassword({ email, password });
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

  setProForTest() {
    if (!this.user) {
      this.user = { id: "demo-user", email: "demo@local", is_pro: true, free_generations: 999 };
    } else {
      this.user = { ...this.user, is_pro: true };
    }
    this.emit("change", this.user);
    toast(t("toast.pro.test"), "success");
  }
}

export const auth = new AuthManager();
