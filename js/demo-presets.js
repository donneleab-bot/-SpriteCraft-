/* ============================================================
 * Demo-пресеты — используются, когда Supabase не настроен.
 * 36 пресетов в 6 категориях: 6 Free + 30 Pro.
 *
 * Каждый пресет: { id, title, title_en, category, is_free, system_prompt, preview_url }
 *   category: "icons" | "characters" | "pixel" | "textures" | "stickers" | "horror"
 *
 * preview_url — SVG data URI (легковесный, ~1.5 КБ) с реальной
 * тематической мини-иллюстрацией, а не текстовой заглушкой.
 * ============================================================ */

/* ---- Утилита: превратить SVG-строку в data URL ---- */
function svg(src) {
  return "data:image/svg+xml;utf8," + encodeURIComponent(src);
}

/* ---- Утилиты рисования SVG-фрагментов ---- */
function rect(x, y, w, h, fill, rx) {
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx || 0}" fill="${fill}"/>`;
}
function circle(cx, cy, r, fill) {
  return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
}
function ellipse(cx, cy, rx, ry, fill) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${fill}"/>`;
}
function path(d, fill, stroke, sw) {
  return `<path d="${d}" fill="${fill || 'none'}" stroke="${stroke || 'none'}" stroke-width="${sw || 1}"/>`;
}
function poly(points, fill, stroke, sw) {
  return `<polygon points="${points}" fill="${fill || 'none'}" stroke="${stroke || 'none'}" stroke-width="${sw || 1}"/>`;
}

/* ---- Градиентные и фоновые помощники ---- */
function bgGradient(id, c1, c2) {
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${c1}"/>
    <stop offset="1" stop-color="${c2}"/>
  </linearGradient></defs>`;
}
function radialBg(id, c1, c2) {
  return `<defs><radialGradient id="${id}">
    <stop offset="0" stop-color="${c1}"/>
    <stop offset="1" stop-color="${c2}"/>
  </radialGradient></defs>`;
}

/* ============================================================
 *  ВИЗУАЛЬНЫЕ ПРЕВЬЮ — каждый пресет имеет тематическую SVG
 *  размером 96×96 (с запасом для retina), ~1 КБ
 * ============================================================ */

/* Pixel art — пиксельная сетка с узнаваемым объектом */
function pixelArtPreview(palette, pattern) {
  // pattern — массив 8×8 чисел, индекс в palette
  const cell = 12; // 8 ячеек × 12px = 96px
  let rects = "";
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const idx = pattern[y][x];
      if (idx > 0) {
        rects += rect(x * cell, y * cell, cell, cell, palette[idx]);
      }
    }
  }
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${bgGradient("g", "#1a1f2e", "#0e1219")}
    <rect width="96" height="96" fill="url(#g)"/>
    ${rects}
  </svg>`);
}

/* Hand-drawn sketch — волнистые линии + акварельное пятно */
function handDrawnPreview(c1, c2) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${radialBg("bg", c1, c2)}
    <rect width="96" height="96" fill="url(#bg)"/>
    <ellipse cx="48" cy="58" rx="22" ry="16" fill="${c1}" opacity="0.4"/>
    <path d="M28 60 Q35 40 50 38 Q70 38 70 56 Q70 70 50 70 Q35 70 28 60 Z" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity="0.9"/>
    <path d="M38 50 Q48 45 58 50" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity="0.7"/>
    <circle cx="44" cy="52" r="2" fill="#fff"/>
    <circle cx="56" cy="52" r="2" fill="#fff"/>
  </svg>`);
}

/* Flat vector — чёткие геометрические формы */
function flatVectorPreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${bgGradient("g", c1, c2)}
    <rect width="96" height="96" fill="url(#g)"/>
    ${poly("48,18 78,68 18,68", c3)}
    ${circle(48, 50, 14, c1)}
    ${rect(38, 60, 20, 8, "#fff", 2)}
  </svg>`);
}

/* Anime cel-shaded — стилизованный глаз/лицо */
function animePreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${bgGradient("g", c1, c2)}
    <rect width="96" height="96" fill="url(#g)"/>
    <ellipse cx="48" cy="48" rx="32" ry="38" fill="#fde4d3"/>
    <path d="M30 38 Q40 28 56 32 L52 42 Q42 38 32 44 Z" fill="#3a2818"/>
    <path d="M64 38 Q72 38 76 42 L72 48 Q66 44 62 44 Z" fill="#3a2818"/>
    <ellipse cx="44" cy="54" rx="6" ry="9" fill="${c3}"/>
    <ellipse cx="62" cy="54" rx="6" ry="9" fill="${c3}"/>
    <circle cx="42" cy="50" r="2.5" fill="#fff"/>
    <circle cx="60" cy="50" r="2.5" fill="#fff"/>
    <path d="M40 68 Q48 74 60 68" fill="none" stroke="#a04040" stroke-width="2" stroke-linecap="round"/>
  </svg>`);
}

/* Watercolor — мягкие пятна и подтёки */
function watercolorPreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${radialBg("bg", "#f8f5e8", "#e8e0c8")}
    <rect width="96" height="96" fill="url(#bg)"/>
    <ellipse cx="48" cy="48" rx="32" ry="26" fill="${c1}" opacity="0.35"/>
    <ellipse cx="40" cy="42" rx="22" ry="18" fill="${c2}" opacity="0.45"/>
    <ellipse cx="60" cy="58" rx="14" ry="12" fill="${c3}" opacity="0.5"/>
    <path d="M40 64 Q48 70 56 64" fill="none" stroke="${c2}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
    <circle cx="42" cy="50" r="2" fill="#3a2818"/>
    <circle cx="56" cy="50" r="2" fill="#3a2818"/>
  </svg>`);
}

