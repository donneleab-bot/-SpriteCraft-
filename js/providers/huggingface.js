/* ============================================================
 * Hugging Face Inference API — бесплатный провайдер BYOK.
 *
 * Получить бесплатный токен (Access, тип "Read"):
 *   https://huggingface.co/settings/tokens — 30 секунд, без карты.
 *
 * Поддерживаемые модели:
 *   - black-forest-labs/FLUX.1-schnell     (по умолчанию, быстро)
 *   - stabilityai/stable-diffusion-xl-base-1.0   (SDXL, качество)
 *
 * Запрос:
 *   POST https://router.huggingface.co/hf-inference/models/{model}
 *   Headers: Authorization: Bearer {hf_xxx}
 *   Body: { inputs: "<prompt>", parameters: { width, height, num_inference_steps } }
 * Ответ: image/png (binary blob)
 *
 * Замечание по CORS: Hugging Face Inference API поддерживает CORS.
 * Если конкретная модель «cold start» — отвечает 503, ждём и ретраим.
 * ============================================================ */

const MAX_ATTEMPTS = 4;
const RETRY_DELAYS_MS = [3000, 8000, 15000, 25000];

export async function generate({ prompt, size, apiKey, config, model }) {
  if (!apiKey) {
    throw new Error(
      "Нужен Hugging Face Access-токен. Получи бесплатно за 30 сек на huggingface.co/settings/tokens (см. Настройки)."
    );
  }
  const useModel = model || config.defaultModel || "black-forest-labs/FLUX.1-schnell";
  const endpoint = `https://router.huggingface.co/hf-inference/models/${useModel}`;

  const isFlux = useModel.toLowerCase().includes("flux");
  const body = {
    inputs: prompt,
    parameters: {
      width: Number(size),
      height: Number(size),
      ...(isFlux ? { num_inference_steps: 4, guidance_scale: 0 } : {}),
    },
    options: { wait_for_model: true },
  };

  let lastErr = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
          "x-wait-for-model": "true",
        },
        body: JSON.stringify(body),
      });

      const ct = res.headers.get("content-type") || "";
      if (res.ok && (ct.startsWith("image/") || ct.startsWith("application/octet-stream"))) {
        const blob = await res.blob();
        const dataUrl = await blobToDataUrl(blob);
        return { url: dataUrl, format: "url" };
      }

      if (res.status === 503) {
        lastErr = new Error("HuggingFace: модель прогревается, подожди немного…");
      } else {
        let msg;
        try {
          const err = await res.json();
          msg = err?.error || JSON.stringify(err);
        } catch {
          msg = `HTTP ${res.status}`;
        }
        if (res.status === 401 || res.status === 403) {
          throw new Error(`HuggingFace: неверный токен (HTTP ${res.status}). Проверь Access-токен в Настройках.`);
        }
        lastErr = new Error(`HuggingFace: ${msg}`);
      }
    } catch (e) {
      lastErr = e;
    }
    if (attempt < MAX_ATTEMPTS - 1) {
      await sleep(RETRY_DELAYS_MS[attempt] ?? 25000);
    }
  }
  throw lastErr || new Error("HuggingFace: не удалось получить изображение");
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Не удалось прочитать blob"));
    reader.readAsDataURL(blob);
  });
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}
