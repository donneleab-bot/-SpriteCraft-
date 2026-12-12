/* ============================================================
 * SpriteCraft — клиент Supabase.
 * Если CONFIG.SUPABASE_URL пустой, возвращаем null и работаем
 * в demo-режиме (без БД, без Auth, с локальными пресетами).
 * UMD-библиотека @supabase/supabase-js доступна как window.supabase.
 * ============================================================ */

import { CONFIG, DEMO_MODE } from "./config.js";
import { toast } from "./utils.js";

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
      {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
      }
    );
    return client;
  } catch (e) {
    console.error("Supabase init failed:", e);
    return null;
  }
}

/** Тихая проверка, что клиент живой. */
export function hasSupabase() {
  return !!getSupabase();
}

/** Один раз показать уведомление, что включён demo-режим. */
let demoToastShown = false;
export function notifyDemoMode() {
  if (demoToastShown) return;
  demoToastShown = true;
  toast("Demo-режим: Supabase не настроен. Открой Настройки → README.", "info", 6000);
}
