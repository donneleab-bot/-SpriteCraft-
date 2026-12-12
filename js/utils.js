/* ============================================================
 * SpriteCraft — тонкий слой утилит: DOM, события, тосты.
 * Никаких зависимостей. Используется во всех модулях.
 * ============================================================ */

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) =>
  Array.from(root.querySelectorAll(sel));

/**
 * Универсальный подписчик на события:
 *  — для DOM-элемента: addEventListener
 *  — для Emitter: emitter.on(name, fn)
 */
export function on(el, evt, handler) {
  if (!el) return;
  if (typeof el.on === "function") {
    return el.on(evt, handler);
  }
  if (el && typeof el.addEventListener === "function") {
    el.addEventListener(evt, handler);
  }
}

/** Простой эмиттер событий. */
export class Emitter {
  constructor() { this._h = new Map(); }
  on(name, fn) {
    if (!this._h.has(name)) this._h.set(name, new Set());
    this._h.get(name).add(fn);
    return () => this._h.get(name).delete(fn);
  }
  emit(name, payload) {
    const set = this._h.get(name);
    if (!set) return;
    set.forEach((fn) => {
      try { fn(payload); } catch (e) { console.error(e); }
    });
  }
}

/** Тосты (компактные уведомления). */
let toastTimer = null;
export function toast(message, type = "info", duration = 3500) {
  const container = $("#toastContainer");
  if (!container) {
    console.log(`[toast:${type}]`, message);
    return;
  }
  const el = document.createElement("div");
  el.className = `toast ${type}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.transition = "opacity 200ms ease, transform 200ms ease";
    el.style.opacity = "0";
    el.style.transform = "translateY(8px)";
    setTimeout(() => el.remove(), 220);
  }, duration);
}

/** Открыть модалку по id. */
export function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}
/** Закрыть модалку по id. */
export function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

/** Дебаунс. */
export function debounce(fn, wait = 250) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  };
}

/** Короткий случайный id. */
export function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Скачать dataURL как файл. */
export function downloadDataUrl(dataUrl, filename) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** Картинку (URL или dataURL) → dataURL (через canvas, чтобы обойти CORS). */
export async function imageToDataUrl(imgSrc) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/png"));
      } catch (e) {
        reject(new Error("Не удалось обработать изображение (CORS)."));
      }
    };
    img.onerror = () => reject(new Error("Не удалось загрузить изображение."));
    img.src = imgSrc;
  });
}

/** Получить инициалы email для аватара. */
export function initials(email) {
  if (!email) return "?";
  const name = email.split("@")[0];
  return name.slice(0, 2).toUpperCase();
}
