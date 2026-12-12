/* ============================================================
 * Demo-пресеты — используются, когда Supabase не настроен.
 * 9 бесплатных + 6 Pro (для наглядности гейтинга).
 * Каждый пресет: { id, title, is_free, system_prompt, preview_url, accent }
 *
 * preview_url — это SVG data URI (легковесный, без CDN).
 * system_prompt — скрытый промпт, который подставляется под
 * капотом к пользовательскому запросу.
 * ============================================================ */

function svgPreview(colors, label) {
  // Маленький градиентный SVG (60×60, ~1 КБ) — как заглушка превью.
  const [c1, c2] = colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="80" height="80" rx="10" fill="url(#g)"/><text x="40" y="48" font-size="28" text-anchor="middle" fill="white" font-family="sans-serif" font-weight="bold">${label}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_PRESETS = [
  // ----- Free (9) -----
  {
    id: "free-retro-16bit",
    title: "Retro 16-bit",
    is_free: true,
    accent: ["#3a8a3a", "#1a5a1a"],
    preview_url: svgPreview(["#3a8a3a", "#1a5a1a"], "16"),
    system_prompt:
      "Pixel art in 16-bit SNES-era style. Limited color palette (32 colors max). Crisp pixels, no anti-aliasing. Top-down or front view. Iconic game item. Centered composition on solid neutral background. Sharp outlines. Vibrant but earthy palette.",
  },
  {
    id: "free-pixel-items",
    title: "Pixel Items",
    is_free: true,
    accent: ["#e0a040", "#8a4a10"],
    preview_url: svgPreview(["#e0a040", "#8a4a10"], "PI"),
    system_prompt:
      "Pixel art item icon, 32×32 base. Clear silhouette readable at small size. Rim light from top-left. Subtle drop shadow. Game inventory icon style. Centered on dark transparent-friendly background.",
  },
  {
    id: "free-hand-drawn",
    title: "Hand-drawn",
    is_free: true,
    accent: ["#d97757", "#8a4a30"],
    preview_url: svgPreview(["#d97757", "#8a4a30"], "HD"),
    system_prompt:
      "Hand-drawn ink-and-watercolor illustration. Visible paper texture. Slightly wobbly outlines. Warm earthy palette. Cozy storybook game aesthetic. Loose, expressive brushwork.",
  },
  {
    id: "free-flat-vector",
    title: "Flat Vector",
    is_free: true,
    accent: ["#6366f1", "#3a3a8a"],
    preview_url: svgPreview(["#6366f1", "#3a3a8a"], "FV"),
    system_prompt:
      "Flat vector illustration. Bold solid shapes, no gradients. 4–6 color palette. Modern UI icon style. Geometric, minimal. Centered composition. Crisp edges, scalable look.",
  },
  {
    id: "free-neon",
    title: "Neon Cyber",
    is_free: true,
    accent: ["#06b6d4", "#7c3aed"],
    preview_url: svgPreview(["#06b6d4", "#7c3aed"], "NE"),
    system_prompt:
      "Cyberpunk neon style. Glowing magenta and cyan rim lights. Dark background. Holographic highlights. Slight chromatic aberration. Sleek futuristic game asset.",
  },
  {
    id: "free-sticker",
    title: "Sticker Pop",
    is_free: true,
    accent: ["#f59e0b", "#ef4444"],
    preview_url: svgPreview(["#f59e0b", "#ef4444"], "ST"),
    system_prompt:
      "Die-cut sticker illustration. Bold white outline around silhouette. Bright saturated colors. Slight gloss/shine highlight. Cute and punchy. Discord sticker proportions.",
  },
  {
    id: "free-watercolor",
    title: "Watercolor",
    is_free: true,
    accent: ["#60a5fa", "#a78bfa"],
    preview_url: svgPreview(["#60a5fa", "#a78bfa"], "WC"),
    system_prompt:
      "Loose watercolor painting. Soft bleeding edges. Wet-on-wet technique. Light paper grain. Pastel palette with one accent. Children book illustration feel.",
  },
  {
    id: "free-lowpoly",
    title: "Low Poly 3D",
    is_free: true,
    accent: ["#22c55e", "#0f7a3a"],
    preview_url: svgPreview(["#22c55e", "#0f7a3a"], "LP"),
    system_prompt:
      "Low-poly 3D render. Flat-shaded triangular facets. Stylized cartoon proportions. Studio lighting from above. Soft ambient occlusion. Game icon-ready render.",
  },
  {
    id: "free-line-art",
    title: "Line Art",
    is_free: true,
    accent: ["#e5e7eb", "#6b7280"],
    preview_url: svgPreview(["#e5e7eb", "#6b7280"], "LA"),
    system_prompt:
      "Clean black line art on transparent/white background. Single line weight. Minimal hatching for shading. Coloring-book style. Symmetric composition.",
  },

  // ----- Pro (6) -----
  {
    id: "pro-dark-horror",
    title: "Dark 2D Horror",
    is_free: false,
    accent: ["#7c2d12", "#1c1917"],
    preview_url: svgPreview(["#7c2d12", "#1c1917"], "DH"),
    system_prompt:
      "Dark 2D horror game asset. Desaturated palette with red accent. Heavy chiaroscuro lighting. Decayed, weathered texture. Gritty painted style. Pixel-perfect silhouette.",
  },
  {
    id: "pro-anime",
    title: "Anime Cel-shaded",
    is_free: false,
    accent: ["#ec4899", "#8b5cf6"],
    preview_url: svgPreview(["#ec4899", "#8b5cf6"], "AN"),
    system_prompt:
      "Anime cel-shaded illustration. Bold ink outlines. 3-tone shading (base, shadow, highlight). Vibrant saturated palette. Studio-quality key visual. Clean vector-friendly shapes.",
  },
  {
    id: "pro-isometric",
    title: "Isometric Tile",
    is_free: false,
    accent: ["#10b981", "#0e7490"],
    preview_url: svgPreview(["#10b981", "#0e7490"], "IS"),
    system_prompt:
      "Isometric 2:1 game asset. 30° projection. Stylized hand-painted texture. Soft global light from top-left. Suitable for city builder or tycoon game. Transparent background.",
  },
  {
    id: "pro-oil-portrait",
    title: "Oil Portrait",
    is_free: false,
    accent: ["#92400e", "#422006"],
    preview_url: svgPreview(["#92400e", "#422006"], "OP"),
    system_prompt:
      "Classical oil painting portrait. Rembrandt lighting. Visible brushstrokes. Earthy Renaissance palette. Dark background vignette. Three-quarter view.",
  },
  {
    id: "pro-vn-character",
    title: "VN Character",
    is_free: false,
    accent: ["#fb7185", "#be185d"],
    preview_url: svgPreview(["#fb7185", "#be185d"], "VN"),
    system_prompt:
      "Visual novel character sprite. Full body, anime-influenced. Soft cell shading. Multiple outfits not needed. Transparent background. Neutral pose suitable for branching dialogue.",
  },
  {
    id: "pro-texture-pbr",
    title: "PBR Texture",
    is_free: false,
    accent: ["#a3a3a3", "#404040"],
    preview_url: svgPreview(["#a3a3a3", "#404040"], "TX"),
    system_prompt:
      "Seamless tileable PBR albedo texture. 1024×1024. Photoreal detail. No seams, no obvious repetition. Suitable for game engines (Unity, Unreal). Soft ambient lighting captured.",
  },
];
