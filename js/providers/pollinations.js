/* ============================================================
 * Pollinations.ai — бесплатный провайдер без API-ключа.
 *
 * ВАЖНО: Pollinations free-tier позволяет ~1 изображение в 45
 * секунд на IP. Для надёжной и быстрой генерации рекомендуем
 * добавить бесплатный Google AI Studio API-ключ (Gemini) в
 * Настройках — это откроет генерацию без rate-limit.
 *
 * Что делает этот модуль:
 *   1. Передаёт referrer=spritecraft.app (открывает free доступ)
 *   2. Парсит Retry-After из 429 ответа и ждёт указанное время
 *   3. Если длинный промпт падает с 402 — пробует сокращённую версию
 *   4. До 4 попыток с разумной задержкой
 *
 * Документация: https://pollinations.ai
 * ============================================================ */

const MAX_ATTEMPTS = 4;
const REFERER = "spritecraft.app";

/**
 * @param {Object} opts
 * @param {string} opts.prompt      полный промпт (system + user)
 * @param {number} opts.size        размер изображения (квадрат)
 * @param {Object} opts.config      CONFIG.PROVIDERS.pollinations
 * @returns {Promise<{ url: string, format: "url" }>}
 */
export async function generate({ prompt, size, config }) {
  const endpoint = config.endpoint;

  // Сокращённая версия промпта (если длинный упадёт с 402)
  const shortPrompt = buildShortPrompt(prompt);

  const variants = [
    { prompt: prompt, label: "full" },
    { prompt: shortPrompt, label: "short" },
  ];

  let lastErr = null;
  for (let v = 0; v < variants.length; v++) {
    const { prompt: p, label } = variants[v];
    const safePrompt = encodeURIComponent(p).replace(/[!'()*]/g, (c) =>
      "%" + c.charCodeAt(0).toString(16).toUpperCase()
    );

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
      const seed = Math.floor(Math.random() * 1_000_000);
      const params = new URLSearchParams({
        width: String(size),
        height: String(size),
        nologo: "true",
        seed: String(seed),
        referrer: REFERER,
      });
      const url = `${endpoint}/${safePrompt}?${params}`;

      try {
        const res = await fetch(url, { method: "GET", mode: "cors" });
        const ct = res.headers.get("content-type") || "";
        if (res.ok && ct.startsWith("image/")) {
          await preload(url);
          return { url, format: "url" };
        }

        // Парсим Retry-After — Pollinations отдаёт его при 429
        const retryAfter = parseRetryAfter(res.headers.get("retry-after"));
        const status = res.status;
        lastErr = new Error(`Pollinations HTTP ${status} (${label})`);

        // 402 с FREE_LIMIT — это rate-limit, надо подождать
        if (status === 429 || status === 503) {
          if (attempt < MAX_ATTEMPTS - 1) {
            await sleep(retryAfter || 5000);
          }
          continue;
        }
        // 402 без retry-after — превышение лимита на промпт, переходим к короткому
        if (status === 402) {
          // Если это short-вариант — значит, лимит достигнут, надо ждать
          if (v === 1) {
            if (attempt < MAX_ATTEMPTS - 1) await sleep(retryAfter || 15000);
            continue;
          }
          // long упал — переходим к short
          break;
        }
        // 404 — нет такого промпта, переходим к short
        if (status === 404) break;
      } catch (e) {
        lastErr = e;
      }
      if (attempt < MAX_ATTEMPTS - 1) {
        await sleep(5000);
      }
    }
  }
  throw lastErr ||
    new Error(
      "Pollinations временно недоступен (free limit). Добавь свой API-ключ OpenAI или Gemini в Настройках — генерация станет стабильной и без задержек."
    );
}

function parseRetryAfter(val) {
  if (!val) return 0;
  const n = Number(val);
  if (!isNaN(n) && n > 0) return n * 1000 + 500; // секунды → мс + запас
  // HTTP-date формат
  const t = Date.parse(val);
  if (!isNaN(t)) return Math.max(0, t - Date.now() + 500);
  return 0;
}

/**
 * Сократить промпт до «стиль + subject», если он длинный.
 * «Subject: rusty iron key.» → берём строку после Subject:
 */
function buildShortPrompt(fullPrompt) {
  const subjMatch = fullPrompt.match(/Subject:\s*([^.\n]+)/i);
  const subject = subjMatch ? subjMatch[1].trim() : fullPrompt.split("\n")[0];
  const firstLine = fullPrompt.split("\n")[0].trim();
  const styleKeywords = firstLine.split(/[,.]/)[0].trim();
  return `${styleKeywords}, ${subject}, game asset, high quality`.slice(0, 200);
}

function preload(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    let done = false;
    const finish = (ok) => {
      if (done) return;
      done = true;
      ok ? resolve() : reject(new Error("Pollinations: картинка не загрузилась"));
    };
    img.onload = () => finish(true);
    img.onerror = () => finish(false);
    img.src = url;
    setTimeout(() => finish(false), 90_000);
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
