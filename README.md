# SpriteCraft

Stylized Asset Forge — генератор игровых и креативных ассетов в один клик. BYOK (Bring Your Own Key): пользователь использует свой бесплатный API-ключ, сайт работает без затрат на нейросети.

Идеально для инди-разработчиков игр, авторов визуальных новелл и стримеров.

- **Frontend:** HTML / CSS / Vanilla JS (ES6 modules), деплой на GitHub Pages
- **Auth + Database:** Supabase (с RLS, скрывающим системные промпты Pro-стилей)
- **Провайдеры генерации:** HuggingFace FLUX.1-schnell / SDXL (default, free), Google Gemini 2.0 Flash Image (free), OpenAI (paid), Pollinations (backup, no key)
- **40 пресетов в 6 категориях** с реальными SVG-превью
- **RU / EN интерфейс** с переключателем в шапке
- **Demo-режим:** если Supabase не настроен, приложение работает с локальными пресетами

---

## Что нового в v2.0

1. **Стабильная генерация.** Убран сломанный Pollinations из дефолтных провайдеров.
   Теперь по умолчанию — **HuggingFace (FLUX.1-schnell)**: бесплатный Access-токен
   за 30 секунд, без карты, доступ к FLUX.1-schnell и Stable Diffusion XL.
2. **Премиум UI.** Глубокий #0A0A0C фон, стеклянные панели с backdrop-filter blur,
   тонкие светящиеся обводки, плавные микро-анимации при наведении.
3. **Витрина вместо текстовых заглушек.** Каждый из 40 пресетов имеет
   тематическую SVG-иллюстрацию (пиксель-арт объекта, акварельное пятно,
   силуэт персонажа, изометрический куб и т.д.) — сетка выглядит как витрина ассетов.
4. **Каталог-фильтр по категориям.** 7 кнопок: Все, Иконки и лут, Персонажи,
   Пиксель-арт, Текстуры и тайлы, Стикеры и UI, Хоррор и мрачное 2D.
5. **40 пресетов.** 6 бесплатных + 34 Pro-стиля с глубокими системными промптами
   (композиция по центру, чистый фон, освещение, контуры, цветовая палитра).
6. **Переключатель языка RU / EN** в шапке для зарубежных покупателей.
7. **Подсказки для получения ключей.** В Настройках рядом с полем ключа —
   карточки с прямой ссылкой на получение бесплатного токена HuggingFace
   или Google AI Studio (30 секунд, без карты).

---

## Быстрый старт

### Вариант A: только попробовать (5 минут)

1. Открой `index.html` через любой статический хост (GitHub Pages, Netlify, локальный сервер).
2. Зайди в **Настройки**, выбери **HuggingFace** и нажми «Получить ключ» —
   тебя перекинет на huggingface.co/settings/tokens. Создай токен типа **Read** (бесплатно).
3. Вставь токен в поле, нажми «Сохранить».
4. Выбери категорию → выбери стиль → опиши предмет → «Сгенерировать».

Локальный запуск:

```bash
cd SpriteCraft
python3 -m http.server 8080
# открой http://localhost:8080
```

### Вариант B: production с Supabase + GitHub Pages

