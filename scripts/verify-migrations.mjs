// Verifies supabase/migrations + seed.sql against real Postgres (PGlite, WASM)
// with minimal stubs of Supabase's auth/storage schemas, then exercises
// the Row Level Security policies as anon, a non-admin user and an admin.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const db = new PGlite();
let failures = 0;
const ok = (msg) => console.log(`  ✓ ${msg}`);
const fail = (msg) => {
  failures++;
  console.error(`  ✗ ${msg}`);
};

await db.exec(`
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  create schema storage;
  create table storage.buckets (id text primary key, name text, public boolean,
    file_size_limit bigint, allowed_mime_types text[]);
  create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
  alter table storage.objects enable row level security;
  grant usage on schema public, auth, storage to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated;
`);

console.log("Applying migrations…");
const dir = path.join(root, "supabase", "migrations");
for (const file of readdirSync(dir).sort()) {
  await db.exec(readFileSync(path.join(dir, file), "utf8"));
  ok(file);
}
// New Supabase projects do NOT grant public tables to the API roles
// automatically: the migrations must do it (20261226000000_api_grants.sql).
// Only Supabase-owned storage.objects is granted here, as Supabase does.
await db.exec(`grant select, insert, update, delete on storage.objects to anon, authenticated;`);
{
  const writes = await db.query(`
    select table_name, privilege_type from information_schema.role_table_grants
    where grantee = 'anon' and table_schema = 'public' and privilege_type <> 'SELECT'`);
  if (writes.rows.length) fail(`anon has write privileges: ${writes.rows.map((r) => `${r.table_name}:${r.privilege_type}`).join(", ")}`);
  else ok("anon has no write privilege on any public table");
  const missing = await db.query(`
    select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind = 'r'
      and not has_table_privilege('service_role', c.oid, 'select, insert, update, delete')`);
  if (missing.rows.length) fail(`service_role lacks privileges on: ${missing.rows.map((r) => r.relname).join(", ")}`);
  else ok("service_role has full privileges on every public table");
}
await db.exec(readFileSync(path.join(root, "supabase", "seed.sql"), "utf8"));
ok("seed.sql");

const ADMIN = "11111111-1111-1111-1111-111111111111";
const USER = "22222222-2222-2222-2222-222222222222";
await db.exec(`
  insert into auth.users (id, email) values ('${ADMIN}', 'admin@example.com'), ('${USER}', 'user@example.com');
  insert into public.admin_profiles (user_id, full_name, role) values ('${ADMIN}', 'Owner', 'owner');
  insert into public.menu_items (slug, category_id, name_sq, name_en, published)
    select 'published-dish', id, 'Pjatë', 'Dish', true from public.menu_categories where slug = 'tapas';
  insert into public.menu_items (slug, category_id, name_sq, name_en, published)
    select 'draft-dish', id, 'Draft', 'Draft', false from public.menu_categories where slug = 'tapas';
  insert into public.reservations (reference, idempotency_key, reservation_date, reservation_time, starts_at,
    party_size, guest_name, guest_phone, guest_email)
    values ('LOLA-ABC234', gen_random_uuid(), '2030-01-01', '19:00', '2030-01-01T18:00:00Z', 2, 'Test Guest',
    '+38343000000', 'guest@example.com');
`);

async function as(role, sub, fn) {
  await db.exec(`set role ${role}; select set_config('request.jwt.claim.sub', '${sub ?? ""}', false);`);
  try {
    return await fn();
  } finally {
    await db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
  }
}
const check = (cond, good, bad) => (cond ? ok(good) : fail(bad));
/** Rows a write affected; a missing table privilege (42501) counts as 0: refused outright. */
async function rowsWritten(sql) {
  try {
    return (await db.query(sql)).rows.length;
  } catch (e) {
    if (e.code === "42501") return 0;
    throw e;
  }
}
async function expectError(label, sql) {
  try {
    await db.query(sql);
    fail(`${label} (expected an error)`);
  } catch {
    ok(label);
  }
}

console.log("RLS as anon…");
await as("anon", null, async () => {
  const items = await db.query(`select slug from public.menu_items`);
  items.rows.length === 1 && items.rows[0].slug === "published-dish"
    ? ok("anon sees only published menu items")
    : fail(`anon menu visibility: ${JSON.stringify(items.rows)}`);
  await expectError("anon cannot read reservations", `select * from public.reservations`);
  await expectError("anon cannot read notification logs", `select * from public.notification_logs`);
  await expectError(
    "anon cannot insert reservations",
    `insert into public.reservations (reference, idempotency_key, reservation_date, reservation_time, starts_at, party_size, guest_name, guest_phone, guest_email) values ('LOLA-XYZ234', gen_random_uuid(), '2030-01-01','19:00','2030-01-01T18:00:00Z',2,'Spam','+38343000000','x@y.z')`,
  );
  const upd = await rowsWritten(`update public.menu_items set price_cents = 1 returning id`);
  upd === 0 ? ok("anon cannot update menu items") : fail("anon updated a menu item");
  const hours = await db.query(`select count(*)::int as n from public.opening_hours`);
  hours.rows[0].n === 7 ? ok("anon can read opening hours") : fail("opening hours not readable");
});

console.log("RLS as authenticated non-admin…");
await as("authenticated", USER, async () => {
  const r = await db.query(`select * from public.reservations`);
  r.rows.length === 0 ? ok("non-admin sees no reservations") : fail("non-admin can read reservations");
  const u = await db.query(`update public.business_settings set phone = 'x' returning id`);
  u.rows.length === 0 ? ok("non-admin cannot change settings") : fail("non-admin changed settings");
  const d = await db.query(`select slug from public.menu_items where slug = 'draft-dish'`);
  d.rows.length === 0 ? ok("non-admin cannot see drafts") : fail("non-admin sees drafts");
});

