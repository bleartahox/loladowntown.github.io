-- ════════════════════════════════════════════════════════════════
-- LOLA DOWNTOWN: page CMS + contact inbox
--
-- Content model: one JSON document per page SECTION (e.g. "home.hero").
-- The shape of each document is defined in code (src/lib/cms/registry.ts)
-- and validated on save. Text entries override the bundled translations
-- (messages/sq.json, messages/en.json), which stay as the fallback.
--
--   cms_published  what the public website shows (readable by anyone)
--   cms_drafts     work in progress (admins only)
--   cms_revisions  every published version, for restoring (admins only)
--   media_assets   every uploaded image, never deleted on replace (admins only)
--   contact_messages  contact-form submissions (PRIVATE, admins only)
-- ════════════════════════════════════════════════════════════════

-- ── CMS: published content (public) ────────────────────────────
create table public.cms_published (
  section_id    text primary key check (section_id ~ '^[a-z0-9-]+\.[a-z0-9-]+$'),
  content       jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  version       integer not null default 1 check (version >= 1),
  published_at  timestamptz not null default now(),
  published_by  uuid references auth.users (id) on delete set null
);

-- ── CMS: drafts (admins only) ───────────────────────────────────
create table public.cms_drafts (
  section_id    text primary key check (section_id ~ '^[a-z0-9-]+\.[a-z0-9-]+$'),
  content       jsonb not null default '{}'::jsonb check (jsonb_typeof(content) = 'object'),
  base_version  integer,
  updated_at    timestamptz not null default now(),
  updated_by    uuid references auth.users (id) on delete set null
);

-- ── CMS: revision history (admins only) ─────────────────────────
create table public.cms_revisions (
  id            uuid primary key default gen_random_uuid(),
  section_id    text not null check (section_id ~ '^[a-z0-9-]+\.[a-z0-9-]+$'),
  version       integer not null check (version >= 1),
  content       jsonb not null check (jsonb_typeof(content) = 'object'),
  published_at  timestamptz not null default now(),
  published_by  uuid references auth.users (id) on delete set null,
  unique (section_id, version)
);
create index cms_revisions_section_idx on public.cms_revisions (section_id, version desc);

-- ── Media library (admins only) ─────────────────────────────────
-- Files live in the public "media" bucket. Rows are kept when an image is
-- replaced, so earlier images can be put back from the library.
create table public.media_assets (
  id           uuid primary key default gen_random_uuid(),
  path         text not null unique,
  url          text not null check (url ~ '^https://'),
  mime         text not null check (mime in ('image/jpeg','image/png','image/webp','image/avif')),
  bytes        integer check (bytes is null or bytes between 1 and 8388608),
  width        integer check (width is null or width > 0),
  height       integer check (height is null or height > 0),
  label        text check (label is null or char_length(label) <= 200),
  uploaded_by  uuid references auth.users (id) on delete set null,
  created_at   timestamptz not null default now()
);
create index media_assets_created_idx on public.media_assets (created_at desc);

-- ── Contact messages (PRIVATE) ──────────────────────────────────
create table public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 2 and 100),
  email        text not null check (char_length(email) between 3 and 190 and email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  phone        text check (phone is null or char_length(phone) between 6 and 25),
  message      text not null check (char_length(message) between 10 and 2000),
  locale       text not null default 'sq' check (locale in ('sq','en')),
  status       text not null default 'unread' check (status in ('unread','read','archived')),
  ip_hash      text,
  read_at      timestamptz,
  archived_at  timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create index contact_messages_status_idx on public.contact_messages (status, created_at desc);
create index contact_messages_created_idx on public.contact_messages (created_at desc);
create index contact_messages_ip_idx on public.contact_messages (ip_hash, created_at desc);

create trigger contact_messages_updated_at before update on public.contact_messages
  for each row execute function public.set_updated_at();
create trigger cms_drafts_updated_at before update on public.cms_drafts
  for each row execute function public.set_updated_at();

-- ── Publishing: one section, one transaction ────────────────────
-- Writes the new published version, records it in the history and
-- clears that section's draft. Other sections are never touched.
-- SECURITY INVOKER: row level security applies, so only admins succeed.
create or replace function public.cms_publish(p_section text, p_content jsonb)
returns integer
language plpgsql security invoker set search_path = public as $$
declare
  v_version integer;
begin
  if not public.is_admin() then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if p_content is null or jsonb_typeof(p_content) <> 'object' then
    raise exception 'content must be a JSON object' using errcode = '22023';
  end if;

  insert into public.cms_published as p (section_id, content, version, published_at, published_by)
  values (p_section, p_content, 1, now(), auth.uid())
  on conflict (section_id) do update
    set content = excluded.content,
        version = p.version + 1,
        published_at = now(),
        published_by = auth.uid()
  returning version into v_version;

  insert into public.cms_revisions (section_id, version, content, published_by)
  values (p_section, v_version, p_content, auth.uid());

  delete from public.cms_drafts where section_id = p_section;
  return v_version;
end $$;

revoke all on function public.cms_publish(text, jsonb) from public, anon;
grant execute on function public.cms_publish(text, jsonb) to authenticated;

-- ════════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ════════════════════════════════════════════════════════════════
alter table public.cms_published    enable row level security;
alter table public.cms_drafts       enable row level security;
alter table public.cms_revisions    enable row level security;
alter table public.media_assets     enable row level security;
alter table public.contact_messages enable row level security;

-- Published content is public; only admins change it.
create policy cms_published_read on public.cms_published for select to anon, authenticated using (true);
create policy cms_published_admin on public.cms_published for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Drafts, history and the media library: admins only.
create policy cms_drafts_admin on public.cms_drafts for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy cms_revisions_admin on public.cms_revisions for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy media_assets_admin on public.media_assets for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Contact messages: NO anonymous access. Inserted by the server (service role).
create policy contact_messages_admin_read on public.contact_messages for select to authenticated
  using (public.is_admin());
create policy contact_messages_admin_update on public.contact_messages for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
create policy contact_messages_admin_delete on public.contact_messages for delete to authenticated
  using (public.is_admin());

revoke all on public.cms_drafts, public.cms_revisions, public.media_assets, public.contact_messages from anon;

-- ── Carry over hero photos set in the old Settings form ─────────
-- (business_settings.hero_*_image). The CMS "Home → Hero" section is now
-- the place to change them; the old columns remain as a fallback.
insert into public.cms_published (section_id, content)
select 'home.hero',
       jsonb_build_object('i', jsonb_strip_nulls(jsonb_build_object(
         'home.hero.day',   case when hero_day_image   is not null then jsonb_build_object('src', hero_day_image)   end,
         'home.hero.night', case when hero_night_image is not null then jsonb_build_object('src', hero_night_image) end)))
from public.business_settings
where id = 1 and (hero_day_image is not null or hero_night_image is not null)
on conflict (section_id) do nothing;