1. Создай проект на [supabase.com](https://supabase.com).
2. В **SQL Editor** выполни `supabase/schema.sql`, затем `supabase/seed.sql`.
3. В **Project Settings → API** скопируй `Project URL` и `anon` public key.
4. Вставь их в `js/config.js`:

   ```js
   SUPABASE_URL: "https://your-project.supabase.co",
   SUPABASE_ANON_KEY: "eyJhbGciOi...",
   ```

5. В **Authentication → Providers** включи Email провайдера.
6. Запушь репозиторий на GitHub.
7. В **Settings → Pages** выбери Branch: `main` / root.
8. Готово — сайт доступен по адресу `https://donneleab-bot.github.io/-SpriteCraft-/`.

---

## Архитектура

```
SpriteCraft/
├── index.html                # точка входа, разметка UI (data-i18n атрибуты)
├── css/
│   └── styles.css            # премиум-дизайн v2.0 (стеклянные панели, glow, micro-anim)
├── js/
│   ├── config.js             # SUPABASE_URL / KEY, провайдеры (HF / Gemini / OpenAI / Pollinations)
│   ├── i18n.js               # RU / EN переводы, applyTranslations()
│   ├── utils.js              # DOM-хелперы, тосты, модалки, Emitter
│   ├── supabase-client.js    # инициализация supabase-js (UMD)
│   ├── auth.js               # sign up/in/out, подписка на auth state
│   ├── presets.js            # загрузка стилей + RLS-гейтинг + фильтр по категориям
│   ├── demo-presets.js       # 40 пресетов с SVG-превью и CATEGORIES
│   ├── generator.js          # оркестратор: system_prompt + user + provider + postproc
│   ├── watermark.js          # canvas водяной знак для Free
│   ├── bg-remover.js         # canvas удаление фона для Pro
│   ├── collection.js         # localStorage коллекция сгенерированных
│   ├── app.js                # главный контроллер v2.0 (i18n, категории, провайдеры)
│   └── providers/
│       ├── huggingface.js    # POST Inference API (FLUX.1-schnell, SDXL) — DEFAULT
│       ├── pollinations.js   # GET → image URL (backup, rate-limited)
│       ├── openai.js         # POST images/generations (paid)
│       ├── gemini.js         # POST generateContent (free)
│       └── stability.js      # заглушка (требует прокси из-за CORS)
├── supabase/
│   ├── schema.sql            # profiles + presets_data + VIEW presets (RLS) + category
│   └── seed.sql              # 40 пресетов (6 free + 34 pro) с SVG-превью
├── scripts/
│   └── gen-seed-sql.js       # скрипт регенерации seed.sql из demo-presets.js
└── README.md
```

### RLS-логика (под капотом)

```
table public.presets_data       ← приватная, только service_role
view  public.presets             ← публичная, для фронта
        select id, title, title_en, category, preview_url, is_free, sort_order,
               case when is_free = true then system_prompt
                    when is_pro(current_user) then system_prompt
                    else null end as system_prompt
```

Фронт делает `select * from presets` и видит `system_prompt = null` для Pro-стилей без оплаты.

### Локализация i18n

Все статические строки в HTML помечены `data-i18n="key"` или `data-i18n-ph="key"` для placeholder.
Модуль `js/i18n.js` хранит таблицу переводов RU/EN. При переключении языка:

```js
import { setLang } from "./i18n.js";
setLang("en");  // все [data-i18n] элементы обновятся автоматически
```

Язык сохраняется в `localStorage["spritecraft.lang"]` и применяется при загрузке.

---

## Монетизация

- **Free:** 6 базовых стилей, генерация через HuggingFace/Gemini (свой бесплатный ключ),
  водяной знак `spritecraft.app` при скачивании.
- **Pro ($10 навсегда):** 34 дополнительных стиля, пакетная генерация ×4, удаление фона
  в браузере, скачивание без водяного знака, локальная коллекция.
- **Приём оплаты:** USDT через Cryptomus / NowPayments, либо Tribute / Boosty. После оплаты
  админ включает `is_pro = true` в `profiles` через service_role.

Ссылки на оплату в `js/config.js` → `PRO.PAY_CRYPTO_URL`, `PRO.PAY_TRIBUTE_URL`, `PRO.CONTACT_URL`.

---

## Тест Pro-режима в demo-режиме

В demo-режиме (когда Supabase не настроен) Pro можно включить вручную:

1. Открой консоль браузера.
2. Выполни `window.__scDevPro = true`.
3. Нажми «Войти» в шапке — Pro активируется.

Это нужно только для локального теста UI.

---

## Провайдеры генерации

| Провайдер      | Ключ                | Цена                | Скорость       | Примечание                       |
|----------------|---------------------|---------------------|----------------|----------------------------------|
| HuggingFace    | Access token (Read) | Бесплатно           | FLUX.1: 2-5 сек | **По умолчанию.** SDXL медленнее. |
| Google Gemini  | AI Studio API key   | Бесплатно (1500/д)  | 1-3 сек        | 2.0 Flash Image, без CORS-проблем |
| OpenAI         | Platform API key    | ~$0.04 / 1024²      | 2-4 сек        | gpt-image-1 / DALL·E 3 (paid)     |
| Pollinations   | —                   | Бесплатно           | 10-30 сек      | Backup. Rate-limit 1 img / 45с   |
| Stability AI   | Platform API key    | Платно              | —              | Требует CORS-прокси (скоро)       |

### Как получить бесплатный ключ HuggingFace

1. Зайди на https://huggingface.co/settings/tokens (без регистрации карты).
2. Нажми **New token**, тип **Read**.
3. Скопируй токен (начинается с `hf_...`).
4. Вставь в Настройках SpriteCraft → «Твой API-ключ» → «Сохранить».

### Как получить бесплатный ключ Gemini

1. Зайди на https://aistudio.google.com/app/apikey.
2. Войди Google-аккаунтом, нажми **Create API Key**.
3. Скопируй ключ.
4. Вставь в Настройках SpriteCraft → выбери провайдера «Google Gemini» → вставь ключ.

---

## Ограничения и примечания

- **CORS.** HuggingFace Inference API, Gemini и OpenAI разрешают CORS-запросы из браузера.
  Pollinations — тоже. Stability AI требует прокси (Cloudflare Worker / Vercel Edge Function)
  — провайдер временно отключён.
- **HuggingFace cold start.** Модель может «прогреваться» 10-20 сек при первом запросе.
  Провайдер автоматически делает до 4 ретраев с экспоненциальной задержкой.
- **Безопасность BYOK.** API-ключ хранится в `localStorage` браузера пользователя.
  Он не отправляется на сервер SpriteCraft. Это нормально для личного использования,
  но не для публичного командного доступа — для публичного сервиса подойдёт прокси
  с rotating keys.
- **Размер коллекции.** localStorage вмещает ~5 МБ. При переполнении автоматически
  удаляются старые элементы (хранятся последние 25).
- **Водяной знак.** Накладывается только если `is_pro = false`. Если у тебя есть
  свой Pro — он не появится.

---

## Управление пресетами в Supabase

Добавить новый пресет (нужен service_role):

```sql
insert into public.presets_data (id, title, title_en, category, is_free, preview_url, system_prompt, sort_order)
values (
  'pro-new-style',
  'Новый стиль',
  'New Style',
  'icons',  -- icons|characters|pixel|textures|stickers|horror
  false,
  'data:image/svg+xml;utf8,...',
  'Detailed system prompt with composition, lighting, palette...',
  700
);
```

Выдать Pro конкретному юзеру:

```sql
update public.profiles set is_pro = true where email = 'user@example.com';
```

Регенерировать `seed.sql` из `js/demo-presets.js`:

```bash
node scripts/gen-seed-sql.js
```

---

## Дальнейшие шаги (roadmap)

1. Реальные превью пресетов в Supabase Storage (WebP, до 30 КБ каждое) вместо SVG.
2. Подключить `@imgly/background-removal` (WebAssembly) для качественного удаления фона.
3. Кнопка «Поделиться в itch.io / Reddit» — генерирует карточку для поста.
4. Авто-активация Pro после webhook от платежного провайдера.
5. Очередь генераций для batch при высокой нагрузке.

---

## Лицензия

MIT. Код можно форкать, использовать для своего проекта, продавать как часть своего сервиса.