console.log("RLS as admin…");
await as("authenticated", ADMIN, async () => {
  const r = await db.query(`select reference from public.reservations`);
  r.rows.length === 1 ? ok("admin reads reservations") : fail("admin cannot read reservations");
  const u = await db.query(`update public.reservations set status = 'confirmed' returning status`);
  u.rows[0]?.status === "confirmed" ? ok("admin confirms reservation") : fail("admin cannot update reservation");
  const d = await db.query(`select slug from public.menu_items`);
  d.rows.length === 2 ? ok("admin sees drafts") : fail("admin draft visibility");
  await db.query(`insert into public.blocked_dates (date, reason) values ('2030-12-24', 'Private event')`);
  ok("admin blocks a date");
});

console.log("CMS + contact messages…");
await db.exec(`
  insert into public.cms_published (section_id, content) values ('home.hero', '{"t":{"hero.dayLine1":{"en":"Live"}}}');
  insert into public.cms_drafts (section_id, content) values ('home.hero', '{"t":{"hero.dayLine1":{"en":"Secret draft"}}}');
  insert into public.cms_drafts (section_id, content) values ('home.intro', '{"t":{"intro.body":{"en":"Other draft"}}}');
`);
await db.query(`set role service_role`);
await db.query(`insert into public.contact_messages (name, email, message) values ('Arta', 'arta@example.com', 'A table for eight on Friday?')`);
await db.exec(`reset role`);
ok("server (service role) stores a contact message");

await as("anon", null, async () => {
  const pub = await db.query(`select section_id from public.cms_published`);
  check(pub.rows.length === 1, "anon reads published content", "anon cannot read published content");
  await expectError("anon cannot read drafts", `select * from public.cms_drafts`);
  await expectError("anon cannot read revisions", `select * from public.cms_revisions`);
  await expectError("anon cannot read the media library", `select * from public.media_assets`);
  await expectError("anon cannot read contact messages", `select * from public.contact_messages`);
  await expectError("anon cannot insert contact messages", `insert into public.contact_messages (name, email, message) values ('Spam', 'x@y.zz', 'spam spam spam')`);
  await expectError("anon cannot publish", `select public.cms_publish('home.hero', '{}'::jsonb)`);
  const w = await rowsWritten(`update public.cms_published set content = '{}' returning section_id`);
  check(w === 0, "anon cannot change published content", "anon changed published content");
});

await as("authenticated", USER, async () => {
  const d = await db.query(`select * from public.cms_drafts`);
  check(d.rows.length === 0, "non-admin sees no drafts", "non-admin sees drafts");
  const m = await db.query(`select * from public.contact_messages`);
  check(m.rows.length === 0, "non-admin sees no contact messages", "non-admin reads contact messages");
  await expectError("non-admin cannot publish", `select public.cms_publish('home.hero', '{}'::jsonb)`);
});

await as("authenticated", ADMIN, async () => {
  const v1 = await db.query(`select public.cms_publish('home.hero', '{"t":{"hero.dayLine1":{"en":"Published v2"}}}'::jsonb) as v`);
  check(v1.rows[0].v === 2, "admin publishes a section (version 2)", `publish version ${JSON.stringify(v1.rows)}`);
  const d = await db.query(`select section_id from public.cms_drafts order by section_id`);
  check(JSON.stringify(d.rows.map((r) => r.section_id)) === '["home.intro"]', "publishing clears only that section's draft", `drafts after publish: ${JSON.stringify(d.rows)}`);
  await db.query(`select public.cms_publish('home.hero', '{}'::jsonb)`);
  const r = await db.query(`select version from public.cms_revisions where section_id = 'home.hero' order by version`);
  check(r.rows.length === 2 && r.rows[1].version === 3, "every publish is kept in the history", `revisions ${JSON.stringify(r.rows)}`);
  const m = await db.query(`update public.contact_messages set status = 'read', read_at = now() returning status`);
  check(m.rows[0]?.status === "read", "admin marks a message as read", "admin cannot update messages");
  const del = await db.query(`delete from public.contact_messages returning id`);
  check(del.rows.length === 1, "admin deletes a message", "admin cannot delete messages");
});

console.log("Constraints…");
await expectError("rejects a malformed section id", `insert into public.cms_drafts (section_id) values ('Home Hero')`);
await expectError("rejects non-object content", `insert into public.cms_published (section_id, content) values ('a.b', '[]')`);
await expectError("rejects an invalid contact email", `insert into public.contact_messages (name, email, message) values ('Arta', 'nope', 'Long enough message')`);
await expectError("rejects an unknown message status", `insert into public.contact_messages (name, email, message, status) values ('Arta', 'a@b.cc', 'Long enough message', 'spam')`);
await expectError("rejects a too-short message", `insert into public.contact_messages (name, email, message) values ('Arta', 'a@b.cc', 'hi')`);
await expectError(
  "rejects invalid reservation status",
  `update public.reservations set status = 'maybe'`,
);
await expectError(
  "rejects unknown allergen",
  `update public.menu_items set allergens = array['bananas']`,
);
await expectError(
  "rejects 'till late' with a closing time",
  `update public.opening_hours set closes_at = '02:00' where weekday = 1`,
);
await expectError("rejects bad reference format", `update public.reservations set reference = 'X'`);

await db.close();
if (failures) {
  console.error(`\n${failures} check(s) failed`);
  process.exit(1);
}
console.log("\nAll migration and RLS checks passed.");
