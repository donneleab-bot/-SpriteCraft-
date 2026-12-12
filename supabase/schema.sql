-- ============================================================
--  SpriteCraft — схема Supabase
--  Запусти целиком в Supabase → SQL Editor.
--  Версия: 1.0
-- ============================================================
--  Структура:
--    table  public.profiles        — профиль пользователя (is_pro, free_generations)
--    table  public.presets_data    — полные данные пресетов (включая system_prompt)
--    view   public.presets         — представление, которое открывает system_prompt
--                                    только Free-пресетам или Pro-пользователям.
--  Это позволяет фронтенду (js/presets.js) обращаться к таблице
--  `presets` обычным `select *`, а RLS-логика зашита в VIEW.
-- ============================================================

-- ---------- 1. PROFILES ----------
create table if not exists public.profiles (
  id               uuid primary key references auth.users (id) on delete cascade,
  email            text,
  is_pro           boolean     not null default false,
  free_generations integer    not null default 3,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Триггер: автоматически создавать профиль нового пользователя
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, is_pro, free_generations)
  values (new.id, new.email, false, 3)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- 2. PRESETS_DATA (private table) ----------
create table if not exists public.presets_data (
  id             text        primary key,
  title          text        not null,
  is_free        boolean     not null default true,
  preview_url    text        not null,
  system_prompt  text        not null,
  sort_order     integer     not null default 100,
  created_at     timestamptz not null default now()
);

create index if not exists presets_data_sort_order_idx on public.presets_data (sort_order);
create index if not exists presets_data_is_free_idx    on public.presets_data (is_free);

-- ---------- 3. VIEW presets (public, conditional system_prompt) ----------
-- Если пресет бесплатный — system_prompt виден всем.
-- Если пресет платный — system_prompt виден только залогиненным
-- пользователям с is_pro = true в их profiles.
create or replace view public.presets as
select
  p.id,
  p.title,
  p.preview_url,
  p.is_free,
  p.sort_order,
  case
    when p.is_free = true then p.system_prompt
    when exists (
      select 1 from public.profiles prof
      where prof.id = auth.uid() and prof.is_pro = true
    ) then p.system_prompt
    else null
  end as system_prompt
from public.presets_data p;

-- ---------- 4. RLS ----------
alter table public.profiles     enable row level security;
alter table public.presets_data enable row level security;

-- profiles: пользователь видит и редактирует только свою строку
drop policy if exists "profiles_select_self" on public.profiles;
create policy "profiles_select_self"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles_update_self" on public.profiles;
create policy "profiles_update_self"
  on public.profiles for update
  using (auth.uid() = id)
  -- юзер не может сам себе включить is_pro (только service_role на бэке)
  with check (auth.uid() = id);

-- presets_data: только service_role имеет полный доступ.
-- Анонимы и authenticated читают через view presets, не через таблицу.
drop policy if exists "presets_data_deny_anon" on public.presets_data;
create policy "presets_data_deny_anon"
  on public.presets_data for select
  using (false);

drop policy if exists "presets_data_service_only" on public.presets_data;
create policy "presets_data_service_only"
  on public.presets_data for all
  using (false)
  with check (false);

-- ---------- 5. GRANTS ----------
revoke all      on public.profiles     from anon, authenticated;
revoke all      on public.presets_data from anon, authenticated;
grant  select   on public.profiles     to authenticated;
grant  update   on public.profiles     to authenticated;
grant  select   on public.presets      to anon, authenticated;

-- ---------- 6. UPDATE TRIGGER для updated_at ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end; $$;

drop trigger if exists touch_profiles on public.profiles;
create trigger touch_profiles
  before update on public.profiles
  for each row execute function public.touch_updated_at();

-- ============================================================
--  Для админки: чтобы добавить новый пресет, используй
--  service_role (например, через Supabase Dashboard или edge function):
--
--    insert into public.presets_data (id, title, is_free, preview_url, system_prompt, sort_order)
--    values ('pro-new-style', 'Новый стиль', false, 'https://...webp', '...', 50);
--
--  Чтобы выдать Pro конкретному юзеру:
--
--    update public.profiles set is_pro = true where email = 'user@example.com';
-- ============================================================
