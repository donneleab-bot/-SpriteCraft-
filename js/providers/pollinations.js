/* ============================================================
 * Pollinations.ai — бесплатный провайдер без ключа (BACKUP).
 *
 * НЕ рекомендуется как дефолтный: на бесплатном тире
 * жёсткий rate-limit (1 изображение / 45 сек на IP) и частые
 * 402/429 ошибки при длинных промптах.
 *
 * Используй, если хочешь попробовать без регистрации.
 * Для стабильной генерации переключи провайдера на
 * HuggingFace (FLUX.1-schnell) или Gemini в Настройках.
 * ============================================================ */

const MAX_ATTEMPTS = 3;
const REFERER = "spritecraft.app";

export async function generate({ prompt, size, config }) {
  const endpoint = config.endpoint;
  const shortPrompt = buildShortPrompt(prompt);
  const safePrompt = encodeURIComponent(shortPrompt).replace(/[!'()*]/g, (c) =>
    "%" + c.charCodeAt(0).toString(16).toUpperCase()
  );

  let lastErr = null;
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
      lastErr = new Error(`Pollinations HTTP ${res.status}`);
      if (res.status === 402 || res.status === 404) break;
      const retryAfter = parseRetryAfter(res.headers.get("retry-after"));
      if (attempt < MAX_ATTEMPTS - 1) await sleep(retryAfter || 8000);
    } catch (e) {
      lastErr = e;
      if (attempt < MAX_ATTEMPTS - 1) await sleep(8000);
    }
  }
  throw lastErr ||
    new Error(
      "Pollinations недоступен (free limit). Переключи провайдера на HuggingFace или Gemini в Настройках."
    );
}

function parseRetryAfter(val) {
  if (!val) return 0;
  const n = Number(val);
  if (!isNaN(n) && n > 0) return n * 1000 + 500;
  return 0;
}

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
      ok ? resolve() : reject(new Error("Pollinations: image failed to load"));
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
