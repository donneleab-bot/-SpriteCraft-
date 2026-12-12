/* ============================================================
 * SpriteCraft — i18n (RU / EN) v2.0
 * Использование:
 *   import { t, setLang, getLang, applyTranslations } from "./i18n.js";
 *   t("hero.title")           // текущий язык
 *   setLang("en");            // сменить язык
 *   applyTranslations();      // обновить все [data-i18n] в DOM
 * ============================================================ */

const STRINGS = {
  ru: {
    "nav.collection": "Коллекция",
    "nav.settings": "Настройки",
    "nav.signin": "Войти",

    "hero.title": "Генератор стилизованных ассетов",
    "hero.subtitle": "Иконки, спрайты и персонажи для игр — в одном стиле, в один клик. Вставь свой API-ключ и твори без ограничений.",
    "hero.chip.byok": "BYOK · платишь только за свой API",
    "hero.chip.styles": "35+ готовых стилей",
    "hero.chip.local": "Ключ хранится локально",

    "filter.all": "Все",
    "filter.icons": "Иконки и лут",
    "filter.characters": "Персонажи",
    "filter.pixel": "Пиксель-арт",
    "filter.textures": "Текстуры и тайлы",
    "filter.stickers": "Стикеры и UI",
    "filter.horror": "Хоррор и мрачное 2D",

    "step.1.title": "Выбери стиль",
    "step.2.title": "Опиши, что нарисовать",
    "step.2.hint": "Опиши предмет 1–2 словами — детальный промпт подставится автоматически",
    "step.3.title": "Сгенерируй",

    "input.prompt.placeholder": "например: ржавый ключ",

    "btn.generate": "Сгенерировать",
    "btn.generate.loading": "Генерация…",
    "btn.batch": "Пакет ×4 (Pro)",
    "opt.transparent": "Удалить фон (Pro)",
    "opt.watermark": "Водяной знак (только Free)",

    "info.security.title": "Ключ остаётся у тебя",
    "info.security.body": "API-ключ хранится только в твоём браузере (localStorage). Мы не отправляем его на наши серверы.",

    "result.title": "Результат",
    "result.placeholder": "Выбери стиль и опиши предмет — результат появится здесь",
    "btn.save": "Сохранить в коллекцию",
    "btn.download": "Скачать PNG",
    "result.generating": "Генерация…",

    "auth.signin.title": "Вход",
    "auth.signup.title": "Регистрация",
    "auth.email": "Email",
    "auth.password": "Пароль",
    "auth.password.hint": "мин. 6 символов",
    "auth.submit.signin": "Войти",
    "auth.submit.signup": "Зарегистрироваться",
    "auth.switch.toSignup": "Нет аккаунта?",
    "auth.switch.toSignin": "Уже есть аккаунт?",
    "auth.switch.signup": "Зарегистрироваться",
    "auth.switch.signin": "Войти",
    "auth.demo.hint": "Demo-режим: если Supabase не настроен, можно генерировать без входа — но коллекция не сохраняется.",

    "settings.title": "Настройки",
    "settings.provider": "API-провайдер",
    "settings.apikey": "Твой API-ключ",
    "settings.size": "Размер изображения",
    "settings.save": "Сохранить",
    "settings.size.512": "512×512 — быстро",
    "settings.size.768": "768×768 — баланс",
    "settings.size.1024": "1024×1024 — качество",
    "settings.apikey.hint": "Ключ хранится только в localStorage этого браузера. Никогда не отправляется на сервер SpriteCraft.",
    "settings.hint.title": "Где бесплатно получить ключ",
    "settings.hint.gemini": "Google AI Studio — Gemini API",
    "settings.hint.gemini.desc": "Бесплатный ключ за 30 секунд, без карты. 1500 запросов/день.",
    "settings.hint.hf": "Hugging Face — FLUX.1 / SDXL",
    "settings.hint.hf.desc": "Бесплатный Access-токен за 30 секунд. Доступ к FLUX.1-schnell и Stable Diffusion XL.",
    "settings.hint.getkey": "Получить ключ",

    "pro.title": "Pro-доступ",
    "pro.price.note": "/ навсегда · разовая оплата",
    "pro.locked.style": "Стиль",
    "pro.f1": "30+ профессиональных стилей",
    "pro.f2": "Пакетная генерация ×4 в одном стиле",
    "pro.f3": "Удаление фона в браузере (canvas)",
    "pro.f4": "Скачивание без водяного знака",
    "pro.f5": "Сохранение в локальную коллекцию",
    "pro.f6": "Поддержка новых стилей (включай/выключай без апдейта)",
    "pro.pay.crypto": "Оплатить в USDT",
    "pro.pay.tribute": "Tribute / Boosty",
    "pro.pay.hint": "После оплаты напиши нам — мы активируем Pro вручную. Это временная схема без ИП и онлайн-кассы.",

    "collection.title": "Моя коллекция",
    "collection.empty": "Пока пусто. Сгенерируй ассет и нажми «Сохранить».",
    "collection.clear": "Очистить",

    "toast.select.style": "Выбери стиль",
    "toast.enter.prompt": "Опиши, что нарисовать",
    "toast.saved": "Сохранено в коллекцию",
    "toast.download.start": "Скачивание началось",
    "toast.settings.saved": "Настройки сохранены",
    "toast.welcome": "Добро пожаловать!",
    "toast.confirm.email": "Подтверди email и войди",
    "toast.signout": "Вы вышли",
    "toast.pro.test": "Pro-режим включён (тест)",
    "toast.demo.signin": "Demo-режим: Supabase не настроен. См. README, как включить вход.",
    "toast.demo.signup": "Demo-режим: регистрация отключена. Настрой Supabase.",
    "toast.demo.signin.disabled": "Demo-режим: вход отключён. Настрой Supabase.",
    "toast.bg.removed": "Фон удалён",
    "toast.bg.failed": "Не удалось удалить фон",
    "toast.cors.failed": "Не удалось обработать изображение (CORS). Скачиваю как есть.",
    "toast.presets.empty": "Таблица presets пуста. Подставляю demo-набор.",
    "toast.presets.load.failed": "Не удалось загрузить стили из Supabase. Использую demo.",
    "toast.init.failed": "Не удалось запустить приложение. См. консоль.",
    "toast.payment.crypto.soon": "Скоро подключим USDT. Напиши нам для ранней активации.",
    "toast.payment.tribute.soon": "Скоро подключим Tribute/Boosty.",

    "footer.note": "Все генерации выполняются напрямую между твоим браузером и выбранным API-провайдером.",
    "footer.source": "Source",
    "footer.docs": "Docs",
  },

  en: {
    "nav.collection": "Library",
    "nav.settings": "Settings",
    "nav.signin": "Sign in",

    "hero.title": "Stylized Asset Forge",
    "hero.subtitle": "Icons, sprites and characters for games — in one style, in one click. Plug your own API key and create without limits.",
    "hero.chip.byok": "BYOK · you only pay for your API",
    "hero.chip.styles": "35+ ready-made styles",
    "hero.chip.local": "Key stays local",

    "filter.all": "All",
    "filter.icons": "Icons & Loot",
    "filter.characters": "Characters",
    "filter.pixel": "Pixel Art",
    "filter.textures": "Textures & Tiles",
    "filter.stickers": "Stickers & UI",
    "filter.horror": "Horror & Dark 2D",

    "step.1.title": "Pick a style",
    "step.2.title": "Describe what to draw",
    "step.2.hint": "Describe the subject in 1–2 words — the detailed prompt is added automatically",
    "step.3.title": "Generate",

    "input.prompt.placeholder": "e.g. rusty key",

    "btn.generate": "Generate",
    "btn.generate.loading": "Generating…",
    "btn.batch": "Batch ×4 (Pro)",
    "opt.transparent": "Remove background (Pro)",
    "opt.watermark": "Watermark (Free only)",

    "info.security.title": "Your key stays with you",
    "info.security.body": "The API key is stored only in your browser (localStorage). We never send it to our servers.",

    "result.title": "Result",
    "result.placeholder": "Pick a style and describe a subject — the result will appear here",
    "btn.save": "Save to library",
    "btn.download": "Download PNG",
    "result.generating": "Generating…",

    "auth.signin.title": "Sign in",
    "auth.signup.title": "Sign up",
    "auth.email": "Email",
    "auth.password": "Password",
    "auth.password.hint": "min. 6 characters",
    "auth.submit.signin": "Sign in",
    "auth.submit.signup": "Sign up",
    "auth.switch.toSignup": "No account?",
    "auth.switch.toSignin": "Already have an account?",
    "auth.switch.signup": "Sign up",
    "auth.switch.signin": "Sign in",
    "auth.demo.hint": "Demo mode: if Supabase is not configured, you can generate without sign-in — but the library won't be saved.",

    "settings.title": "Settings",
    "settings.provider": "API provider",
    "settings.apikey": "Your API key",
    "settings.size": "Image size",
    "settings.save": "Save",
    "settings.size.512": "512×512 — fast",
    "settings.size.768": "768×768 — balanced",
    "settings.size.1024": "1024×1024 — quality",
    "settings.apikey.hint": "The key is stored only in this browser's localStorage. It never leaves to the SpriteCraft server.",
    "settings.hint.title": "How to get a free key",
    "settings.hint.gemini": "Google AI Studio — Gemini API",
    "settings.hint.gemini.desc": "Free key in 30 seconds, no credit card. 1500 requests/day.",
    "settings.hint.hf": "Hugging Face — FLUX.1 / SDXL",
    "settings.hint.hf.desc": "Free Access token in 30 seconds. Access to FLUX.1-schnell and Stable Diffusion XL.",
    "settings.hint.getkey": "Get key",

    "pro.title": "Pro access",
    "pro.price.note": "/ forever · one-time payment",
    "pro.locked.style": "Style",
    "pro.f1": "30+ professional styles",
    "pro.f2": "Batch generation ×4 in one style",
    "pro.f3": "Background removal in browser (canvas)",
    "pro.f4": "Download without watermark",
    "pro.f5": "Save to local library",
    "pro.f6": "Support for new styles (toggle without update)",
    "pro.pay.crypto": "Pay in USDT",
    "pro.pay.tribute": "Tribute / Boosty",
    "pro.pay.hint": "After payment, message us — we'll activate Pro manually. Temporary scheme without a merchant account.",

    "collection.title": "My library",
    "collection.empty": "Nothing here yet. Generate an asset and click Save.",
    "collection.clear": "Clear",

    "toast.select.style": "Pick a style",
    "toast.enter.prompt": "Describe what to draw",
    "toast.saved": "Saved to library",
    "toast.download.start": "Download started",
    "toast.settings.saved": "Settings saved",
    "toast.welcome": "Welcome!",
    "toast.confirm.email": "Confirm your email and sign in",
    "toast.signout": "Signed out",
    "toast.pro.test": "Pro mode on (test)",
    "toast.demo.signin": "Demo mode: Supabase not configured. See README to enable sign-in.",
    "toast.demo.signup": "Demo mode: sign-up disabled. Configure Supabase.",
    "toast.demo.signin.disabled": "Demo mode: sign-in disabled. Configure Supabase.",
    "toast.bg.removed": "Background removed",
    "toast.bg.failed": "Failed to remove background",
    "toast.cors.failed": "Couldn't process image (CORS). Downloading as is.",
    "toast.presets.empty": "presets table is empty. Using demo set.",
    "toast.presets.load.failed": "Couldn't load styles from Supabase. Using demo.",
    "toast.init.failed": "Couldn't start the app. See console.",
    "toast.payment.crypto.soon": "USDT coming soon. Message us for early access.",
    "toast.payment.tribute.soon": "Tribute/Boosty coming soon.",

    "footer.note": "All generations run directly between your browser and the chosen API provider.",
    "footer.source": "Source",
    "footer.docs": "Docs",
  },
};

