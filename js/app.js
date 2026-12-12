/* ============================================================
 * SpriteCraft — главный контроллер v2.0
 * Поддержка: i18n (RU/EN), фильтр по категориям, BYOK
 * провайдеры (HuggingFace / Gemini / OpenAI / Pollinations).
 * ============================================================ */

import { CONFIG, DEMO_MODE } from "./config.js";
import {
  $, $$, on, toast, openModal, closeModal,
  downloadDataUrl, initials,
} from "./utils.js";
import { auth } from "./auth.js";
import { presets, ProLockedError } from "./presets.js";
import { generate, generateBatch, getSettings, saveSettings, ProLockedError as GenProErr } from "./generator.js";
import { collection } from "./collection.js";
import { initLang, getLang, setLang, applyTranslations, t, pluralRu } from "./i18n.js";

const els = {
  langSwitch:        $("#langSwitch"),
  presetGrid:        $("#presetGrid"),
  categoryBar:       $("#categoryBar"),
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
  keyHintCards:       $$("[data-show-for]"),
  proModal:          $("#proModal"),
  proStyleName:      $("#proStyleName"),
  payCryptoBtn:      $("#payCryptoBtn"),
  payTributeBtn:     $("#payTributeBtn"),
  collectionModal:   $("#collectionModal"),
  collectionGrid:    $("#collectionGrid"),
  collectionCount:   $("#collectionCount"),
  clearCollectionBtn:$("#clearCollectionBtn"),
};

let authMode = "signin";
let lastResult = null;
let batchResults = [];
let currentCategory = "all";

async function init() {
  initLang();
  updateLangButtons();
  applyTranslations();
  on(document, "langchange", () => {
    updateLangButtons();
    renderCategoryBar();
    renderPresets();
    renderAuth();
    renderCollection();
    refreshProUi();
    updateApiKeyVisibility();
  });
  const s = getSettings();
  els.providerSelect.value = s.provider in CONFIG.PROVIDERS ? s.provider : "huggingface";
  els.imageSizeSelect.value = String(s.imageSize || 1024);
  els.apiKeyInput.value = s.apiKey || "";
  updateApiKeyVisibility();
  await auth.init();
  renderAuth();
  on(presets, "loaded", () => {
    renderCategoryBar();
    renderPresets();
  });
  await presets.load();
  updateCollectionBadge();
  on(collection, "change", updateCollectionBadge);
  renderCollection();
  bindEvents();
}

function updateLangButtons() {
  const lang = getLang();
  $$(".lang-btn", els.langSwitch).forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.lang === lang);
  });
}

function bindLanguageSwitch() {
  $$(".lang-btn", els.langSwitch).forEach((btn) => {
    on(btn, "click", () => { setLang(btn.dataset.lang); });
  });
}

function renderAuth() {
  const user = auth.getUser();
  if (!user) {
    els.signInBtn.style.display = "";
    els.signInBtn.textContent = t("nav.signin");
    const chip = els.authArea.querySelector(".user-chip");
    if (chip) chip.remove();
    return;
  }
  els.signInBtn.style.display = "none";
  const old = els.authArea.querySelector(".user-chip");
  if (old) old.remove();
  const chip = document.createElement("div");
  chip.className = "user-chip";
  chip.innerHTML = `<span class="avatar">${initials(user.email)}</span><span class="user-email">${escapeHtml(user.email)}</span>${user.is_pro ? '<span class="pro-tag">PRO</span>' : ""}`;
  chip.style.cursor = "pointer";
  chip.title = "Sign out";
  on(chip, "click", async () => {
    if (confirm(getLang() === "en" ? "Sign out?" : "Выйти из аккаунта?")) {
      await auth.signOut();
      toast(t("toast.signout"), "info");
    }
  });
  els.authArea.appendChild(chip);
  refreshProUi();
}

function renderCategoryBar() {
  const cats = presets.categories();
  els.categoryBar.innerHTML = "";
  for (const c of cats) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "category-pill" + (c.id === currentCategory ? " active" : "");
    btn.dataset.cat = c.id;
    btn.innerHTML = `${escapeHtml(c.label)}<span class="count">${c.count}</span>`;
    on(btn, "click", () => {
      currentCategory = c.id;
      presets.setCategory(c.id);
      $$(".category-pill", els.categoryBar).forEach((b) =>
        b.classList.toggle("active", b.dataset.cat === c.id));
      renderPresets();
    });
    els.categoryBar.appendChild(btn);
  }
}

