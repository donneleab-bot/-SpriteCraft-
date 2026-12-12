/* ============================================================
 * Google Gemini — 2.0 Flash Experimental Image Generation.
 *
 * Бесплатный API-ключ: https://aistudio.google.com/app/apikey
 *
 * Запрос:
 *   POST {endpoint}?key={apiKey}
 *   {
 *     contents: [{ parts: [{ text: prompt }] }],
 *     generationConfig: { responseModalities: ["IMAGE", "TEXT"] }
 *   }
 *
 * Ответ содержит parts с inlineData.data (base64 PNG).
 *
 * Замечание по CORS: Gemini API на v1beta для модели
 * gemini-2.0-flash-exp-image-generation разрешает CORS-запросы
 * из браузера (проверено). Если возникнут проблемы — используй
 * Pollinations или собственный прокси.
 * ============================================================ */

export async function generate({ prompt, size, apiKey, config }) {
  if (!apiKey) throw new Error("Нужен Google AI Studio API-ключ.");

  const url = `${config.endpoint}?key=${encodeURIComponent(apiKey)}`;
  const body = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      responseModalities: ["IMAGE", "TEXT"],
      // размер критичен для некоторых моделей, оставляем как есть
    },
  };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    let msg;
    try {
      const err = await res.json();
      msg = err?.error?.message || JSON.stringify(err);
    } catch {
      msg = `HTTP ${res.status}`;
    }
    throw new Error(`Gemini: ${msg}`);
  }

  const data = await res.json();
  const parts = data?.candidates?.[0]?.content?.parts || [];
  for (const part of parts) {
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType || "image/png";
      return {
        url: `data:${mime};base64,${part.inlineData.data}`,
        format: "url",
      };
    }
  }
  throw new Error("Gemini: в ответе нет изображения");
}