const LANG_KEY = "spritecraft.lang";

let currentLang = "ru";

export function getLang() { return currentLang; }

export function setLang(lang) {
  if (!STRINGS[lang]) return;
  currentLang = lang;
  try { localStorage.setItem(LANG_KEY, lang); } catch {}
  document.documentElement.lang = lang;
  applyTranslations();
}

export function initLang() {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved && STRINGS[saved]) currentLang = saved;
  } catch {}
  document.documentElement.lang = currentLang;
}

export function t(key, lang = currentLang) {
  const table = STRINGS[lang] || STRINGS.ru;
  return table[key] ?? STRINGS.ru[key] ?? key;
}

export function applyTranslations(root = document) {
  const nodes = root.querySelectorAll("[data-i18n]");
  nodes.forEach((n) => {
    const key = n.getAttribute("data-i18n");
    if (!key) return;
    n.textContent = t(key);
  });
  const ph = root.querySelectorAll("[data-i18n-ph]");
  ph.forEach((n) => {
    const k = n.getAttribute("data-i18n-ph");
    if (k) n.setAttribute("placeholder", t(k));
  });
  const tt = root.querySelectorAll("[data-i18n-title]");
  tt.forEach((n) => {
    const k = n.getAttribute("data-i18n-title");
    if (k) n.setAttribute("title", t(k));
  });
  document.dispatchEvent(new CustomEvent("langchange", { detail: currentLang }));
}

export function pluralRu(n, one, few, many) {
  const m = n % 10, mm = n % 100;
  if (mm >= 11 && mm <= 14) return many;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return few;
  return many;
}
