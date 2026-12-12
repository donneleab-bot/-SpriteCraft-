/* ============================================================
 * OpenAI Images API (gpt-image-1).
 *
 * Документация: https://platform.openai.com/docs/api-reference/images
 *
 * Замечание: OpenAI официально не рекомендует дергать API из браузера
 * (ключ виден в Network). Для публичного сервиса используй
 * собственный короткий прокси (Cloudflare Worker / Vercel Edge
 * Function). В рамках BYOK-демо ключ остаётся у пользователя.
 *
 * Возвращает base64 PNG.
 * ============================================================ */

export async function generate({ prompt, size, apiKey, config }) {
  if (!apiKey) throw new Error("Нужен OpenAI API-ключ. Открой Настройки.");

  const model = "gpt-image-1"; // можно заменить на "dall-e-3"
  const body = {
    model,
    prompt,
    n: 1,
    size: `${size}x${size}`,
  };

  const res = await fetch(config.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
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
    throw new Error(`OpenAI: ${msg}`);
  }

  const data = await res.json();
  const item = data?.data?.[0];
  if (!item) throw new Error("OpenAI: пустой ответ");
  if (item.b64_json) {
    return { url: `data:image/png;base64,${item.b64_json}`, format: "url" };
  }
  if (item.url) {
    return { url: item.url, format: "url" };
  }
  throw new Error("OpenAI: нет ни b64_json, ни url");
}
