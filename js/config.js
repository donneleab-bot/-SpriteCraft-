/* ============================================================
 * SpriteCraft — конфигурация приложения v2.0
 * Замени SUPABASE_URL и SUPABASE_ANON_KEY на свои значения
 * из Settings → API в проекте Supabase.
 *
 * По умолчанию используется HuggingFace (FLUX.1-schnell) —
 * это бесплатно с Access-токеном за 30 секунд.
 * ============================================================ */

export const CONFIG = {
  /* ----- Supabase ----- */
  SUPABASE_URL: "",
  SUPABASE_ANON_KEY: "",

  /* ----- Про-доступ (см. README) ----- */
  PRO: {
    PRICE_USD: 10,
    CONTACT_URL: "https://t.me/your_contact",
    PAY_CRYPTO_URL: "",
    PAY_TRIBUTE_URL: "",
  },

  /* ----- Провайдеры генерации ----- */
  PROVIDERS: {
    huggingface: {
      label: "Hugging Face — FLUX.1-schnell (free token)",
      needsKey: true,
      endpoint: "https://api-inference.huggingface.co/models/black-forest-labs/FLUX.1-schnell",
      defaultModel: "black-forest-labs/FLUX.1-schnell",
      altModels: [
        "black-forest-labs/FLUX.1-schnell",
        "stabilityai/stable-diffusion-xl-base-1.0",
        "stabilityai/stable-diffusion-3.5-large",
      ],
      enabled: true,
    },
    gemini: {
      label: "Google Gemini — 2.0 Flash Image (free key)",
      needsKey: true,
      endpoint:
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp-image-generation:generateContent",
      enabled: true,
    },
    openai: {
      label: "OpenAI — gpt-image-1 / DALL·E 3 (paid)",
      needsKey: true,
      endpoint: "https://api.openai.com/v1/images/generations",
      enabled: true,
    },
    pollinations: {
      label: "Pollinations.ai (free, no key, rate-limited)",
      needsKey: false,
      endpoint: "https://image.pollinations.ai/prompt",
      enabled: true,
    },
    stability: {
      label: "Stability AI (soon — requires CORS proxy)",
      needsKey: true,
      endpoint: "https://api.stability.ai/v2beta/stable-image/generate/core",
      enabled: false,
    },
  },

  /* ----- Настройки по умолчанию ----- */
  DEFAULTS: {
    provider: "huggingface",
    imageSize: 1024,
    hfModel: "black-forest-labs/FLUX.1-schnell",
  },

  /* ----- Водяной знак для Free-тарифа ----- */
  WATERMARK_TEXT: "spritecraft.app",

  /* ----- Ссылки для получения бесплатных ключей ----- */
  KEY_LINKS: {
    gemini: "https://aistudio.google.com/app/apikey",
    huggingface: "https://huggingface.co/settings/tokens",
    openai: "https://platform.openai.com/api-keys",
  },
};

export const DEMO_MODE =
  !CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY;
