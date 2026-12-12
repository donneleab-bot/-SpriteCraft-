/* ============================================================
 * SpriteCraft — главный контроллер.
 * Связывает UI с модулями auth / presets / generator / collection.
 *
 * Запускается в двух режимах:
 *   - DEMO_MODE: пресеты из demo-presets.js, вход отключён.
 *   - PROD: всё из Supabase.
 *
 * Сборка: один ES-модуль, грузится через <script type="module">.
 * ============================================================ */

import { CONFIG, DEMO_MODE } from "./config.js";
import {
  $, $$, on, toast, openModal, closeModal,
  downloadDataUrl, imageToDataUrl, initials,
} from "./utils.js";
import { auth } from "./auth.js";
import { presets, ProLockedError } from "./presets.js";
import { generate, generateBatch, getSettings, saveSettings, ProLockedError as GenProErr } from "./generator.js";
import { collection } from "./collection.js";

// ----------------------------------------------------------------
// DOM refs
// ----------------------------------------------------------------
const els = {
  presetGrid:        $("#presetGrid"),
  promptInput:       $("#promptInput"),
  generateBtn:       $("#generateBtn"),
  batchBtn:          $("#batchBtn"),
  transparentBg:     $("#transparentBg"),
  watermarkToggle:   $("#watermarkToggle"),

  resultCanvas:      $("#resultCanvas"),
  resultPlaceholder: $("#resultPlaceholder"),
  resultSpinner:     $("#resultSpinner"),
  resultImage:       $("#resultImage"),
  resultActions:     $("#resultActions"),
  resultMeta:        $("#resultMeta"),
  resultStyle:       $("#resultStyle"),
  resultPrompt:      $("#resultPrompt"),
  resultError:       $("#resultError"),
  resultErrorText:   $("#resultErrorText"),
  resultBatch:       $("#resultBatch"),
  batchItems:        $$(".batch-item"),

  downloadBtn:       $("#downloadBtn"),
  saveToCollectionBtn: $("#saveToCollectionBtn"),

  // header / modals
  signInBtn:         $("#signInBtn"),
  authArea:          $("#authArea"),
  settingsBtn:       $("#settingsBtn"),
  collectionBtn:     $("#collectionBtn"),
  collectionBadge:   $("#collectionBadge"),

  authModal:         $("#authModal"),
  authModalTitle:    $("#authModalTitle"),
  authForm:          $("#authForm"),
  authEmail:         $("#authEmail"),
  authPassword:      $("#authPassword"),
  authError:         $("#authError"),
  authSubmit:        $("#authSubmit"),
  authSwitch:        $("#authSwitch"),
  authSwitchText:    $("#authSwitchText"),

  settingsModal:      $("#settingsModal"),
  providerSelect:     $("#providerSelect"),
  apiKeyInput:        $("#apiKeyInput"),
  apiKeyGroup:        $("#apiKeyGroup"),
  imageSizeSelect:   $("#imageSizeSelect"),
  saveSettingsBtn:    $("#saveSettingsBtn"),
  toggleKeyVisibility: $("#toggleKeyVisibility"),

  proModal:          $("#proModal"),
  proStyleName:      $("#proStyleName"),
  payCryptoBtn:      $("#payCryptoBtn"),
  payTributeBtn:     $("#payTributeBtn"),

  collectionModal:   $("#collectionModal"),
  collectionGrid:    $("#collectionGrid"),
  collectionCount:   $("#collectionCount"),
  clearCollectionBtn:$("#clearCollectionBtn"),
};

let authMode = "signin"; // "signin" | "signup"
let lastResult = null;   // { dataUrl, styleTitle, prompt, styleId }
let batchResults = [];  // для пакетной генерации

// ----------------------------------------------------------------
// INIT
// ----------------------------------------------------------------
async function init() {
  // 1. Settings → UI
  const s = getSettings();
  els.providerSelect.value = s.provider in CONFIG.PROVIDERS ? s.provider : "pollinations";
  els.imageSizeSelect.value = String(s.imageSize || 1024);
  els.apiKeyInput.value = s.apiKey || "";
  updateApiKeyVisibility();

  // 2. Auth init
  await auth.init();
  renderAuth();

  // 3. Пресеты
  on(presets, "loaded", renderPresets);
  await presets.load();

  // 4. Коллекция
  updateCollectionBadge();
  on(collection, "change", updateCollectionBadge);
  renderCollection();

  // 5. Подписки
  bindEvents();
}

