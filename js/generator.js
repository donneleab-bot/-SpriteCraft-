/* ============================================================
 * Generator — главный оркестратор генерации ассета.
 *
 * Поток:
 *   1. presets.unlock(styleId) → systemPrompt
 *      (если Pro-пресет, а юзер не Pro → бросает ProLockedError)
 *   2. Сборка итогового промпта: `${systemPrompt}\n\nSubject: ${userPrompt}`
 *   3. Вызов провайдера (pollinations / openai / gemini / stability)
 *   4. Если free + watermark — накладываем водяной знак
 *   5. Если Pro + transparentBg — удаляем фон
 *   6. Возвращаем итоговый dataURL + meta
 *
 * Settings (persisted in localStorage by app.js):
 *   localStorage["spritecraft.settings"] = {
 *     provider, apiKey, imageSize
 *   }
 * ============================================================ */

import { CONFIG } from "./config.js";
import { presets, ProLockedError } from "./presets.js";
import { auth } from "./auth.js";
import { imageToDataUrl, toast } from "./utils.js";
import * as pollinations from "./providers/pollinations.js";
import * as openai from "./providers/openai.js";
import * as gemini from "./providers/gemini.js";
import * as stability from "./providers/stability.js";
import * as watermark from "./watermark.js";
import { removeBackground } from "./bg-remover.js";

const SETTINGS_KEY = "spritecraft.settings.v1";

export function getSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) return { ...CONFIG.DEFAULTS, ...JSON.parse(raw) };
  } catch {}
  return { ...CONFIG.DEFAULTS };
}

export function saveSettings(s) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
}

const PROVIDER_MODULES = {
  pollinations,
  openai,
  gemini,
  stability,
};

/**
 * Сгенерировать один ассет.
 * @param {Object} o
 * @param {string} o.styleId
 * @param {string} o.userPrompt
 * @param {Object} [o.override]  — переопределение настроек (для batch)
 * @returns {Promise<{ dataUrl: string, prompt: string, styleId: string, styleTitle: string }>}
 */
export async function generate({ styleId, userPrompt, override }) {
  const settings = { ...getSettings(), ...(override || {}) };

  // 1. Разблокируем пресет (получаем system_prompt)
  const preset = presets.byId(styleId);
  if (!preset) throw new Error("Стиль не выбран.");
  const systemPrompt = await presets.unlock(styleId);

  // 2. Сборка промпта
  const fullPrompt = composePrompt(systemPrompt, userPrompt);

  // 3. Находим провайдера
  const providerName = settings.provider;
  const providerConf = CONFIG.PROVIDERS[providerName];
  if (!providerConf) throw new Error(`Неизвестный провайдер: ${providerName}`);
  if (providerConf.enabled === false) {
    throw new Error("Этот провайдер скоро появится. Выбери Pollinations/OpenAI/Gemini.");
  }
  const provider = PROVIDER_MODULES[providerName];
  if (!provider) throw new Error(`Модуль провайдера не найден: ${providerName}`);

  // 4. Вызов провайдера
  const result = await provider.generate({
    prompt: fullPrompt,
    size: Number(settings.imageSize || 1024),
    apiKey: settings.apiKey,
    config: providerConf,
  });

  // 5. Нормализуем в dataUrl (через canvas, чтобы решить CORS и подготовить post-processing)
  let dataUrl = result.url;
  if (result.format === "url" && !dataUrl.startsWith("data:")) {
    try {
      dataUrl = await imageToDataUrl(dataUrl);
    } catch (e) {
      // Pollinations отдаёт картинку напрямую и через crossOrigin = "anonymous" — должно работать.
      // Если не вышло — оставляем как есть, но post-processing не запустится.
      toast("Не удалось обработать изображение (CORS). Скачиваю как есть.", "info");
    }
  }

  // 6. Post-processing: watermark (Free) / remove bg (Pro)
  const isPro = auth.isPro();
  if (settings.removeBg && isPro && dataUrl.startsWith("data:")) {
    try {
      dataUrl = await removeBackground(dataUrl);
      toast("Фон удалён", "success", 2000);
    } catch (e) {
      toast("Не удалось удалить фон: " + e.message, "error");
    }
  } else if (!isPro && settings.watermark !== false && dataUrl.startsWith("data:")) {
    try {
      dataUrl = await watermark.apply(dataUrl);
    } catch (e) {
      // не критично
      console.warn("watermark failed", e);
    }
  }

  return {
    dataUrl,
    prompt: userPrompt,
    fullPrompt,
    styleId: preset.id,
    styleTitle: preset.title,
  };
}

/**
 * Пакетная генерация 4 вариантов.
 * Pollinations не требует ключа и хорошо параллелится —
 * гоняем 4 запроса одновременно.
 * Для OpenAI/Gemini делаем последовательно, чтобы не упереться в rate-limit.
 */
export async function generateBatch({ styleId, userPrompt, onItem }) {
  const settings = getSettings();
  const isFreeProvider = settings.provider === "pollinations";
  const count = 4;
  const results = new Array(count).fill(null);

  const run = async (i) => {
    // меняем seed через override (для Pollinations это уже random в самом модуле)
    const r = await generate({
      styleId,
      userPrompt,
      override: { _seed: i },
    });
    results[i] = r;
    if (onItem) onItem(i, r);
  };

  if (isFreeProvider) {
    await Promise.all(Array.from({ length: count }, (_, i) =>
      run(i).catch((e) => {
        results[i] = { error: e.message };
        if (onItem) onItem(i, null, e);
      })
    ));
  } else {
    for (let i = 0; i < count; i++) {
      try {
        await run(i);
      } catch (e) {
        results[i] = { error: e.message };
        if (onItem) onItem(i, null, e);
      }
    }
  }
  return results;
}

function composePrompt(system, user) {
  if (!system) return user;
  return `${system}\n\nSubject: ${user.trim()}.`;
}

export { ProLockedError };
