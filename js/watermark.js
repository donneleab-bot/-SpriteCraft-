/* ============================================================
 * Водяной знак для Free-тарифа.
 * Рисуем подпись spritecraft.app в угол — чистый canvas, без сервера.
 *
 * watermark.apply(dataUrl, text) → Promise<dataUrl>
 * watermark.applyToBlob(blob, text) → Promise<Blob>
 * ============================================================ */

import { CONFIG } from "./config.js";

export async function apply(dataUrl, text = CONFIG.WATERMARK_TEXT) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0);

        // Размер шрифта — 5% от ширины, минимум 12px
        const fontSize = Math.max(12, Math.floor(canvas.width * 0.035));
        const padding = Math.floor(canvas.width * 0.025);
        ctx.font = `600 ${fontSize}px -apple-system, "Segoe UI", Roboto, sans-serif`;
        ctx.textBaseline = "bottom";

        const metrics = ctx.measureText(text);
        const textW = metrics.width;
        const textH = fontSize;

        // Полупрозрачная плашка
        const boxPadX = fontSize * 0.6;
        const boxPadY = fontSize * 0.4;
        const boxW = textW + boxPadX * 2;
        const boxH = textH + boxPadY * 2;
        const boxX = canvas.width - boxW - padding;
        const boxY = canvas.height - boxH - padding;

        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        roundRect(ctx, boxX, boxY, boxW, boxH, fontSize * 0.3);
        ctx.fill();

        // Текст
        ctx.fillStyle = "rgba(255, 255, 255, 0.92)";
        ctx.textAlign = "left";
        ctx.fillText(
          text,
          boxX + boxPadX,
          boxY + boxH - boxPadY - 2
        );

        resolve(canvas.toDataURL("image/png"));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error("Не удалось наложить водяной знак"));
    img.src = dataUrl;
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}