// ----------------------------------------------------------------
// AUTH UI
// ----------------------------------------------------------------
function renderAuth() {
  const user = auth.getUser();
  if (!user) {
    els.signInBtn.style.display = "";
    els.signInBtn.textContent = "Войти";
    // убираем chip если есть
    const chip = els.authArea.querySelector(".user-chip");
    if (chip) chip.remove();
    return;
  }
  els.signInBtn.style.display = "none";
  const chip = document.createElement("div");
  chip.className = "user-chip";
  chip.innerHTML = `
    <span class="avatar">${initials(user.email)}</span>
    <span class="user-email">${escapeHtml(user.email)}</span>
    ${user.is_pro ? '<span class="pro-tag">PRO</span>' : ""}
  `;
  // chip — кликабельный: открывает меню signOut
  chip.style.cursor = "pointer";
  chip.title = "Нажми, чтобы выйти";
  on(chip, "click", async () => {
    if (confirm("Выйти из аккаунта?")) {
      await auth.signOut();
      toast("Вы вышли", "info");
    }
  });
  // удаляем старый chip
  const old = els.authArea.querySelector(".user-chip");
  if (old) old.remove();
  els.authArea.appendChild(chip);

  // Обновим доступность Pro-фишек
  refreshProUi();
}

// ----------------------------------------------------------------
// PRESETS UI
// ----------------------------------------------------------------
function renderPresets(list) {
  if (!list.length) {
    els.presetGrid.innerHTML = '<div class="preset-grid-loading">Стили не найдены</div>';
    return;
  }
  els.presetGrid.innerHTML = "";
  for (const p of list) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "preset-card";
    card.dataset.id = p.id;
    const locked = !presets.isAccessible(p.id);
    if (locked) card.classList.add("locked");

    const thumb = document.createElement("div");
    thumb.className = "preset-thumb";
    if (p.preview_url) {
      thumb.style.backgroundImage = `url("${p.preview_url}")`;
      thumb.style.backgroundSize = "cover";
    } else {
      const fallback = document.createElement("div");
      fallback.className = "preset-thumb-fallback";
      fallback.textContent = "✦";
      thumb.appendChild(fallback);
    }
    const title = document.createElement("div");
    title.className = "preset-title";
    title.textContent = p.title;
    card.appendChild(thumb);
    card.appendChild(title);

    if (locked) {
      const badge = document.createElement("div");
      badge.className = "preset-lock";
      badge.textContent = "PRO";
      card.appendChild(badge);
    } else if (p.is_free) {
      const badge = document.createElement("div");
      badge.className = "preset-free";
      badge.textContent = "FREE";
      card.appendChild(badge);
    }

    on(card, "click", () => onPresetClick(p));
    els.presetGrid.appendChild(card);
  }
}

async function onPresetClick(preset) {
  const locked = !presets.isAccessible(preset.id);
  if (locked) {
    openProModal(preset);
    return;
  }
  // Снимаем выделение со всех, ставим на текущий
  $$(".preset-card", els.presetGrid).forEach((c) =>
    c.classList.toggle("selected", c.dataset.id === preset.id)
  );
  presets.select(preset.id);
  refreshGenerateBtn();
}

function openProModal(preset) {
  els.proStyleName.textContent = preset?.title || "—";
  openModal("proModal");
}

// ----------------------------------------------------------------
// GENERATE
// ----------------------------------------------------------------
function refreshGenerateBtn() {
  const sel = presets.selected();
  const prompt = els.promptInput.value.trim();
  els.generateBtn.disabled = !sel || !prompt;
  els.batchBtn.disabled = !sel || !prompt || !auth.isPro();
  els.transparentBg.disabled = !auth.isPro();
}

async function onGenerateClick() {
  const sel = presets.selected();
  if (!sel) { toast("Выбери стиль", "info"); return; }
  const userPrompt = els.promptInput.value.trim();
  if (!userPrompt) { toast("Опиши, что нарисовать", "info"); return; }

  setGenerating(true);
  hideError();
  hideBatch();
  showSpinner(true);

  try {
    const result = await generate({ styleId: sel.id, userPrompt });
    lastResult = result;
    renderResult(result);
  } catch (e) {
    if (e instanceof GenProErr || e instanceof ProLockedError) {
      openProModal(sel);
    } else {
      showError(e.message || String(e));
      toast("Ошибка генерации: " + (e.message || e), "error");
    }
  } finally {
    setGenerating(false);
    showSpinner(false);
  }
}

