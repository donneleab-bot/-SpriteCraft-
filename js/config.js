/* ============================================================
 * SpriteCraft — конфигурация приложения.
 * Замени SUPABASE_URL и SUPABASE_ANON_KEY на свои значения
 * из Settings → API в проекте Supabase.
 * Если значения пустые — приложение работает в demo-режиме
 * (без аутентификации, с локальными пресетами).
 * ============================================================ */

export const CONFIG = {
  /* ----- Supabase ----- */
  // Создай проект на https://supabase.com, затем
  // Project Settings → API → Project URL и anon public key
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  /* ----- Про-доступ (см. README) ----- */
  PRO: {
    PRICE_USD: 10,
    // Контакты для активации Pro после оплаты.
    // Можно заменить на Telegram, email или форму.
    CONTACT_URL: "https://t.me/your_contact",
    // Сервисы приёма платежей
    PAY_CRYPTO_URL: "",   // например, ссылка на оплату в Cryptomus/NowPayments
    PAY_TRIBUTE_URL: "",  // например, ссылка на Tribute.studio или Boosty
  },

  /* ----- Провайдеры генерации ----- */
  PROVIDERS: {
    pollinations: {
      label: "Pollinations.ai (free, no key)",
      needsKey: false,
      // Используем прямой URL — без ключа, без CORS-проблем.
      endpoint: "https://image.pollinations.ai/prompt",
    },
    openai: {
      label: "OpenAI (gpt-image-1)",
      needsKey: true,
      endpoint: "https://api.openai.com/v1/images/generations",
    },
    gemini: {
      label: "Google Gemini (2.0 Flash Image)",
      needsKey: true,
      // Free API key from https://aistudio.google.com/app/apikey
      endpoint:
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent",
    },
    stability: {
      label: "Stability AI (soon)",
      needsKey: true,
      endpoint: "https://api.stability.ai/v2beta/stable-image/generate/core",
      enabled: false,
    },
  },

  /* ----- Настройки по умолчанию ----- */
  DEFAULTS: {
    provider: "pollinations",
    imageSize: 1024,
  },

  /* ----- Водяной знак для Free-тарифа ----- */
  WATERMARK_TEXT: "spritecraft.app",
};

/**
 * Demo-режим включён, если не заданы SUPABASE_URL и SUPABASE_ANON_KEY.
 * В этом случае аутентификация отключена, а пресеты берутся из
 * локального файла js/demo-presets.js. Это удобно для теста
 * приложения сразу после деплоя на GitHub Pages.
 */
export const DEMO_MODE =
  !CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY;