function renderPresets() {
  const list = presets.list(currentCategory);
  if (!list.length) {
    els.presetGrid.innerHTML = `<div class="preset-grid-loading">—</div>`;
    return;
  }
  els.presetGrid.innerHTML = "";
  const sel = presets.selected();
  for (const p of list) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "preset-card";
    card.dataset.id = p.id;
    const locked = !presets.isAccessible(p.id);
    if (locked) card.classList.add("locked");
    if (sel && sel.id === p.id) card.classList.add("selected");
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
    title.textContent = presets.titleOf(p);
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
  if (locked) { openProModal(preset); return; }
  $$(".preset-card", els.presetGrid).forEach((c) =>
    c.classList.toggle("selected", c.dataset.id === preset.id));
  presets.select(preset.id);
  refreshGenerateBtn();
}

function openProModal(preset) {
  els.proStyleName.textContent = preset ? presets.titleOf(preset) : "—";
  openModal("proModal");
}

function refreshGenerateBtn() {
  const sel = presets.selected();
  const prompt = els.promptInput.value.trim();
  els.generateBtn.disabled = !sel || !prompt;
  els.batchBtn.disabled = !sel || !prompt || !auth.isPro();
  els.transparentBg.disabled = !auth.isPro();
}

async function onGenerateClick() {
  const sel = presets.selected();
  if (!sel) { toast(t("toast.select.style"), "info"); return; }
  const userPrompt = els.promptInput.value.trim();
  if (!userPrompt) { toast(t("toast.enter.prompt"), "info"); return; }
  setGenerating(true); hideError(); hideBatch(); showSpinner(true);
  try {
    const result = await generate({ styleId: sel.id, userPrompt });
    lastResult = result;
    renderResult(result);
  } catch (e) {
    if (e instanceof GenProErr || e instanceof ProLockedError) { openProModal(sel); }
    else { showError(e.message || String(e)); toast(e.message || String(e), "error"); }
  } finally { setGenerating(false); showSpinner(false); }
}

async function onBatchClick() {
  const sel = presets.selected();
  if (!sel) { toast(t("toast.select.style"), "info"); return; }
  const userPrompt = els.promptInput.value.trim();
  if (!userPrompt) return;
  if (!auth.isPro()) { openProModal(sel); return; }
  setGenerating(true); hideError();
  els.resultImage.hidden = true; els.resultPlaceholder.hidden = true; showSpinner(true);
  els.resultBatch.hidden = false;
  batchResults = new Array(4).fill(null);
  els.batchItems.forEach((el) => { el.classList.add("loading"); el.classList.remove("active"); el.style.backgroundImage = ""; });
  els.batchItems[0].classList.add("active");
  try {
    await generateBatch({ styleId: sel.id, userPrompt, onItem: (i, r, err) => {
      const el = els.batchItems[i];
      el.classList.remove("loading");
      if (r) { batchResults[i] = r; el.style.backgroundImage = `url("${r.dataUrl}")`; }
      else if (err) { el.style.backgroundImage = ""; el.title = err.message; }
    }});
    const firstOk = batchResults.findIndex((r) => r && !r.error);
    if (firstOk >= 0) selectBatch(firstOk);
  } catch (e) { showError(e.message || String(e)); }
  finally { setGenerating(false); showSpinner(false); }
}

function selectBatch(i) {
  els.batchItems.forEach((el, j) => el.classList.toggle("active", j === i));
  const r = batchResults[i];
  if (r && !r.error) { lastResult = r; renderResult(r, { keepBatch: true }); }
}

function renderResult(result, opts = {}) {
  els.resultImage.src = result.dataUrl;
  els.resultImage.hidden = false;
  els.resultPlaceholder.hidden = true;
  els.resultActions.hidden = false;
  els.resultMeta.hidden = false;
  els.resultStyle.textContent = result.styleTitle;
  els.resultPrompt.textContent = result.prompt;
  els.resultPrompt.title = result.prompt;
  if (!opts.keepBatch) els.resultBatch.hidden = true;
}

function showSpinner(show) {
  els.resultSpinner.hidden = !show;
  if (show) { els.resultImage.hidden = true; els.resultPlaceholder.hidden = true; }
}

function setGenerating(isOn) {
  const sel = presets.selected();
  const hasPrompt = !!els.promptInput.value.trim();
  els.generateBtn.disabled = isOn || !sel || !hasPrompt;
  els.generateBtn.querySelector(".btn-generate-text").textContent = isOn ? t("btn.generate.loading") : t("btn.generate");
  els.batchBtn.disabled = isOn || !auth.isPro() || !sel || !hasPrompt;
  document.body.style.cursor = isOn ? "progress" : "";
}