async function onBatchClick() {
  const sel = presets.selected();
  if (!sel) { toast("Выбери стиль", "info"); return; }
  const userPrompt = els.promptInput.value.trim();
  if (!userPrompt) return;
  if (!auth.isPro()) { openProModal(sel); return; }

  setGenerating(true);
  hideError();
  els.resultImage.hidden = true;
  els.resultPlaceholder.hidden = true;
  showSpinner(true);

  // показываем batch grid
  els.resultBatch.hidden = false;
  batchResults = new Array(4).fill(null);
  els.batchItems.forEach((el, i) => {
    el.classList.add("loading");
    el.classList.remove("active");
    el.style.backgroundImage = "";
  });
  els.batchItems[0].classList.add("active");

  try {
    await generateBatch({
      styleId: sel.id,
      userPrompt,
      onItem: (i, r, err) => {
        const el = els.batchItems[i];
        el.classList.remove("loading");
        if (r) {
          batchResults[i] = r;
          el.style.backgroundImage = `url("${r.dataUrl}")`;
        } else if (err) {
          el.style.backgroundImage = "";
          el.title = err.message;
        }
      },
    });
    // выберем первый успешный
    const firstOk = batchResults.findIndex((r) => r && !r.error);
    if (firstOk >= 0) {
      selectBatch(firstOk);
    }
  } catch (e) {
    showError(e.message || String(e));
  } finally {
    setGenerating(false);
    showSpinner(false);
  }
}

function selectBatch(i) {
  els.batchItems.forEach((el, j) =>
    el.classList.toggle("active", j === i)
  );
  const r = batchResults[i];
  if (r && !r.error) {
    lastResult = r;
    renderResult(r, { keepBatch: true });
  }
}

// ----------------------------------------------------------------
// RESULT RENDERING
// ----------------------------------------------------------------
function renderResult(result, opts = {}) {
  els.resultImage.src = result.dataUrl;
  els.resultImage.hidden = false;
  els.resultPlaceholder.hidden = true;
  els.resultActions.hidden = false;
  els.resultMeta.hidden = false;
  els.resultStyle.textContent = result.styleTitle;
  els.resultPrompt.textContent = result.prompt;
  els.resultPrompt.title = result.prompt;
  if (!opts.keepBatch) {
    els.resultBatch.hidden = true;
  }
}

function showSpinner(show) {
  els.resultSpinner.hidden = !show;
  if (show) {
    els.resultImage.hidden = true;
    els.resultPlaceholder.hidden = true;
  }
}

function setGenerating(isOn) {
  els.generateBtn.disabled = isOn || !presets.selected() || !els.promptInput.value.trim();
  els.generateBtn.querySelector(".btn-generate-text").textContent = isOn
    ? "Генерация…"
    : "Сгенерировать";
  els.batchBtn.disabled = isOn || !auth.isPro() || !presets.selected() || !els.promptInput.value.trim();
  document.body.style.cursor = isOn ? "progress" : "";
}

function hideBatch() {
  els.resultBatch.hidden = true;
  els.batchItems.forEach((el) => {
    el.classList.remove("loading", "active");
    el.style.backgroundImage = "";
  });
  batchResults = [];
}

function showError(msg) {
  els.resultError.hidden = false;
  els.resultErrorText.textContent = msg;
}
function hideError() {
  els.resultError.hidden = true;
  els.resultErrorText.textContent = "";
}

// ----------------------------------------------------------------
// DOWNLOAD + COLLECTION
// ----------------------------------------------------------------
async function onDownload() {
  if (!lastResult?.dataUrl) return;
  const fname = `spritecraft_${slugify(lastResult.styleTitle)}_${slugify(lastResult.prompt)}.png`;
  downloadDataUrl(lastResult.dataUrl, fname);
  toast("Скачивание началось", "success", 2000);
}

function onSaveToCollection() {
  if (!lastResult?.dataUrl) return;
  collection.add({
    dataUrl: lastResult.dataUrl,
    styleId: lastResult.styleId,
    styleTitle: lastResult.styleTitle,
    prompt: lastResult.prompt,
  });
  toast("Сохранено в коллекцию", "success", 2000);
  renderCollection();
}

function updateCollectionBadge() {
  const c = collection.count();
  els.collectionBadge.hidden = c === 0;
  els.collectionBadge.textContent = String(c);
}