/* Low-poly 3D — грани треугольников */
function lowPolyPreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${bgGradient("g", c1, c2)}
    <rect width="96" height="96" fill="url(#g)"/>
    ${poly("48,18 78,48 48,42", c1)}
    ${poly("48,18 78,48 48,42", "none", "#fff", 0.5)}
    ${poly("48,18 18,48 48,42", c2)}
    ${poly("48,18 18,48 48,42", "none", "#fff", 0.5)}
    ${poly("48,42 78,48 48,78", c3)}
    ${poly("48,42 78,48 48,78", "none", "#fff", 0.5)}
    ${poly("48,42 18,48 48,78", c1)}
    ${poly("48,42 18,48 48,78", "none", "#fff", 0.5)}
    ${poly("18,48 78,48 48,78", c2, "#fff", 0.5)}
  </svg>`);
}

/* Line art — чистые контуры */
function lineArtPreview() {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" fill="#f5f5f0"/>
    <path d="M48 18 L48 78 M30 30 L48 18 L66 30" fill="none" stroke="#1a1a1a" stroke-width="2" stroke-linecap="round"/>
    <circle cx="48" cy="48" r="22" fill="none" stroke="#1a1a1a" stroke-width="2"/>
    <path d="M30 48 L66 48" fill="none" stroke="#1a1a1a" stroke-width="1.2"/>
    <path d="M48 30 L48 66" fill="none" stroke="#1a1a1a" stroke-width="1.2"/>
  </svg>`);
}

/* Sticker — обведённая форма с тенью */
function stickerPreview(c1, c2) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" fill="#0e1219"/>
    <ellipse cx="52" cy="54" rx="28" ry="26" fill="#000" opacity="0.4"/>
    <ellipse cx="48" cy="50" rx="28" ry="26" fill="${c1}"/>
    <ellipse cx="48" cy="50" rx="28" ry="26" fill="none" stroke="#fff" stroke-width="3.5"/>
    <circle cx="40" cy="46" r="3" fill="#1a1a1a"/>
    <circle cx="56" cy="46" r="3" fill="#1a1a1a"/>
    <path d="M38 58 Q48 64 58 58" fill="none" stroke="#1a1a1a" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="34" cy="40" r="4" fill="#fff" opacity="0.6"/>
  </svg>`);
}

/* Icon style — предмет в центре на тёмном фоне */
function iconPreview(palette, shape) {
  // shape — функция, рисующая конкретный предмет
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${radialBg("bg", palette[0], palette[1])}
    <rect width="96" height="96" fill="url(#bg)"/>
    ${shape(palette)}
  </svg>`);
}

/* Texture — повторяющийся паттерн */
function texturePreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${bgGradient("g", c1, c2)}
    <rect width="96" height="96" fill="url(#g)"/>
    <g fill="${c3}" opacity="0.45">
      ${rect(8, 8, 14, 14, c3)}
      ${rect(38, 8, 14, 14, c3)}
      ${rect(68, 8, 14, 14, c3)}
      ${rect(8, 38, 14, 14, c3)}
      ${rect(38, 38, 14, 14, c3)}
      ${rect(68, 38, 14, 14, c3)}
      ${rect(8, 68, 14, 14, c3)}
      ${rect(38, 68, 14, 14, c3)}
      ${rect(68, 68, 14, 14, c3)}
    </g>
    <g fill="none" stroke="#fff" stroke-width="0.8" opacity="0.3">
      ${rect(8, 8, 14, 14, "none")}
      ${rect(38, 8, 14, 14, "none")}
      ${rect(8, 38, 14, 14, "none")}
      ${rect(38, 38, 14, 14, "none")}
    </g>
  </svg>`.replace(/<g fill="none" stroke="#fff" stroke-width="0.8" opacity="0.3">[\s\S]*?<\/g>/g, m => m));
}

/* Horror — тёмный силуэт с красным акцентом */
function horrorPreview(c1, c2) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${radialBg("bg", c1, "#000")}
    <rect width="96" height="96" fill="url(#bg)"/>
    <ellipse cx="48" cy="50" rx="20" ry="28" fill="#1a1a1a"/>
    <ellipse cx="40" cy="42" rx="3" ry="5" fill="${c2}"/>
    <ellipse cx="56" cy="42" rx="3" ry="5" fill="${c2}"/>
    <path d="M36 60 L42 64 L38 70 M56 64 L62 60 L60 70" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>
    <path d="M40 70 Q48 76 56 70" fill="none" stroke="${c2}" stroke-width="1.5" stroke-linecap="round"/>
  </svg>`);
}

