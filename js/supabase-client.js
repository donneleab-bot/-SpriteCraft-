/* ============================================================
 * SpriteCraft — клиент Supabase v2.0.
 * ============================================================ */

import { CONFIG, DEMO_MODE } from "./config.js";
import { toast } from "./utils.js";
import { t } from "./i18n.js";

let client = null;

export function getSupabase() {
  if (DEMO_MODE) return null;
  if (client) return client;
  if (!window.supabase || !window.supabase.createClient) {
    console.error("Supabase JS library not loaded.");
    return null;
  }
  try {
    client = window.supabase.createClient(
      CONFIG.SUPABASE_URL,
      CONFIG.SUPABASE_ANON_KEY,
      { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }
    );
    return client;
  } catch (e) {
    console.error("Supabase init failed:", e);
    return null;
  }
}

export function hasSupabase() { return !!getSupabase(); }

let demoToastShown = false;
export function notifyDemoMode() {
  if (demoToastShown) return;
  demoToastShown = true;
  toast(t("toast.demo.signin"), "info", 6000);
}