function renderCollection() {
  const items = collection.list();
  els.collectionCount.textContent = `${items.length} ассет${plural(items.length, "", "а", "ов")}`;
  els.collectionGrid.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "collection-empty";
    empty.textContent = "Пока пусто. Сгенерируй ассет и нажми «Сохранить».";
    els.collectionGrid.appendChild(empty);
    return;
  }
  for (const item of items) {
    const div = document.createElement("div");
    div.className = "collection-item";
    div.style.backgroundImage = `url("${item.dataUrl}")`;
    div.title = `${item.styleTitle} — ${item.prompt}`;
    div.innerHTML = `
      <button class="collection-item-del" title="Удалить">×</button>
      <div class="collection-item-meta">
        <strong>${escapeHtml(item.styleTitle)}</strong><br/>
        ${escapeHtml(item.prompt)}
      </div>
    `;
    on(div, "click", (e) => {
      if (e.target.classList.contains("collection-item-del")) {
        e.stopPropagation();
        collection.remove(item.id);
        renderCollection();
        return;
      }
      // Показать в result area
      lastResult = {
        dataUrl: item.dataUrl,
        styleId: item.styleId,
        styleTitle: item.styleTitle,
        prompt: item.prompt,
      };
      renderResult(lastResult);
      closeModal("collectionModal");
    });
    els.collectionGrid.appendChild(div);
  }
}

function onClearCollection() {
  if (!confirm("Удалить все ассеты из коллекции?")) return;
  collection.clear();
  renderCollection();
}

// ----------------------------------------------------------------
// SETTINGS
// ----------------------------------------------------------------
function updateApiKeyVisibility() {
  const provider = els.providerSelect.value;
  const needsKey = CONFIG.PROVIDERS[provider]?.needsKey;
  els.apiKeyGroup.style.display = needsKey ? "" : "none";
}

function onSaveSettings() {
  const settings = {
    provider: els.providerSelect.value,
    apiKey: els.apiKeyInput.value.trim(),
    imageSize: Number(els.imageSizeSelect.value),
  };
  saveSettings(settings);
  closeModal("settingsModal");
  toast("Настройки сохранены", "success");
  refreshGenerateBtn();
}

// ----------------------------------------------------------------
// AUTH MODAL
// ----------------------------------------------------------------
function switchAuthMode() {
  authMode = authMode === "signin" ? "signup" : "signin";
  els.authModalTitle.textContent = authMode === "signin" ? "Вход" : "Регистрация";
  els.authSubmit.textContent = authMode === "signin" ? "Войти" : "Зарегистрироваться";
  els.authSwitchText.textContent = authMode === "signin" ? "Нет аккаунта?" : "Уже есть аккаунт?";
  els.authSwitch.textContent = authMode === "signin" ? "Зарегистрироваться" : "Войти";
}

async function onAuthSubmit(e) {
  e.preventDefault();
  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;
  els.authError.hidden = true;
  els.authSubmit.disabled = true;
  els.authSubmit.textContent = "Подождите…";
  try {
    if (authMode === "signin") {
      await auth.signIn(email, password);
      toast("Добро пожаловать!", "success");
    } else {
      await auth.signUp(email, password);
      toast("Подтверди email и войди", "info");
    }
    closeModal("authModal");
    renderAuth();
  } catch (err) {
    els.authError.textContent = err?.message || "Ошибка";
    els.authError.hidden = false;
  } finally {
    els.authSubmit.disabled = false;
    els.authSubmit.textContent = authMode === "signin" ? "Войти" : "Зарегистрироваться";
  }
}

// ----------------------------------------------------------------
// PRO MODAL PAYMENT
// ----------------------------------------------------------------
function onPayCrypto() {
  const url = CONFIG.PRO.PAY_CRYPTO_URL;
  if (url) {
    window.open(url, "_blank", "noopener");
  } else {
    toast("Скоро подключим USDT. Напиши нам для ранней активации.", "info", 5000);
    window.open(CONFIG.PRO.CONTACT_URL, "_blank", "noopener");
  }
}
function onPayTribute() {
  const url = CONFIG.PRO.PAY_TRIBUTE_URL;
  if (url) {
    window.open(url, "_blank", "noopener");
  } else {
    toast("Скоро подключим Tribute/Boosty.", "info", 5000);
    window.open(CONFIG.PRO.CONTACT_URL, "_blank", "noopener");
  }
}