/* Isometric tile — изометрический куб */
function isoPreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${bgGradient("g", c1, c2)}
    <rect width="96" height="96" fill="url(#g)"/>
    <!-- top -->
    ${poly("48,18 78,33 48,48 18,33", c3)}
    <!-- left -->
    ${poly("18,33 48,48 48,78 18,63", c2)}
    <!-- right -->
    ${poly("78,33 48,48 48,78 78,63", c1)}
  </svg>`);
}

/* Cyberpunk neon — неоновая вывеска */
function neonPreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    <rect width="96" height="96" fill="#0a0a14"/>
    <circle cx="48" cy="48" r="24" fill="none" stroke="${c1}" stroke-width="2" opacity="0.8"/>
    <circle cx="48" cy="48" r="22" fill="none" stroke="${c2}" stroke-width="1" opacity="0.6"/>
    <circle cx="48" cy="48" r="14" fill="${c1}" opacity="0.3"/>
    <text x="48" y="54" font-size="22" text-anchor="middle" fill="${c3}" font-family="monospace" font-weight="bold">✦</text>
    <line x1="20" y1="48" x2="28" y2="48" stroke="${c1}" stroke-width="2"/>
    <line x1="68" y1="48" x2="76" y2="48" stroke="${c2}" stroke-width="2"/>
  </svg>`);
}

