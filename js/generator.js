/* ============================================================
 * Generator v2.0 — оркестратор генерации ассета.
 * Поддержка HuggingFace (default), Gemini, OpenAI, Pollinations.
 * ============================================================ */

import { CONFIG } from "./config.js";
import { presets, ProLockedError } from "./presets.js";
import { auth } from "./auth.js";
import { imageToDataUrl, toast } from "./utils.js";
import * as huggingface from "./providers/huggingface.js";
import * as gemini from "./providers/gemini.js";
import * as openai from "./providers/openai.js";
import * as pollinations from "./providers/pollinations.js";
import * as stability from "./providers/stability.js";
import * as watermark from "./watermark.js";
import { removeBackground } from "./bg-remover.js";
import { t } from "./i18n.js";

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

const PROVIDER_MODULES = { huggingface, gemini, openai, pollinations, stability };

export async function generate({ styleId, userPrompt, override }) {
  const settings = { ...getSettings(), ...(override || {}) };
  const preset = presets.byId(styleId);
  if (!preset) throw new Error("Стиль не выбран.");
  const systemPrompt = await presets.unlock(styleId);
  const fullPrompt = composePrompt(systemPrompt, userPrompt);

  const providerName = settings.provider;
  const providerConf = CONFIG.PROVIDERS[providerName];
  if (!providerConf) throw new Error(`Неизвестный провайдер: ${providerName}`);
  if (providerConf.enabled === false) {
    throw new Error("Этот провайдер скоро появится. Выбери HuggingFace / Gemini / OpenAI.");
  }
  const provider = PROVIDER_MODULES[providerName];
  if (!provider) throw new Error(`Модуль провайдера не найден: ${providerName}`);

  const result = await provider.generate({
    prompt: fullPrompt,
    size: Number(settings.imageSize || 1024),
    apiKey: settings.apiKey,
    config: providerConf,
    model: settings.hfModel,
  });

  let dataUrl = result.url;
  if (result.format === "url" && !dataUrl.startsWith("data:")) {
    try {
      dataUrl = await imageToDataUrl(dataUrl);
    } catch (e) {
      toast(t("toast.cors.failed"), "info");
    }
  }

  const isPro = auth.isPro();
  if (settings.removeBg && isPro && dataUrl.startsWith("data:")) {
    try {
      dataUrl = await removeBackground(dataUrl);
      toast(t("toast.bg.removed"), "success", 2000);
    } catch (e) {
      toast(t("toast.bg.failed") + ": " + e.message, "error");
    }
  } else if (!isPro && settings.watermark !== false && dataUrl.startsWith("data:")) {
    try {
      dataUrl = await watermark.apply(dataUrl);
    } catch (e) {
      console.warn("watermark failed", e);
    }
  }

  return {
    dataUrl,
    prompt: userPrompt,
    fullPrompt,
    styleId: preset.id,
    styleTitle: presets.titleOf(preset),
  };
}

export async function generateBatch({ styleId, userPrompt, onItem }) {
  const count = 4;
  const results = new Array(count).fill(null);

  const run = async (i) => {
    const r = await generate({ styleId, userPrompt, override: { _seed: i } });
    results[i] = r;
    if (onItem) onItem(i, r);
  };

  for (let i = 0; i < count; i++) {
    try {
      await run(i);
    } catch (e) {
      results[i] = { error: e.message };
      if (onItem) onItem(i, null, e);
    }
    if (i < count - 1) await sleep(1200);
  }
  return results;
}

function composePrompt(system, user) {
  if (!system) return user;
  return `${system}\n\nSubject: ${user.trim()}.`;
}

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

export { ProLockedError };
