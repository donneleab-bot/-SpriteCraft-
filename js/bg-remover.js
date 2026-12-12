/* ============================================================
 * Удаление фона прямо в браузере, без сервера.
 * Простой алгоритм «chroma key по углам»:
 *  - Берём цвет из 4 углов изображения
 *  - Считаем «фоном» пиксели, близкие к одному из угловых цветов
 *  - Делаем их прозрачными с мягким fade
 *
 * Этого достаточно для большинства game-asset превью со сплошным
 * или градиентным фоном. Для сложных сцен лучше подключить
 * @imgly/background-removal (WebAssembly, ~30 МБ), но это
 * тяжёлая зависимость и в реальный Pro стоит вынести её.
 *
 * removeBackground(dataUrl, { tolerance, feather }) → Promise<dataUrl>
 * ============================================================ */

export async function removeBackground(dataUrl, opts = {}) {
  const tolerance = opts.tolerance ?? 36; // 0..255 —Euclidean в RGB
  const feather = opts.feather ?? 24; // плавный переход

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;
        const w = canvas.width;
        const h = canvas.height;

        // Угловые цвета
        const corners = [
          sample(data, w, h, 0, 0),
          sample(data, w, h, w - 1, 0),
          sample(data, w, h, 0, h - 1),
          sample(data, w, h, w - 1, h - 1),
        ];

        const tol2 = tolerance * tolerance;
        const feather2 = (tolerance + feather) * (tolerance + feather);

        for (let i = 0; i < data.length; i += 4) {
          const r = data[i], g = data[i + 1], b = data[i + 2];
          let minDist = Infinity;
          for (const c of corners) {
            const d = (r - c[0]) ** 2 + (g - c[1]) ** 2 + (b - c[2]) ** 2;
            if (d < minDist) minDist = d;
          }
          if (minDist < tol2) {
            data[i + 3] = 0;
          } else if (minDist < feather2) {
            // плавный фейд
            const t = (Math.sqrt(minDist) - tolerance) / feather;
            data[i + 3] = Math.round(255 * Math.min(1, t));
          }
        }
        ctx.putImageData(imageData, 0, 0);
        resolve(canvas.toDataURL("image/png"));
      } catch (e) {
        reject(e);
      }
    };
    img.onerror = () => reject(new Error("Не удалось загрузить изображение"));
    img.src = dataUrl;
  });
}

function sample(data, w, h, x, y) {
  const i = (y * w + x) * 4;
  return [data[i], data[i + 1], data[i + 2]];
}