/* Character sprite — силуэт персонажа */
function charSpritePreview(c1, c2, c3) {
  return svg(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 96 96">
    ${bgGradient("g", c1, c2)}
    <rect width="96" height="96" fill="url(#g)"/>
    <ellipse cx="48" cy="28" rx="12" ry="14" fill="${c3}"/>
    <path d="M36 42 L60 42 L66 78 L30 78 Z" fill="${c3}"/>
    <path d="M36 42 L30 60 L34 64 L40 50 Z" fill="${c3}"/>
    <path d="M60 42 L66 60 L62 64 L56 50 Z" fill="${c3}"/>
    <circle cx="44" cy="28" r="1.5" fill="#1a1a1a"/>
    <circle cx="52" cy="28" r="1.5" fill="#1a1a1a"/>
  </svg>`);
}

/* ============================================================
 *  ПАТТЕРНЫ ДЛЯ ПИКСЕЛЬ-АРТА (8×8, индексы в palette)
 * ============================================================ */

const POTION_PATTERN = [
  [0,0,0,3,3,0,0,0],
  [0,0,0,3,3,0,0,0],
  [0,0,2,2,2,2,0,0],
  [0,0,2,1,1,2,0,0],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
  [0,1,4,1,1,4,1,0],
  [0,0,1,1,1,1,0,0],
];

const KEY_PATTERN = [
  [0,0,0,0,0,0,0,0],
  [0,3,3,0,0,0,0,0],
  [0,3,1,3,0,0,0,0],
  [0,0,3,0,0,0,0,0],
  [0,0,3,0,3,3,3,0],
  [0,0,3,0,3,0,3,0],
  [0,0,0,0,3,3,3,0],
  [0,0,0,0,0,0,0,0],
];

const SWORD_PATTERN = [
  [0,0,0,0,0,0,0,0],
  [0,0,0,0,2,2,0,0],
  [0,0,0,0,2,3,0,0],
  [0,0,0,0,2,3,0,0],
  [0,0,3,3,2,3,0,0],
  [0,3,3,3,3,0,0,0],
  [3,3,3,0,0,0,0,0],
  [0,0,0,0,0,0,0,0],
];

const COIN_PATTERN = [
  [0,0,2,2,2,2,0,0],
  [0,2,1,1,1,1,2,0],
  [2,1,4,4,4,4,1,2],
  [2,1,4,1,1,4,1,2],
  [2,1,4,4,4,4,1,2],
  [2,1,1,1,1,1,1,2],
  [0,2,1,1,1,1,2,0],
  [0,0,2,2,2,2,0,0],
];

const HEART_PATTERN = [
  [0,0,0,0,0,0,0,0],
  [0,3,3,0,0,3,3,0],
  [3,1,1,3,3,1,1,3],
  [3,1,1,1,1,1,1,3],
  [3,1,1,1,1,1,1,3],
  [0,3,1,1,1,1,3,0],
  [0,0,3,1,1,3,0,0],
  [0,0,0,3,3,0,0,0],
];

const SKULL_PATTERN = [
  [0,0,2,2,2,2,0,0],
  [0,2,1,1,1,1,2,0],
  [2,1,3,1,1,3,1,2],
  [2,1,3,1,1,3,1,2],
  [2,1,1,1,1,1,1,2],
  [0,2,1,2,2,1,2,0],
  [0,0,2,2,2,2,0,0],
  [0,0,0,0,0,0,0,0],
];

const GEM_PATTERN = [
  [0,0,0,3,3,0,0,0],
  [0,0,3,1,1,3,0,0],
  [0,3,1,4,1,1,3,0],
  [3,1,4,4,1,1,1,3],
  [0,3,1,1,1,1,3,0],
  [0,0,3,1,1,3,0,0],
  [0,0,0,3,3,0,0,0],
  [0,0,0,0,0,0,0,0],
];

const TREE_PATTERN = [
  [0,0,2,2,2,2,0,0],
  [0,2,2,2,2,2,2,0],
  [2,2,2,2,2,2,2,2],
  [0,2,2,2,2,2,2,0],
  [0,0,0,3,3,0,0,0],
  [0,0,0,3,3,0,0,0],
  [0,0,0,3,3,0,0,0],
  [0,0,2,2,2,2,0,0],
];

const CHEST_PATTERN = [
  [0,0,0,0,0,0,0,0],
  [0,2,2,2,2,2,2,0],
  [2,3,3,3,3,3,3,2],
  [2,3,1,1,1,1,3,2],
  [2,2,2,2,2,2,2,2],
  [2,1,1,4,4,1,1,2],
  [2,1,1,1,1,1,1,2],
  [0,2,2,2,2,2,2,0],
];

const SHIELD_PATTERN = [
  [0,2,2,2,2,2,2,0],
  [2,1,1,1,1,1,1,2],
  [2,1,3,1,1,3,1,2],
  [2,1,1,1,1,1,1,2],
  [0,2,1,1,1,1,2,0],
  [0,0,2,1,1,2,0,0],
  [0,0,0,2,2,0,0,0],
  [0,0,0,0,0,0,0,0],
];

const SCROLL_PATTERN = [
  [0,0,0,0,0,0,0,0],
  [3,3,3,3,3,3,3,3],
  [3,1,1,1,1,1,1,3],
  [0,1,1,1,1,1,1,0],
  [0,1,1,1,1,1,1,0],
  [3,1,1,1,1,1,1,3],
  [3,3,3,3,3,3,3,3],
  [0,0,0,0,0,0,0,0],
];

const GHOST_PATTERN = [
  [0,0,2,2,2,2,0,0],
  [0,2,1,1,1,1,2,0],
  [2,1,3,1,1,3,1,2],
  [2,1,1,1,1,1,1,2],
  [2,1,1,1,1,1,1,2],
  [2,1,1,1,1,1,1,2],
  [2,1,2,1,1,2,1,2],
  [0,2,0,2,2,0,2,0],
];

const FIRE_PATTERN = [
  [0,0,0,1,1,0,0,0],
  [0,0,1,1,1,1,0,0],
  [0,1,1,4,1,1,1,0],
  [0,1,4,4,4,1,1,0],
  [0,1,1,4,1,1,1,0],
  [0,0,1,1,1,1,0,0],
  [0,0,0,3,3,0,0,0],
  [0,0,0,3,3,0,0,0],
];

const GRASS_PATTERN = [
  [2,0,2,0,2,0,2,0],
  [0,2,0,2,0,2,0,2],
  [2,2,2,2,2,2,2,2],
  [1,1,1,1,1,1,1,1],
  [1,3,1,1,3,1,1,1],
  [1,1,1,3,1,1,3,1],
  [1,1,3,1,1,3,1,1],
  [1,3,1,1,1,1,3,1],
];

const BRICK_PATTERN = [
  [1,1,1,1,1,1,1,1],
  [0,2,2,2,0,2,2,2],
  [1,1,1,1,1,1,1,1],
  [2,2,0,2,2,2,0,2],
  [1,1,1,1,1,1,1,1],
  [0,2,2,2,0,2,2,2],
  [1,1,1,1,1,1,1,1],
  [2,2,0,2,2,2,0,2],
];

const WOOD_PATTERN = [
  [1,1,1,1,1,1,1,1],
  [1,3,1,1,1,1,3,1],
  [1,1,1,3,1,1,1,1],
  [1,1,1,1,1,3,1,1],
  [3,1,1,1,1,1,1,1],
  [1,1,3,1,1,1,1,1],
  [1,1,1,1,1,1,3,1],
  [1,3,1,1,1,1,1,1],
];

const STONE_PATTERN = [
  [1,1,1,1,1,1,1,1],
  [1,3,3,1,1,3,3,1],
  [1,3,3,1,3,3,3,1],
  [1,1,1,3,3,3,1,1],
  [3,3,1,3,3,1,3,3],
  [3,3,1,3,3,3,3,1],
  [1,1,1,1,3,3,1,1],
  [3,3,1,3,3,1,3,3],
];

const WATER_PATTERN = [
  [0,0,1,1,1,1,0,0],
  [0,1,2,2,2,2,1,0],
  [1,2,3,2,2,3,2,1],
  [1,2,2,2,3,2,2,1],
  [1,2,2,2,2,2,2,1],
  [0,1,2,2,2,2,1,0],
  [0,0,1,1,1,1,0,0],
  [0,0,0,0,0,0,0,0],
];

const MAGIC_PATTERN = [
  [0,0,0,3,3,0,0,0],
  [0,0,3,4,4,3,0,0],
  [0,3,4,1,1,4,3,0],
  [3,4,1,1,1,1,4,3],
  [3,4,1,1,1,1,4,3],
  [0,3,4,1,1,4,3,0],
  [0,0,3,4,4,3,0,0],
  [0,0,0,3,3,0,0,0],
];

/* ============================================================
 *  ПРЕСЕТЫ
 * ============================================================ */

export const DEMO_PRESETS = [
  /* ============================================================
   *  FREE (6) — 6 базовых стилей
   * ============================================================ */
  {
    id: "free-pixel-items",
    title: "Pixel Items",
    title_en: "Pixel Items",
    category: "icons",
    is_free: true,
    preview_url: pixelArtPreview(["#1a1f2e", "#e8d28a", "#5a3a1a", "#3a8a3a", "#d45040"], POTION_PATTERN),
    system_prompt:
      "Pixel art item icon, 32×32 base. Clear silhouette readable at small size. Rim light from top-left. Subtle drop shadow. Game inventory icon style. Centered on dark transparent-friendly background. Sharp edges, no anti-aliasing. Earthy palette with one bright accent.",
  },
  {
    id: "free-hand-drawn",
    title: "Hand-drawn Ink",
    title_en: "Hand-drawn Ink",
    category: "icons",
    is_free: true,
    preview_url: handDrawnPreview("#d97757", "#8a4a30"),
    system_prompt:
      "Hand-drawn ink-and-watercolor illustration. Visible paper texture. Slightly wobbly outlines. Warm earthy palette. Cozy storybook game aesthetic. Loose, expressive brushwork. Centered subject, clean background.",
  },
  {
    id: "free-flat-vector",
    title: "Flat Vector",
    title_en: "Flat Vector",
    category: "stickers",
    is_free: true,
    preview_url: flatVectorPreview("#6366f1", "#3a3a8a", "#fbbf24"),
    system_prompt:
      "Flat vector illustration. Bold solid shapes, no gradients. 4–6 color palette. Modern UI icon style. Geometric, minimal. Centered composition. Crisp edges, scalable look. Soft drop shadow optional.",
  },
  {
    id: "free-watercolor",
    title: "Watercolor",
    title_en: "Watercolor",
    category: "characters",
    is_free: true,
    preview_url: watercolorPreview("#60a5fa", "#a78bfa", "#f9a8d4"),
    system_prompt:
      "Loose watercolor painting. Soft bleeding edges. Wet-on-wet technique. Light paper grain. Pastel palette with one accent. Children book illustration feel. Centered composition, soft white background.",
  },
  {
    id: "free-lowpoly",
    title: "Low Poly 3D",
    title_en: "Low Poly 3D",
    category: "characters",
    is_free: true,
    preview_url: lowPolyPreview("#22c55e", "#0f7a3a", "#fde047"),
    system_prompt:
      "Low-poly 3D render. Flat-shaded triangular facets. Stylized cartoon proportions. Studio lighting from above. Soft ambient occlusion. Game icon-ready render. Centered on neutral background.",
  },
  {
    id: "free-line-art",
    title: "Line Art",
    title_en: "Line Art",
    category: "stickers",
    is_free: true,
    preview_url: lineArtPreview(),
    system_prompt:
      "Clean black line art on transparent/white background. Single line weight. Minimal hatching for shading. Coloring-book style. Symmetric composition. Subject centered, clear silhouette.",
  },

  /* ============================================================
   *  PRO — 30+ стилей
   * ============================================================ */

  /* ---------- Icons & Loot (6) ---------- */
  {
    id: "pro-rpg-potions",
    title: "RPG Potions",
    title_en: "RPG Potions",
    category: "icons",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#5fc7e8", "#3a8a3a", "#1a4a4a", "#d45040"], POTION_PATTERN),
    system_prompt:
      "Pixel art RPG potion icon. Glass vial with cork stopper. Liquid color matches the potion type (red=health, blue=mana, green=poison, gold=experience). Bright rim light from top-left. Subtle internal bubbles. Centered on dark neutral background. 32×32 base, scalable to 128×128 without losing pixel-crisp edges.",
  },
  {
    id: "pro-magic-glyphs",
    title: "Magic Glyphs",
    title_en: "Magic Glyphs",
    category: "icons",
    is_free: false,
    preview_url: pixelArtPreview(["#0a0a14", "#a78bfa", "#7c3aed", "#1a1a2a", "#fbbf24"], MAGIC_PATTERN),
    system_prompt:
      "Ornate magical glyph or sigil. Glowing runic symbol on dark background. Symmetric, geometric construction. Arcane energy particles around the edges. Purple and gold palette. Subtle bloom effect on lines. Suitable as a spell icon or magic UI element.",
  },
  {
    id: "pro-gem-crystals",
    title: "Gem & Crystals",
    title_en: "Gems & Crystals",
    category: "icons",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#60a5fa", "#3a3a8a", "#1a1a4a", "#a78bfa"], GEM_PATTERN),
    system_prompt:
      "Detailed faceted gemstone or crystal icon. Multiple refractive facets catching light. Brilliant saturated color (ruby red, sapphire blue, emerald green, amethyst purple). Soft inner glow. Subtle caustics on surrounding surface. Centered composition. Game inventory-ready. Transparent or dark background.",
  },
  {
    id: "pro-weapon-icons",
    title: "Weapon Silhouettes",
    title_en: "Weapon Silhouettes",
    category: "icons",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#c0c0c0", "#8a4a1a", "#3a3a3a", "#d45040"], SWORD_PATTERN),
    system_prompt:
      "Stylized weapon icon — sword, axe, mace or staff. Clean silhouette readable at 32×32 size. Metallic sheen on blade. Wooden or leather grip detail. Subtle drop shadow beneath. Centered on dark background. RPG inventory style, borderless. Earthy steel + warm wood palette.",
  },
  {
    id: "pro-treasure-chest",
    title: "Treasure Chests",
    title_en: "Treasure Chests",
    category: "icons",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#8a4a1a", "#fbbf24", "#3a2a1a", "#fde047"], CHEST_PATTERN),
    system_prompt:
      "Detailed game inventory icon of a treasure chest. Wooden body with iron bands and lock. Glowing gold coins visible inside (lid slightly open). Warm wood + gold palette. Soft rim light. Centered on dark background. Polished cartoon-render style with subtle ambient occlusion.",
  },
  {
    id: "pro-shields-crests",
    title: "Shields & Crests",
    title_en: "Shields & Crests",
    category: "icons",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#a78bfa", "#fbbf24", "#3a3a8a", "#5a3a1a"], SHIELD_PATTERN),
    system_prompt:
      "Heraldic shield icon with emblem. Sturdy shield shape (kite, heater or round). Embossed crest with animal or symbol. Polished metal surface with subtle reflections. Colorful heraldic palette: red, gold, blue, silver. Centered on dark background. Game inventory-ready.",
  },

  /* ---------- Characters (6) ---------- */
  {
    id: "pro-anime-hero",
    title: "Anime Hero",
    title_en: "Anime Hero",
    category: "characters",
    is_free: false,
    preview_url: animePreview("#ec4899", "#8b5cf6", "#1a1a3a"),
    system_prompt:
      "Anime cel-shaded character portrait. Bold ink outlines. 3-tone shading (base, shadow, highlight). Vibrant saturated palette. Studio-quality key visual. Clean vector-friendly shapes. Three-quarter view. Centered on gradient background. Heroic pose, determined expression.",
  },
  {
    id: "pro-vn-character",
    title: "VN Character Sprite",
    title_en: "VN Character Sprite",
    category: "characters",
    is_free: false,
    preview_url: charSpritePreview("#fb7185", "#be185d", "#fde4d3"),
    system_prompt:
      "Visual novel character sprite. Full body, anime-influenced. Soft cell shading. Single outfit, neutral pose suitable for branching dialogue. Transparent background. Multiple expressions not required. Crisp ink lines, painterly fills. Pastel-warm palette.",
  },
  {
    id: "pro-fantasy-knight",
    title: "Fantasy Knight",
    title_en: "Fantasy Knight",
    category: "characters",
    is_free: false,
    preview_url: charSpritePreview("#7c3aed", "#1a1a4a", "#c0c0c0"),
    system_prompt:
      "Fantasy RPG character portrait. Knight in ornate plate armor with heraldry. Painterly digital illustration. Dramatic rim lighting. Three-quarter view. Detailed metal reflections. Earthy steel + heraldic color palette. Dark atmospheric background. Centered character, full upper body.",
  },
  {
    id: "pro-scifi-pilot",
    title: "Sci-Fi Pilot",
    title_en: "Sci-Fi Pilot",
    category: "characters",
    is_free: false,
    preview_url: charSpritePreview("#06b6d4", "#0e7490", "#fbbf24"),
    system_prompt:
      "Sci-fi pilot character. Sleek bodysuit or flight suit with helmet. Holographic HUD elements floating around. Cool cyan + amber palette. Subtle chrome reflections on helmet visor. Cyberpunk-influenced line work. Centered on dark space background with subtle nebula. Stylized semi-real render.",
  },
  {
    id: "pro-cute-mascot",
    title: "Cute Mascot",
    title_en: "Cute Mascot",
    category: "characters",
    is_free: false,
    preview_url: stickerPreview("#fbbf24", "#f59e0b"),
    system_prompt:
      "Cute mascot character — chibi proportions, big head, small body. Round shapes, no sharp edges. Big sparkly eyes. Soft cell shading. Bright saturated palette (yellow, pink, light blue). Subtle blush on cheeks. Centered on transparent or pastel background. Discord sticker / mobile game style.",
  },
  {
    id: "pro-chibi",
    title: "Chibi Hero",
    title_en: "Chibi Hero",
    category: "characters",
    is_free: false,
    preview_url: charSpritePreview("#10b981", "#0f7a3a", "#fde047"),
    system_prompt:
      "Chibi-style JRPG hero character. Exaggerated large head, small body. Big expressive eyes. Bright clean colors. Cell-shaded with crisp lineart. Centered on light gradient background. Cute heroic pose. Suitable for mobile RPG icon. Pastel + bright accent palette.",
  },

  /* ---------- Pixel Art (6) ---------- */
  {
    id: "pro-retro-16bit",
    title: "Retro 16-bit",
    title_en: "Retro 16-bit",
    category: "pixel",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#5fc7e8", "#3a8a3a", "#1a4a4a", "#fbbf24"], COIN_PATTERN),
    system_prompt:
      "Pixel art in 16-bit SNES-era style. Limited 32-color palette. Crisp pixels, no anti-aliasing. Top-down or front view. Iconic game item. Centered composition on solid neutral background. Sharp outlines. Vibrant but earthy palette. Suitable for retro JRPG inventory.",
  },
  {
    id: "pro-8bit-nes",
    title: "8-bit NES",
    title_en: "8-bit NES",
    category: "pixel",
    is_free: false,
    preview_url: pixelArtPreview(["#0a0a14", "#e8d28a", "#8a4a1a", "#3a3a3a", "#d45040"], KEY_PATTERN),
    system_prompt:
      "Pixel art in 8-bit NES/Famicom style. 4-color palette per sprite. Very limited shading. Bold blocky pixels. Side view, simple silhouette. Centered on solid black background. NES Megaman / Castlevania era aesthetic.",
  },
  {
    id: "pro-gameboy-green",
    title: "Game Boy Green",
    title_en: "Game Boy Green",
    category: "pixel",
    is_free: false,
    preview_url: pixelArtPreview(["#0a0a14", "#9bbc0f", "#306230", "#0f380f", "#8bac0f"], TREE_PATTERN),
    system_prompt:
      "Pixel art in original Game Boy green palette (4 shades: #0f380f, #306230, #8bac0f, #9bbc0f). Monochrome green-tinted. 8×8 or 16×16 sprite. Bold outlines. Centered on light green background. Retro handheld aesthetic. Crisp pixels, no anti-aliasing.",
  },
  {
    id: "pro-cyberpunk-pixel",
    title: "Cyberpunk Pixel",
    title_en: "Cyberpunk Pixel",
    category: "pixel",
    is_free: false,
    preview_url: pixelArtPreview(["#0a0a14", "#06b6d4", "#ec4899", "#1a1a3a", "#fbbf24"], FIRE_PATTERN),
    system_prompt:
      "Pixel art cyberpunk style. Neon magenta and cyan palette. Glowing edges. Dark dystopian background. Holographic UI elements. 32×32 sprite. Subtle scanline overlay. Suitable for cyberpunk indie game inventory. Centered subject.",
  },
  {
    id: "pro-medieval-pixel",
    title: "Medieval Pixel",
    title_en: "Medieval Pixel",
    category: "pixel",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#8a4a1a", "#fbbf24", "#3a2a1a", "#a04040"], SCROLL_PATTERN),
    system_prompt:
      "Pixel art in medieval fantasy style. Warm earthy palette (browns, golds, deep reds). 16-bit era detail. Subtle dithering for shading. Suitable for fantasy JRPG. Centered subject, parchment-like background. Sharp pixel edges, no anti-aliasing.",
  },
  {
    id: "pro-pixel-coins",
    title: "Pixel Coins & Loot",
    title_en: "Pixel Coins & Loot",
    category: "pixel",
    is_free: false,
    preview_url: pixelArtPreview(["#0a0a14", "#fbbf24", "#8a4a1a", "#3a2a1a", "#fde047"], COIN_PATTERN),
    system_prompt:
      "Pixel art gold coins and treasure pile. Shiny reflective surfaces. Multiple coin orientations (stacked, scattered, flipping). Bright gold + amber palette. Subtle sparkle effects. Centered on dark background. 32×32 sprite, readable at small sizes. Game inventory loot style.",
  },

  /* ---------- Textures & Tiles (5) ---------- */
  {
    id: "pro-pbr-stone",
    title: "PBR Stone",
    title_en: "PBR Stone",
    category: "textures",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#8a8a8a", "#5a5a5a", "#3a3a3a", "#a0a0a0"], STONE_PATTERN),
    system_prompt:
      "Seamless tileable PBR albedo stone texture. 1024×1024. Photoreal detail. Cracks, moss, weathering. No seams, no obvious repetition. Suitable for game engines (Unity, Unreal). Soft ambient lighting captured. Top-down view. Centered sample.",
  },
  {
    id: "pro-wood-planks",
    title: "Wood Planks",
    title_en: "Wood Planks",
    category: "textures",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#8a4a1a", "#5a2a0a", "#3a1a0a", "#a06030"], WOOD_PATTERN),
    system_prompt:
      "Seamless tileable wood plank texture. Visible grain, knots, weathering. Warm amber-brown palette. Top-down view, planks aligned horizontally. Photoreal PBR albedo. No seams. 1024×1024. Suitable for game floors, walls, furniture.",
  },
  {
    id: "pro-isometric-tile",
    title: "Isometric Tile",
    title_en: "Isometric Tile",
    category: "textures",
    is_free: false,
    preview_url: isoPreview("#10b981", "#0e7490", "#fde047"),
    system_prompt:
      "Isometric 2:1 game tile. 30° projection. Stylized hand-painted texture. Soft global light from top-left. Suitable for city builder or tycoon game. Transparent background. Single tile, no seams. Earthy saturated palette. Centered composition.",
  },
  {
    id: "pro-brick-wall",
    title: "Brick Wall",
    title_en: "Brick Wall",
    category: "textures",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#a04030", "#5a2a1a", "#3a1a0a", "#c06040"], BRICK_PATTERN),
    system_prompt:
      "Seamless tileable brick wall texture. Staggered bond pattern. Red clay brick with light gray mortar. Subtle weathering, slight color variation between bricks. Photoreal PBR albedo. No seams. 1024×1024. Suitable for game facades, castle walls.",
  },
  {
    id: "pro-grass-foliage",
    title: "Grass & Foliage",
    title_en: "Grass & Foliage",
    category: "textures",
    is_free: false,
    preview_url: pixelArtPreview(["#1a1f2e", "#22c55e", "#15803d", "#166534", "#4ade80"], GRASS_PATTERN),
    system_prompt:
      "Seamless tileable grass texture with small foliage details (clover, pebbles, tiny flowers). Top-down view. Lush saturated greens. Subtle variation in blade color. Photoreal PBR albedo. No visible seams. 1024×1024. Suitable for game terrain in strategy or RPG games.",
  },

  /* ---------- Stickers & UI (5) ---------- */
  {
    id: "pro-sticker-pop",
    title: "Die-cut Sticker",
    title_en: "Die-cut Sticker",
    category: "stickers",
    is_free: false,
    preview_url: stickerPreview("#fbbf24", "#f59e0b"),
    system_prompt:
      "Die-cut sticker illustration. Bold white outline around silhouette. Bright saturated colors. Slight gloss/shine highlight. Cute and punchy. Discord sticker proportions. Centered character or object. Soft shadow underneath. Suitable for messaging app sticker pack.",
  },
  {
    id: "pro-discord-emoji",
    title: "Discord Emoji",
    title_en: "Discord Emoji",
    category: "stickers",
    is_free: false,
    preview_url: stickerPreview("#60a5fa", "#3a8a3a"),
    system_prompt:
      "Discord/Twitch emoji style. Bold rounded shape. Big expressive features. 3-tone cell shading. White outline. Cute and instantly readable at 32×32. Centered face or simple object. Bright saturated palette. Transparent background. Suitable for chat reactions.",
  },
  {
    id: "pro-game-ui-button",
    title: "Game UI Button",
    title_en: "Game UI Button",
    category: "stickers",
    is_free: false,
    preview_url: flatVectorPreview("#1a4a4a", "#0a2a2a", "#5fc7e8"),
    system_prompt:
      "Stylized game UI button. Rounded rectangle shape with bevel. Embossed icon centered. Subtle gradient (light to dark) on body. Glossy highlight at top. Crisp pixel-perfect edges. Suitable for fantasy RPG inventory or action bar. Centered composition, transparent or dark background.",
  },
  {
    id: "pro-neon-icon",
    title: "Neon Icon",
    title_en: "Neon Icon",
    category: "stickers",
    is_free: false,
    preview_url: neonPreview("#06b6d4", "#ec4899", "#fbbf24"),
    system_prompt:
      "Cyberpunk neon icon style. Glowing magenta and cyan rim lights. Dark background. Holographic highlights. Slight chromatic aberration. Sleek futuristic game asset. Centered subject with bloom effect. Suitable for sci-fi game UI or synthwave aesthetic.",
  },
  {
    id: "pro-glossy-appicon",
    title: "Glossy App Icon",
    title_en: "Glossy App Icon",
    category: "stickers",
    is_free: false,
    preview_url: flatVectorPreview("#7c3aed", "#4a1a8a", "#fbbf24"),
    system_prompt:
      "iOS-style glossy app icon. Rounded square shape. Bold centered subject with simple silhouette. Slight gradient from top (lighter) to bottom (darker). Subtle inner glow. Soft drop shadow. Suitable for mobile game / app store icon. Saturated palette, instantly recognizable at 60×60.",
  },

  /* ---------- Horror & Dark 2D (6) ---------- */
  {
    id: "pro-dark-horror",
    title: "Dark 2D Horror",
    title_en: "Dark 2D Horror",
    category: "horror",
    is_free: false,
    preview_url: horrorPreview("#3a0a0a", "#d45040"),
    system_prompt:
      "Dark 2D horror game asset. Desaturated palette with red accent. Heavy chiaroscuro lighting. Decayed, weathered texture. Gritty painted style. Pixel-perfect silhouette. Subject emerges from darkness. Suitable for survival horror or dark fantasy.",
  },
  {
    id: "pro-postapoc",
    title: "Post-Apocalyptic",
    title_en: "Post-Apocalyptic",
    category: "horror",
    is_free: false,
    preview_url: horrorPreview("#5a3a1a", "#fbbf24"),
    system_prompt:
      "Post-apocalyptic game asset. Rusted metal, peeling paint, exposed wires. Muted earth tones with one warning-color accent (yellow hazard, faded red). Worn industrial aesthetic. Volumetric dust. Centered subject on weathered background. Suitable for survival crafting games.",
  },
  {
    id: "pro-gothic-vampire",
    title: "Gothic Vampire",
    title_en: "Gothic Vampire",
    category: "horror",
    is_free: false,
    preview_url: horrorPreview("#4a0a4a", "#fde047"),
    system_prompt:
      "Gothic vampire aristocrat portrait. Pale skin, sharp features, ornate Victorian clothing. Crimson velvet + obsidian black palette. Silver filigree details. Candle-lit warm rim light against deep shadow. Painterly digital illustration. Three-quarter view. Centered subject.",
  },
  {
    id: "pro-cosmic-horror",
    title: "Cosmic Horror",
    title_en: "Cosmic Horror",
    category: "horror",
    is_free: false,
    preview_url: horrorPreview("#1a0a3a", "#5fc7e8"),
    system_prompt:
      "Eldritch cosmic horror illustration. Tentacled abomination or geometric impossible form. Bioluminescent purple and cyan glow against void black. H. R. Giger-influenced biomechanical texture. Asymmetric, unsettling composition. Suitable for Lovecraftian game asset.",
  },
  {
    id: "pro-nightmare-fuel",
    title: "Nightmare Fuel",
    title_en: "Nightmare Fuel",
    category: "horror",
    is_free: false,
    preview_url: horrorPreview("#0a0a0a", "#d45040"),
    system_prompt:
      "Nightmarish creature design. Distorted anatomy, too many eyes or limbs. Deep blacks with bloody red accents. Heavy film grain. Volumetric fog. Subtle body-horror elements. Centered subject emerging from shadow. Suitable for psychological horror or dark fantasy boss monster.",
  },
  {
    id: "pro-spooky-ghost",
    title: "Spooky Ghost",
    title_en: "Spooky Ghost",
    category: "horror",
    is_free: false,
    preview_url: pixelArtPreview(["#0a0a14", "#e8eaf2", "#a0a0c0", "#3a3a5a", "#d45040"], GHOST_PATTERN),
    system_prompt:
      "Cute-spooky ghost illustration. Translucent floating form. Big hollow eyes. Subtle drippy tail. Pale blue + soft purple palette. Spooky but not gory — suitable for Halloween family game. Subtle glow around the figure. Centered on dark background.",
  },
];

/* Категории для фильтра */
export const CATEGORIES = [
  { id: "all",        ru: "Все",                    en: "All" },
  { id: "icons",      ru: "Иконки и лут",            en: "Icons & Loot" },
  { id: "characters", ru: "Персонажи",               en: "Characters" },
  { id: "pixel",      ru: "Пиксель-арт",             en: "Pixel Art" },
  { id: "textures",   ru: "Текстуры и тайлы",        en: "Textures & Tiles" },
  { id: "stickers",   ru: "Стикеры и UI",           en: "Stickers & UI" },
  { id: "horror",     ru: "Хоррор и мрачное 2D",     en: "Horror & Dark 2D" },
];
