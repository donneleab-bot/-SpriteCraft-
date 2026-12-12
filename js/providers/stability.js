/* ============================================================
 * Stability AI — стабилный image generation endpoint.
 *
 * Заглушка. Stability не разрешает CORS из браузера напрямую,
 * поэтому провайдер временно отключён в CONFIG.PROVIDERS.stability.enabled = false.
 * Для активации понадобится прокси-функция (Cloudflare Worker / Vercel Edge).
 * ============================================================ */

export async function generate(/* opts */) {
  throw new Error(
    "Stability AI требует CORS-прокси. Используй Pollinations или OpenAI, либо настрой прокси (см. README)."
  );
}