function hideBatch() {
  els.resultBatch.hidden = true;
  els.batchItems.forEach((el) => { el.classList.remove("loading", "active"); el.style.backgroundImage = ""; });
  batchResults = [];
}

function showError(msg) { els.resultError.hidden = false; els.resultErrorText.textContent = msg; }
function hideError() { els.resultError.hidden = true; els.resultErrorText.textContent = ""; }

function onDownload() {
  if (!lastResult?.dataUrl) return;
  const fname = `spritecraft_${slugify(lastResult.styleTitle)}_${slugify(lastResult.prompt)}.png`;
  downloadDataUrl(lastResult.dataUrl, fname);
  toast(t("toast.download.start"), "success", 2000);
}

function onSaveToCollection() {
  if (!lastResult?.dataUrl) return;
  collection.add({ dataUrl: lastResult.dataUrl, styleId: lastResult.styleId, styleTitle: lastResult.styleTitle, prompt: lastResult.prompt });
  toast(t("toast.saved"), "success", 2000);
  renderCollection();
}

function updateCollectionBadge() {
  const c = collection.count();
  els.collectionBadge.hidden = c === 0;
  els.collectionBadge.textContent = String(c);
}

function renderCollection() {
  const items = collection.list();
  const lang = getLang();
  const suffix = lang === "ru" ? " " + pluralRu(items.length, "ассет", "ассета", "ассетов") : (items.length === 1 ? " asset" : " assets");
  els.collectionCount.textContent = `${items.length}${suffix}`;
  els.collectionGrid.innerHTML = "";
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "collection-empty";
    empty.textContent = t("collection.empty");
    els.collectionGrid.appendChild(empty);
    return;
  }
  for (const item of items) {
    const div = document.createElement("div");
    div.className = "collection-item";
    div.style.backgroundImage = `url("${item.dataUrl}")`;
    div.title = `${item.styleTitle} — ${item.prompt}`;
    div.innerHTML = `<button class="collection-item-del" title="×">×</button><div class="collection-item-meta"><strong>${escapeHtml(item.styleTitle)}</strong>${escapeHtml(item.prompt)}</div>`;
    on(div, "click", (e) => {
      if (e.target.classList.contains("collection-item-del")) { e.stopPropagation(); collection.remove(item.id); renderCollection(); return; }
      lastResult = { dataUrl: item.dataUrl, styleId: item.styleId, styleTitle: item.styleTitle, prompt: item.prompt };
      renderResult(lastResult);
      closeModal("collectionModal");
    });
    els.collectionGrid.appendChild(div);
  }
}

function onClearCollection() {
  const msg = getLang() === "en" ? "Delete all assets?" : "Удалить все ассеты из коллекции?";
  if (!confirm(msg)) return;
  collection.clear();
  renderCollection();
}

function updateApiKeyVisibility() {
  const provider = els.providerSelect.value;
  const needsKey = CONFIG.PROVIDERS[provider]?.needsKey;
  els.apiKeyGroup.style.display = needsKey ? "" : "none";
  els.keyHintCards.forEach((card) => {
    const forProvider = card.dataset.showFor;
    card.style.display = forProvider === provider ? "" : "none";
  });
}

function onSaveSettings() {
  const settings = { provider: els.providerSelect.value, apiKey: els.apiKeyInput.value.trim(), imageSize: Number(els.imageSizeSelect.value) };
  saveSettings(settings);
  closeModal("settingsModal");
  toast(t("toast.settings.saved"), "success");
  refreshGenerateBtn();
}

function switchAuthMode() {
  authMode = authMode === "signin" ? "signup" : "signin";
  els.authModalTitle.textContent = authMode === "signin" ? t("auth.signin.title") : t("auth.signup.title");
  els.authSubmit.textContent = authMode === "signin" ? t("auth.submit.signin") : t("auth.submit.signup");
  els.authSwitchText.textContent = authMode === "signin" ? t("auth.switch.toSignup") : t("auth.switch.toSignin");
  els.authSwitch.textContent = authMode === "signin" ? t("auth.switch.signup") : t("auth.switch.signin");
}