// ----------------------------------------------------------------
// PRO UI
// ----------------------------------------------------------------
function refreshProUi() {
  const isPro = auth.isPro();
  els.batchBtn.disabled = !presets.selected() || !els.promptInput.value.trim() || !isPro;
  els.transparentBg.disabled = !isPro;
  if (isPro) {
    els.transparentBg.parentElement?.querySelector("span")?.classList.remove("dim");
  }
  // Перерисуем замки на пресетах
  $$(".preset-card", els.presetGrid).forEach((card) => {
    const id = card.dataset.id;
    const p = presets.byId(id);
    if (!p) return;
    const locked = !presets.isAccessible(id);
    card.classList.toggle("locked", locked);
    const lock = card.querySelector(".preset-lock");
    const free = card.querySelector(".preset-free");
    if (locked && !lock) {
      const b = document.createElement("div");
      b.className = "preset-lock";
      b.textContent = "PRO";
      card.appendChild(b);
    }
    if (!locked && lock) {
      lock.remove();
      if (p.is_free && !free) {
        const f = document.createElement("div");
        f.className = "preset-free";
        f.textContent = "FREE";
        card.appendChild(f);
      }
    }
  });
}

// ----------------------------------------------------------------
// EVENTS
// ----------------------------------------------------------------
function bindEvents() {
  on(els.promptInput, "input", refreshGenerateBtn);
  on(els.promptInput, "keydown", (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onGenerateClick();
    }
  });
  on(els.generateBtn, "click", onGenerateClick);
  on(els.batchBtn, "click", onBatchClick);
  on(els.downloadBtn, "click", onDownload);
  on(els.saveToCollectionBtn, "click", onSaveToCollection);

  on(els.settingsBtn, "click", () => openModal("settingsModal"));
  on(els.collectionBtn, "click", () => {
    renderCollection();
    openModal("collectionModal");
  });
  on(els.clearCollectionBtn, "click", onClearCollection);

  on(els.signInBtn, "click", () => {
    if (DEMO_MODE) {
      toast("Demo-режим: Supabase не настроен. См. README, как включить вход.", "info", 5000);
      // Простой шорткат для разработчика: двойной клик по "Войти" включает тестовый Pro
      if (window.__scDevPro) {
        auth.setProForTest();
        renderAuth();
        refreshProUi();
      }
      return;
    }
    authMode = "signin";
    switchAuthMode();
    openModal("authModal");
  });

  on(els.authSwitch, "click", switchAuthMode);
  on(els.authForm, "submit", onAuthSubmit);

  on(els.providerSelect, "change", updateApiKeyVisibility);
  on(els.saveSettingsBtn, "click", onSaveSettings);
  on(els.toggleKeyVisibility, "click", () => {
    els.apiKeyInput.type = els.apiKeyInput.type === "password" ? "text" : "password";
  });

  on(els.payCryptoBtn, "click", onPayCrypto);
  on(els.payTributeBtn, "click", onPayTribute);

  // batch items
  els.batchItems.forEach((el, i) => on(el, "click", () => selectBatch(i)));

  // close on backdrop / [data-close]
  $$(".modal").forEach((modal) => {
    const closeEls = $$("[data-close]", modal);
    closeEls.forEach((el) => on(el, "click", () => closeModal(modal.id)));
  });
  on(document, "keydown", (e) => {
    if (e.key === "Escape") {
      $$(".modal").forEach((m) => closeModal(m.id));
    }
  });

  // auth change → refresh UI
  on(auth, "change", () => {
    renderAuth();
    refreshProUi();
  });

  // dev shortcut
  window.__scDevPro = false;
  console.info(
    "%cSpriteCraft",
    "color:#6366f1;font-weight:bold;font-size:14px",
    "Demo mode:", DEMO_MODE,
    "\nTo test Pro in demo: run `window.__scDevPro = true` then click Sign In."
  );
}

// ----------------------------------------------------------------
// helpers
// ----------------------------------------------------------------
function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
}
function slugify(s) {
  return String(s || "").toLowerCase().trim()
    .replace(/[^a-zа-я0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "asset";
}
function plural(n, one, few, many) {
  const m = n % 10, mm = n % 100;
  if (mm >= 11 && mm <= 14) return many;
  if (m === 1) return one;
  if (m >= 2 && m <= 4) return few;
  return many;
}

// go
init().catch((e) => {
  console.error("SpriteCraft init failed:", e);
  toast("Не удалось запустить приложение. См. консоль.", "error", 8000);
});
