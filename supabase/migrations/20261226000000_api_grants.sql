-- ════════════════════════════════════════════════════════════════
-- LOLA DOWNTOWN: explicit table privileges for the Supabase API roles
--
-- Older Supabase projects granted every new table in `public` to anon,
-- authenticated and service_role automatically; the earlier migrations
-- relied on that. New projects no longer do, so the API gets
-- "permission denied for table …". This grants exactly what the site
-- needs. Row Level Security (unchanged) still decides which ROWS each
-- role may see or change.
--
--   anon          → SELECT on public content only (no writes at all;
--                   reservations and contact messages are inserted
--                   server-side with the service role)
--   authenticated → read/write; RLS limits every table to admins except
--                   the public-read policies
--   service_role  → full access (server only, never in the browser)
--
-- Safe to run more than once.
-- ════════════════════════════════════════════════════════════════

grant usage on schema public to anon, authenticated, service_role;

-- Server (service-role key)
grant select, insert, update, delete on all tables in schema public to service_role;

-- Signed-in users: RLS policies restrict this to admins (is_admin())
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Visitors: read-only, public content only
revoke all on all tables in schema public from anon;
grant select on
  public.business_settings,
  public.opening_hours,
  public.special_opening_hours,
  public.reservation_settings,
  public.blocked_dates,
  public.menu_categories,
  public.menu_items,
  public.events,
  public.gallery_images,
  public.content_sections,
  public.cms_published
to anon;