async function onAuthSubmit(e) {
  e.preventDefault();
  const email = els.authEmail.value.trim();
  const password = els.authPassword.value;
  els.authError.hidden = true;
  els.authSubmit.disabled = true;
  els.authSubmit.textContent = "...";
  try {
    if (authMode === "signin") { await auth.signIn(email, password); toast(t("toast.welcome"), "success"); }
    else { await auth.signUp(email, password); }
    closeModal("authModal");
    renderAuth();
  } catch (err) {
    els.authError.textContent = err?.message || "Error";
    els.authError.hidden = false;
  } finally {
    els.authSubmit.disabled = false;
    els.authSubmit.textContent = authMode === "signin" ? t("auth.submit.signin") : t("auth.submit.signup");
  }
}

function onPayCrypto() {
  const url = CONFIG.PRO.PAY_CRYPTO_URL;
  if (url) window.open(url, "_blank", "noopener");
  else { toast(t("toast.payment.crypto.soon"), "info", 5000); window.open(CONFIG.PRO.CONTACT_URL, "_blank", "noopener"); }
}
function onPayTribute() {
  const url = CONFIG.PRO.PAY_TRIBUTE_URL;
  if (url) window.open(url, "_blank", "noopener");
  else { toast(t("toast.payment.tribute.soon"), "info", 5000); window.open(CONFIG.PRO.CONTACT_URL, "_blank", "noopener"); }
}

function refreshProUi() {
  const isPro = auth.isPro();
  els.batchBtn.disabled = !presets.selected() || !els.promptInput.value.trim() || !isPro;
  els.transparentBg.disabled = !isPro;
  $$(".preset-card", els.presetGrid).forEach((card) => {
    const id = card.dataset.id;
    const p = presets.byId(id);
    if (!p) return;
    const locked = !presets.isAccessible(id);
    card.classList.toggle("locked", locked);
    const lock = card.querySelector(".preset-lock");
    const free = card.querySelector(".preset-free");
    if (locked && !lock) { const b = document.createElement("div"); b.className = "preset-lock"; b.textContent = "PRO"; card.appendChild(b); }
    if (!locked && lock) { lock.remove(); if (p.is_free && !free) { const f = document.createElement("div"); f.className = "preset-free"; f.textContent = "FREE"; card.appendChild(f); } }
  });
}

function bindEvents() {
  bindLanguageSwitch();
  on(els.promptInput, "input", refreshGenerateBtn);
  on(els.promptInput, "keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onGenerateClick(); } });
  on(els.generateBtn, "click", onGenerateClick);
  on(els.batchBtn, "click", onBatchClick);
  on(els.downloadBtn, "click", onDownload);
  on(els.saveToCollectionBtn, "click", onSaveToCollection);
  on(els.settingsBtn, "click", () => openModal("settingsModal"));
  on(els.collectionBtn, "click", () => { renderCollection(); openModal("collectionModal"); });
  on(els.clearCollectionBtn, "click", onClearCollection);
  on(els.signInBtn, "click", () => {
    if (DEMO_MODE) {
      toast(t("toast.demo.signin"), "info", 5000);
      if (window.__scDevPro) { auth.setProForTest(); renderAuth(); refreshProUi(); }
      return;
    }
    authMode = "signin"; switchAuthMode(); openModal("authModal");
  });
  on(els.authSwitch, "click", switchAuthMode);
  on(els.authForm, "submit", onAuthSubmit);
  on(els.providerSelect, "change", updateApiKeyVisibility);
  on(els.saveSettingsBtn, "click", onSaveSettings);
  on(els.toggleKeyVisibility, "click", () => { els.apiKeyInput.type = els.apiKeyInput.type === "password" ? "text" : "password"; });
  on(els.payCryptoBtn, "click", onPayCrypto);
  on(els.payTributeBtn, "click", onPayTribute);
  els.batchItems.forEach((el, i) => on(el, "click", () => selectBatch(i)));
  $$(".modal").forEach((modal) => {
    const closeEls = $$("[data-close]", modal);
    closeEls.forEach((el) => on(el, "click", () => closeModal(modal.id)));
  });
  on(document, "keydown", (e) => { if (e.key === "Escape") { $$(".modal").forEach((m) => closeModal(m.id)); } });
  on(auth, "change", () => { renderAuth(); refreshProUi(); });
  window.__scDevPro = false;
  console.info("%cSpriteCraft v2.0", "color:#818cf8;font-weight:bold;font-size:14px", "Demo mode:", DEMO_MODE, " | Language:", getLang(), "\nDev: run `window.__scDevPro = true` then click Sign In to test Pro.");
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function slugify(s) {
  return String(s || "").toLowerCase().trim().replace(/[^a-zа-я0-9]+/gi, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "asset";
}

init().catch((e) => {
  console.error("SpriteCraft init failed:", e);
  toast(t("toast.init.failed"), "error", 8000);
});
