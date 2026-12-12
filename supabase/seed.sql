-- ============================================================
--  SpriteCraft — начальные пресеты (seed data)
--  Запусти ПОСЛЕ schema.sql.
--  Пресеты в точности совпадают с demo-набором в js/demo-presets.js.
--  preview_url — SVG data URI (легковесный, ~1 КБ).
--  В реальном проекте замени preview_url на загруженные в Supabase
--  Storage WebP-превью (до 30 КБ каждое).
-- ============================================================

insert into public.presets_data (id, title, is_free, preview_url, system_prompt, sort_order) values
-- Free
('free-retro-16bit',  'Retro 16-bit', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%233a8a3a''/%3E%3Cstop offset=''1'' stop-color=''%231a5a1a''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''28'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3E16%3C/text%3E%3C/svg%3E',
 'Pixel art in 16-bit SNES-era style. Limited color palette (32 colors max). Crisp pixels, no anti-aliasing. Top-down or front view. Iconic game item. Centered composition on solid neutral background. Sharp outlines. Vibrant but earthy palette.',
 10),

('free-pixel-items', 'Pixel Items', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%23e0a040''/%3E%3Cstop offset=''1'' stop-color=''%238a4a10''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EPI%3C/text%3E%3C/svg%3E',
 'Pixel art item icon, 32x32 base. Clear silhouette readable at small size. Rim light from top-left. Subtle drop shadow. Game inventory icon style. Centered on dark transparent-friendly background.',
 11),

('free-hand-drawn', 'Hand-drawn', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%23d97757''/%3E%3Cstop offset=''1'' stop-color=''%238a4a30''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EHD%3C/text%3E%3C/svg%3E',
 'Hand-drawn ink-and-watercolor illustration. Visible paper texture. Slightly wobbly outlines. Warm earthy palette. Cozy storybook game aesthetic. Loose, expressive brushwork.',
 12),

('free-flat-vector', 'Flat Vector', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%236366f1''/%3E%3Cstop offset=''1'' stop-color=''%233a3a8a''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EFV%3C/text%3E%3C/svg%3E',
 'Flat vector illustration. Bold solid shapes, no gradients. 4-6 color palette. Modern UI icon style. Geometric, minimal. Centered composition. Crisp edges, scalable look.',
 13),

('free-neon', 'Neon Cyber', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%2306b6d4''/%3E%3Cstop offset=''1'' stop-color=''%237c3aed''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3ENE%3C/text%3E%3C/svg%3E',
 'Cyberpunk neon style. Glowing magenta and cyan rim lights. Dark background. Holographic highlights. Slight chromatic aberration. Sleek futuristic game asset.',
 14),

('free-sticker', 'Sticker Pop', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%23f59e0b''/%3E%3Cstop offset=''1'' stop-color=''%23ef4444''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EST%3C/text%3E%3C/svg%3E',
 'Die-cut sticker illustration. Bold white outline around silhouette. Bright saturated colors. Slight gloss/shine highlight. Cute and punchy. Discord sticker proportions.',
 15),

('free-watercolor', 'Watercolor', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%2360a5fa''/%3E%3Cstop offset=''1'' stop-color=''%23a78bfa''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EWC%3C/text%3E%3C/svg%3E',
 'Loose watercolor painting. Soft bleeding edges. Wet-on-wet technique. Light paper grain. Pastel palette with one accent. Children book illustration feel.',
 16),

('free-lowpoly', 'Low Poly 3D', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%2322c55e''/%3E%3Cstop offset=''1'' stop-color=''%230f7a3a''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3ELP%3C/text%3E%3C/svg%3E',
 'Low-poly 3D render. Flat-shaded triangular facets. Stylized cartoon proportions. Studio lighting from above. Soft ambient occlusion. Game icon-ready render.',
 17),

('free-line-art', 'Line Art', true,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%23e5e7eb''/%3E%3Cstop offset=''1'' stop-color=''%236b7280''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3ELA%3C/text%3E%3C/svg%3E',
 'Clean black line art on transparent/white background. Single line weight. Minimal hatching for shading. Coloring-book style. Symmetric composition.',
 18),

-- Pro
('pro-dark-horror', 'Dark 2D Horror', false,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%237c2d12''/%3E%3Cstop offset=''1'' stop-color=''%231c1917''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EDH%3C/text%3E%3C/svg%3E',
 'Dark 2D horror game asset. Desaturated palette with red accent. Heavy chiaroscuro lighting. Decayed, weathered texture. Gritty painted style. Pixel-perfect silhouette.',
 50),

('pro-anime', 'Anime Cel-shaded', false,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%23ec4899''/%3E%3Cstop offset=''1'' stop-color=''%238b5cf6''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EAN%3C/text%3E%3C/svg%3E',
 'Anime cel-shaded illustration. Bold ink outlines. 3-tone shading (base, shadow, highlight). Vibrant saturated palette. Studio-quality key visual. Clean vector-friendly shapes.',
 51),

('pro-isometric', 'Isometric Tile', false,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%2310b981''/%3E%3Cstop offset=''1'' stop-color=''%230e7490''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EIS%3C/text%3E%3C/svg%3E',
 'Isometric 2:1 game asset. 30 degree projection. Stylized hand-painted texture. Soft global light from top-left. Suitable for city builder or tycoon game. Transparent background.',
 52),

('pro-oil-portrait', 'Oil Portrait', false,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%2392400e''/%3E%3Cstop offset=''1'' stop-color=''%23422006''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EOP%3C/text%3E%3C/svg%3E',
 'Classical oil painting portrait. Rembrandt lighting. Visible brushstrokes. Earthy Renaissance palette. Dark background vignette. Three-quarter view.',
 53),

('pro-vn-character', 'VN Character', false,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%23fb7185''/%3E%3Cstop offset=''1'' stop-color=''%23be185d''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3EVN%3C/text%3E%3C/svg%3E',
 'Visual novel character sprite. Full body, anime-influenced. Soft cell shading. Multiple outfits not needed. Transparent background. Neutral pose suitable for branching dialogue.',
 54),

('pro-texture-pbr', 'PBR Texture', false,
 'data:image/svg+xml;utf8,%3Csvg xmlns=''http://www.w3.org/2000/svg'' width=''80'' height=''80'' viewBox=''0 0 80 80''%3E%3Cdefs%3E%3ClinearGradient id=''g'' x1=''0'' y1=''0'' x2=''1'' y2=''1''%3E%3Cstop offset=''0'' stop-color=''%23a3a3a3''/%3E%3Cstop offset=''1'' stop-color=''%23404040''/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width=''80'' height=''80'' rx=''10'' fill=''url(%23g)''/%3E%3Ctext x=''40'' y=''48'' font-size=''20'' text-anchor=''middle'' fill=''white'' font-family=''sans-serif'' font-weight=''bold''%3ETX%3C/text%3E%3C/svg%3E',
 'Seamless tileable PBR albedo texture. 1024x1024. Photoreal detail. No seams, no obvious repetition. Suitable for game engines (Unity, Unreal). Soft ambient lighting captured.',
 55)

on conflict (id) do update set
  title         = excluded.title,
  is_free       = excluded.is_free,
  preview_url   = excluded.preview_url,
  system_prompt = excluded.system_prompt,
  sort_order    = excluded.sort_order;
