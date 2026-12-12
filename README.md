# SpriteCraft

Генератор стилизованных игровых и креативных ассетов в один клик. BYOK (Bring Your Own Key) — пользователь использует свой API-ключ, сайт работает без затрат на нейросети.

Идеально для инди-разработчиков игр, авторов визуальных новелл и стримеров.

- **Frontend:** HTML / CSS / Vanilla JS (ES6 modules), деплой на GitHub Pages
- **Auth + Database:** Supabase (с RLS, скрывающим системные промпты Pro-стилей)
- **Провайдеры генерации:** Pollinations.ai (free), OpenAI gpt-image-1, Google Gemini 2.0 Flash Image
- **Без бэкенда для генерации:** запросы идут напрямую из браузера к API-провайдеру
- **Demo-режим:** если Supabase не настроен, приложение работает с локальными пресетами и Pollinations

---

## Быстрый старт

### Вариант A: только попробовать (5 минут)

1. Открой `index.html` через любой статический хост (GitHub Pages, Netlify, Vercel, локальный сервер).
2. По умолчанию выбран провайдер **Pollinations.ai** — он бесплатный и не требует ключа.
3. Выбери стиль → опиши предмет → «Сгенерировать».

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
7. В настройках репозитория → **Settings → Pages**:
   - **Source:** Deploy from a branch
   - **Branch:** `main` / root
   - **Save**
8. Готово — сайт доступен по адресу `https://donneleab-bot.github.io/-SpriteCraft-/`.

> **Авто-деплой через Actions (опционально):** создай файл `.github/workflows/deploy.yml` вручную.
> GitHub App не может писать в `.github/`, поэтому воркфолджер нужно добавить через
> веб-интерфейс. Содержимое — в репозитории локально в `.github/workflows/deploy.yml`.

---

## Архитектура

```
SpriteCraft/
├── index.html                # точка входа, разметка UI
├── css/
│   └── styles.css            # тёмная тема, сетка пресетов, модалки, тосты
├── js/
│   ├── config.js             # SUPABASE_URL / KEY, настройки провайдеров
│   ├── utils.js              # DOM-хелперы, тосты, модалки, Emitter
│   ├── supabase-client.js    # инициализация supabase-js (UMD)
│   ├── auth.js               # sign up/in/out, подписка на auth state
│   ├── presets.js            # загрузка стилей + RLS-гейтинг system_prompt
│   ├── demo-presets.js       # fallback пресеты для demo-режима
│   ├── generator.js          # оркестратор: system_prompt + user + provider + postproc
│   ├── watermark.js          # canvas водяной знак для Free
│   ├── bg-remover.js         # canvas удаление фона для Pro
│   ├── collection.js         # localStorage коллекция сгенерированных
│   ├── app.js                # главный контроллер: связка модулей
│   └── providers/
│       ├── pollinations.js   # GET → image URL (free)
│       ├── openai.js         # POST images/generations (BYOK)
│       ├── gemini.js         # POST generateContent (BYOK)
│       └── stability.js      # заглушка (требует прокси из-за CORS)
├── supabase/
│   ├── schema.sql            # таблицы profiles + presets_data + VIEW presets (RLS)
│   └── seed.sql              # 9 free + 6 pro пресетов
└── README.md
```

### RLS-логика (под капотом)

```
table public.presets_data       ← приватная, только service_role
view  public.presets             ← публичная, для фронта
        select id, title, preview_url, is_free, sort_order,
               case when is_free = true then system_prompt
                    when is_pro(current_user) then system_prompt
                    else null end as system_prompt
```

Фронт делает `select * from presets` и видит `system_prompt = null` для Pro-стилей без оплаты.

---

## Монетизация

- **Free:** 9 базовых стилей, генерация через Pollinations (или свой OpenAI/Gemini ключ), водяной знак `spritecraft.app` при скачивании.
- **Pro ($10 навсегда):** 30+ стилей, пакетная генерация ×4, удаление фона в браузере, скачивание без водяного знака, локальная коллекция.
- **Приём оплаты:** USDT через Cryptomus / NowPayments, либо Tribute / Boosty. После оплаты админ включает `is_pro = true` в `profiles` через service_role.

Ссылки на оплату прописаны в `js/config.js`:

```js
PRO: {
  PAY_CRYPTO_URL:  "https://...",
  PAY_TRIBUTE_URL: "https://...",
  CONTACT_URL:     "https://t.me/your_contact",
}
```

---

## Тест Pro-режима в demo-режиме

В demo-режиме (когда Supabase не настроен) Pro можно включить вручную:

1. Открой консоль браузера.
2. Выполни `window.__scDevPro = true`.
3. Нажми «Войти» в шапке — Pro активируется.

Это нужно только для локального теста UI.

---

## Ограничения и примечания

- **Pollinations free tier** (актуально на декабрь 2025): ~1 изображение в 45 секунд на IP.
  Для надёжной и быстрой генерации добавь свой бесплатный Gemini API-ключ (Google AI Studio).
- **CORS.** OpenAI и Gemini разрешают CORS-запросы из браузера. Pollinations — тоже.
  Stability AI требует прокси (Cloudflare Worker / Vercel Edge Function) — провайдер временно отключён.
- **Безопасность BYOK.** API-ключ хранится в `localStorage` браузера пользователя. Он не
  отправляется на сервер SpriteCraft. Это нормально для личного использования, но не для
  публичного командного доступа — для публичного сервиса подойдёт прокси с rotating keys.
- **Размер коллекции.** localStorage вмещает ~5 МБ. При переполнении автоматически удаляются
  старые элементы (хранятся последние 25).
- **Водяной знак.** Накладывается только если `is_pro = false`. Если у тебя есть свой Pro —
  он не появится.

---

## Дальнейшие шаги (roadmap)

1. Реальные превью пресетов в Supabase Storage (WebP, до 30 КБ каждое).
2. Подключить `@imgly/background-removal` (WebAssembly) для качественного удаления фона.
3. Кнопка «Поделиться в itch.io / Reddit» — генерирует карточку для поста.
4. Авто-активация Pro после webhook от платежного провайдера (Cryptomus → edge function → `update profiles set is_pro = true`).
5. Очередь генераций (если упрёмся в rate-limit OpenAI на бесплатном тирье).

---

## Лицензия

MIT. Код можно форкать, использовать для своего проекта, продавать как часть своего сервиса.
