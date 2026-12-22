-- ════════════════════════════════════════════════════════════════
-- LOLA DOWNTOWN: initial schema
-- Postgres / Supabase. Run with `supabase db push` or paste into the
-- SQL editor. Anonymous visitors can read published public content
-- only; reservations are private and written by the server.
-- ════════════════════════════════════════════════════════════════

-- gen_random_uuid() is built into Postgres 13+ (no extension required)

-- ── helpers ─────────────────────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ── admin_profiles ──────────────────────────────────────────────
-- Only users listed here (and active) are administrators. There is
-- no public sign-up: users are invited from the Supabase dashboard and
-- then added to this table with SQL (see DEPLOYMENT.md).
create table public.admin_profiles (
  user_id     uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null default '',
  role        text not null default 'staff' check (role in ('owner', 'manager', 'staff')),
  active      boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.admin_profiles
    where user_id = auth.uid() and active
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ── business_settings (single row) ─────────────────────────────
create table public.business_settings (
  id                 smallint primary key default 1 check (id = 1),
  name               text not null default 'LOLA DOWNTOWN',
  phone              text,
  phone_verified     boolean not null default false,
  email              text,
  address_street     text not null default 'Rr. Ali Pashë Tepelena',
  address_city       text not null default 'Prishtina',
  address_country    text not null default 'Kosovo',
  maps_url           text not null,
  instagram_url      text not null default 'https://www.instagram.com/lola.downtown/',
  instagram_handle   text not null default '@lola.downtown',
  delivery_url       text,
  delivery_verified  boolean not null default false,
  hero_day_image     text,
  hero_night_image   text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now(),
  constraint business_phone_len check (phone is null or char_length(phone) <= 32),
  constraint business_urls check (
    maps_url ~ '^https://' and instagram_url ~ '^https://' and (delivery_url is null or delivery_url ~ '^https://')
  )
);

-- ── opening_hours (one row per weekday) ────────────────────────
create table public.opening_hours (
  weekday      smallint primary key check (weekday between 0 and 6), -- 0 = Sunday
  closed       boolean not null default false,
  opens_at     time,
  closes_at    time,
  closes_late  boolean not null default false, -- "Till late": no invented closing time
  updated_at   timestamptz not null default now(),
  constraint opening_hours_consistency check (
    closed or opens_at is not null
  ),
  constraint opening_hours_close check (not (closes_late and closes_at is not null))
);

-- ── special_opening_hours (holidays & exceptions) ──────────────
create table public.special_opening_hours (
  id          uuid primary key default gen_random_uuid(),
  date        date not null unique,
  closed      boolean not null default true,
  opens_at    time,
  closes_at   time,
  note_sq     text,
  note_en     text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- ── menu_categories ─────────────────────────────────────────────
create table public.menu_categories (
  id              uuid primary key default gen_random_uuid(),
  slug            text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  kind            text not null check (kind in ('food', 'drinks')),
  name_sq         text not null,
  name_en         text not null,
  description_sq  text,
  description_en  text,
  highlight       text check (highlight in ('day', 'night')),
  sort_order      integer not null default 0,
  published       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
create index menu_categories_order_idx on public.menu_categories (kind, sort_order);

-- ── menu_items ──────────────────────────────────────────────────
create table public.menu_items (
  id                  uuid primary key default gen_random_uuid(),
  slug                text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id         uuid not null references public.menu_categories (id) on delete restrict,
  name_sq             text not null check (char_length(name_sq) between 1 and 120),
  name_en             text not null check (char_length(name_en) between 1 and 120),
  description_sq      text,
  description_en      text,
  ingredients_sq      text,
  ingredients_en      text,
  price_cents         integer check (price_cents is null or price_cents between 0 and 100000),
  image_url           text,
  available           boolean not null default true,
  dietary_tags        text[] not null default '{}'
                      check (dietary_tags <@ array['vegetarian','vegan','gluten-free','spicy']::text[]),
  allergens           text[] not null default '{}'
                      check (allergens <@ array['gluten','crustaceans','eggs','fish','peanuts','soy','milk','nuts','celery','mustard','sesame','sulphites','lupin','molluscs']::text[]),
  allergens_verified  boolean not null default false,
  featured            boolean not null default false,
  sort_order          integer not null default 0,
  published           boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now()
);
create index menu_items_category_idx on public.menu_items (category_id, sort_order);
create index menu_items_published_idx on public.menu_items (published) where published;
create index menu_items_featured_idx on public.menu_items (featured) where featured;

-- ── events ──────────────────────────────────────────────────────
create table public.events (
  id                   uuid primary key default gen_random_uuid(),
  slug                 text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_sq             text not null,
  title_en             text not null,
  description_sq       text not null default '',
  description_en       text not null default '',
  category             text not null default 'live-music'
                       check (category in ('live-music','saxophone','dj','special','cocktails','seasonal')),
  starts_at            timestamptz not null,
  ends_at              timestamptz,
  performer            text,
  poster_url           text,
  ticket_info_sq       text,
  ticket_info_en       text,
  reservation_enabled  boolean not null default true,
  status               text not null default 'scheduled'
                       check (status in ('scheduled','few_tables','sold_out','cancelled')),
  featured             boolean not null default false,
  published            boolean not null default false,
  archived             boolean not null default false,
  created_at           timestamptz not null default now(),
  updated_at           timestamptz not null default now(),
  constraint events_time_order check (ends_at is null or ends_at > starts_at)
);
create index events_starts_idx on public.events (starts_at);
create index events_public_idx on public.events (published, archived, starts_at);

-- ── reservation_settings (single row) ──────────────────────────
create table public.reservation_settings (
  id                     smallint primary key default 1 check (id = 1),
  enabled                boolean not null default true,
  timezone               text not null default 'Europe/Belgrade',
  min_party_size         smallint not null default 1 check (min_party_size >= 1),
  max_party_size         smallint not null default 10 check (max_party_size between 1 and 100),
  slot_interval_minutes  smallint not null default 30 check (slot_interval_minutes between 5 and 240),
  min_notice_minutes     integer not null default 120 check (min_notice_minutes between 0 and 10080),
  max_days_ahead         smallint not null default 60 check (max_days_ahead between 1 and 365),
  -- [{ "weekday": 1, "start": "09:00", "end": "22:00" }, …]  (Europe/Belgrade)
  windows                jsonb not null default '[]'::jsonb check (jsonb_typeof(windows) = 'array'),
  updated_at             timestamptz not null default now(),
  constraint party_range check (min_party_size <= max_party_size)
);

-- ── blocked_dates ───────────────────────────────────────────────
create table public.blocked_dates (
  id          uuid primary key default gen_random_uuid(),
  date        date not null unique,
  reason      text,
  created_at  timestamptz not null default now()
);

-- ── reservations (PRIVATE) ──────────────────────────────────────
create table public.reservations (
  id                uuid primary key default gen_random_uuid(),
  reference         text not null unique check (reference ~ '^LOLA-[A-Z0-9]{6}$'),
  idempotency_key   uuid not null unique,
  status            text not null default 'pending'
                    check (status in ('pending','confirmed','declined','cancelled','completed','no_show')),
  reservation_date  date not null,
  reservation_time  time not null,
  starts_at         timestamptz not null,
  party_size        smallint not null check (party_size between 1 and 100),
  event_id          uuid references public.events (id) on delete set null,
  guest_name        text not null check (char_length(guest_name) between 2 and 80),
  guest_phone       text not null check (char_length(guest_phone) between 6 and 24),
  guest_email       text not null check (char_length(guest_email) <= 160),
  occasion          text check (occasion in ('birthday','anniversary','date','business','celebration','other')),
  notes             text check (char_length(notes) <= 500),
  locale            text not null default 'sq' check (locale in ('sq','en')),
  internal_notes    text,
  ip_hash           text,
  status_changed_at timestamptz,
  status_changed_by uuid references auth.users (id) on delete set null,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index reservations_date_idx on public.reservations (reservation_date, reservation_time);
create index reservations_status_idx on public.reservations (status, reservation_date);
create index reservations_created_idx on public.reservations (created_at desc);
create index reservations_phone_idx on public.reservations (guest_phone, created_at desc);

-- ── gallery_images ──────────────────────────────────────────────
create table public.gallery_images (
  id          uuid primary key default gen_random_uuid(),
  src         text not null,
  alt_sq      text not null check (char_length(alt_sq) between 3 and 300),
  alt_en      text not null check (char_length(alt_en) between 3 and 300),
  caption_sq  text,
  caption_en  text,
  category    text not null default 'interior'
              check (category in ('interior','entrance','drinks','food','details','people','night')),
  mode        text not null default 'both' check (mode in ('day','night','both')),
  width       integer not null check (width > 0),
  height      integer not null check (height > 0),
  sort_order  integer not null default 0,
  published   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index gallery_order_idx on public.gallery_images (published, sort_order);

-- ── content_sections (editable homepage copy) ──────────────────
create table public.content_sections (
  key         text primary key check (key ~ '^[a-z0-9_.-]+$'),
  value_sq    text not null default '',
  value_en    text not null default '',
  published   boolean not null default true,
  updated_at  timestamptz not null default now()
);

-- ── notification_logs (PRIVATE) ─────────────────────────────────
create table public.notification_logs (
  id              uuid primary key default gen_random_uuid(),
  reservation_id  uuid references public.reservations (id) on delete cascade,
  channel         text not null default 'email' check (channel in ('email')),
  recipient_type  text not null check (recipient_type in ('restaurant','guest')),
  status          text not null check (status in ('sent','failed','skipped')),
  provider_id     text,
  error           text,
  created_at      timestamptz not null default now()
);
create index notification_logs_res_idx on public.notification_logs (reservation_id);

-- ── updated_at triggers ─────────────────────────────────────────
do $$
declare t text;
begin
  foreach t in array array[
    'admin_profiles','business_settings','opening_hours','special_opening_hours',
    'menu_categories','menu_items','events','reservation_settings','reservations',
    'gallery_images','content_sections'
  ] loop
    execute format('create trigger %I_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t, t);
  end loop;
end $$;

-- ════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ════════════════════════════════════════════════════════════════
alter table public.admin_profiles        enable row level security;
alter table public.business_settings     enable row level security;
alter table public.opening_hours         enable row level security;
alter table public.special_opening_hours enable row level security;
alter table public.menu_categories       enable row level security;
alter table public.menu_items            enable row level security;
alter table public.events                enable row level security;
alter table public.reservation_settings  enable row level security;
alter table public.blocked_dates         enable row level security;
alter table public.reservations          enable row level security;
alter table public.gallery_images        enable row level security;
alter table public.content_sections      enable row level security;
alter table public.notification_logs     enable row level security;

-- admin_profiles: admins can read the team list; nobody writes from the client
create policy admin_profiles_read on public.admin_profiles
  for select to authenticated using (public.is_admin());

-- public, non-sensitive settings
create policy business_settings_read on public.business_settings for select to anon, authenticated using (true);
create policy business_settings_admin on public.business_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy opening_hours_read on public.opening_hours for select to anon, authenticated using (true);
create policy opening_hours_admin on public.opening_hours for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy special_hours_read on public.special_opening_hours for select to anon, authenticated using (true);
create policy special_hours_admin on public.special_opening_hours for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy reservation_settings_read on public.reservation_settings for select to anon, authenticated using (true);
create policy reservation_settings_admin on public.reservation_settings for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy blocked_dates_read on public.blocked_dates for select to anon, authenticated using (true);
create policy blocked_dates_admin on public.blocked_dates for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- published content only for the public; admins see everything
create policy menu_categories_read on public.menu_categories for select to anon, authenticated
  using (published or public.is_admin());
create policy menu_categories_admin on public.menu_categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy menu_items_read on public.menu_items for select to anon, authenticated
  using (published or public.is_admin());
create policy menu_items_admin on public.menu_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy events_read on public.events for select to anon, authenticated
  using ((published and not archived) or public.is_admin());
create policy events_admin on public.events for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy gallery_read on public.gallery_images for select to anon, authenticated
  using (published or public.is_admin());
create policy gallery_admin on public.gallery_images for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy content_read on public.content_sections for select to anon, authenticated
  using (published or public.is_admin());
create policy content_admin on public.content_sections for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- reservations: NO anonymous access. Inserted by the server (service role).
create policy reservations_admin_read on public.reservations for select to authenticated
  using (public.is_admin());
create policy reservations_admin_update on public.reservations for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

create policy notification_logs_admin_read on public.notification_logs for select to authenticated
  using (public.is_admin());

-- Explicitly revoke direct table privileges on private tables from anon
revoke all on public.reservations from anon;
revoke all on public.notification_logs from anon;
revoke all on public.admin_profiles from anon;

-- ════════════════════════════════════════════════════════════════
-- STORAGE: public "media" bucket for menu, event and gallery images
-- ════════════════════════════════════════════════════════════════
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 8388608, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do nothing;

create policy media_public_read on storage.objects for select to anon, authenticated
  using (bucket_id = 'media');
create policy media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
create policy media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
create policy media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
