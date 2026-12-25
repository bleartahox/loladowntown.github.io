# Deployment

Target: **Vercel** + **Supabase** + **Resend**. Every step below needs the owner's accounts and approval.

## 0. Current setup: push to GitHub = deploy on Vercel

- **GitHub:** https://github.com/bleartahox/loladowntown.github.io (branch `main`, public)
- **Vercel:** project `blearta/lola-downtown` (account `bleartahox`), connected to that repository
- **Live URL:** https://lola-downtown.vercel.app

Vercel deploys automatically from GitHub. Nothing needs to be run by hand:

```bash
git add -A
git commit -m "Describe the change"
git push
```

- A push to **`main`** builds and publishes to **Production** (https://lola-downtown.vercel.app) in about 1–2 minutes.
- A push to **any other branch** creates a **Preview** deployment with its own URL; Production is unchanged.
- If a build fails, the previous version stays live. See the error under Vercel → Project → Deployments.
- Check status from the terminal: `vercel ls lola-downtown`.
- Changing environment variables does **not** trigger a deploy: redeploy from Vercel → Deployments → ⋯ → Redeploy, or push a new commit.

Supabase and Resend are not connected yet, so the live site runs in **demo mode**.

## 1. Supabase

1. Create a project. Pick an EU region (e.g. Frankfurt) to stay close to Prishtina.
2. Apply the schema: either run in the **SQL editor**, in this order, `supabase/migrations/20261218000000_init.sql`, `supabase/migrations/20261225000000_cms.sql` (page CMS + contact messages), `supabase/migrations/20261226000000_api_grants.sql` (table privileges for the API roles: new Supabase projects no longer grant them automatically, and without it every request fails with "permission denied for table"), then `supabase/seed.sql`; or use the CLI:
   ```bash
   npx supabase link --project-ref <ref>
   npx supabase db push
   psql "$DATABASE_URL" -f supabase/seed.sql
   ```
   The migrations create every table, constraint, index and RLS policy, plus the public `media` storage bucket (8 MB, images only). The CMS migration adds `cms_published` (public), `cms_drafts`, `cms_revisions`, `media_assets` and `contact_messages` (admins only) and the `cms_publish()` function.
   It was verified locally with `npm run test:sql`, which uses PGlite. It has **not yet been run against a real Supabase project**.
3. **Authentication → Providers → Email:** keep email/password enabled and **turn off "Allow new users to sign up"**.
4. Invite each staff member under **Authentication → Users → Invite**. Then grant them dashboard access:
   ```sql
   insert into public.admin_profiles (user_id, full_name, role)
   select id, 'Full Name', 'owner' from auth.users where email = 'owner@example.com';
   -- role: owner | manager | staff
   -- to remove access: update public.admin_profiles set active = false where user_id = '…';
   ```
5. Copy the **Project URL**, the **anon key** and the **service_role key** (Settings → API).

## 2. Resend (email)

1. Add and verify the sending domain (DNS records).
2. Create an API key.
3. Set `RESEND_FROM_EMAIL`, e.g. `Lola Downtown <tables@your-domain>`.
4. Set `RESERVATION_NOTIFY_EMAIL`: the inbox (or several, comma-separated) that receives new table requests.

Every email attempt is logged in `notification_logs`. A failed email never loses a request: the request is saved first, and the guest is told honestly if their copy could not be sent.

## 3. Vercel

1. Import the repository. The framework preset is **Next.js**; keep the default commands. (Done on 2026-12-22: see section 0.)
2. Add the environment variables from `.env.example` for **Production** (and Preview if wanted):

| Variable | Notes |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://<final-domain>` with no trailing slash. Enables canonical URLs, the sitemap, indexing and the menu QR code. |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public |
| `SUPABASE_SERVICE_ROLE_KEY` | **secret**: server only |
| `RESEND_API_KEY`, `RESEND_FROM_EMAIL`, `RESERVATION_NOTIFY_EMAIL` | email |
| `RESERVATION_SEND_GUEST_ACK` | `true` / `false` |
| `RESERVATION_RATE_LIMIT` | requests per IP per 10 min (default 5) |
| `RESERVATION_IP_SALT` | optional random string for hashing IPs (reservations and contact messages) |
| `CONTACT_NOTIFY_EMAIL` | optional: who is emailed about new contact messages (falls back to `RESERVATION_NOTIFY_EMAIL`). Messages are always stored in Admin → Messages. |
| `NEXT_PUBLIC_PHONE_VERIFIED`, `NEXT_PUBLIC_DELIVERY_VERIFIED` | fallbacks only: the dashboard values win once Supabase is connected |

3. Add the domain and set it as primary.
4. Redeploy after changing environment variables.

**Preview deployments:** leave `NEXT_PUBLIC_SITE_URL` unset, or set it to the preview URL. Either way `robots.txt` blocks indexing. Only a real domain enables indexing.

## 4. After the first deploy

1. Sign in at `/admin/login`.
2. **Reservations → Booking rules:** define the windows when online table requests are accepted. Until this is done, the reservation page says that online requests are not open. No times are invented from "Till late".
3. **Global settings → Business information:** paste the exact Google Maps share link. Tick "verified" for the phone and Wolt link only after the owner confirms them.
4. Add the menu (prices, verified allergens), photos, events and hero photos (see CONTENT.md and ASSETS.md). Hero and section photos are replaced per section: **Home → Hero → Day photo → Publish**.
5. **Global settings → Business information → Menu QR code:** download the PNG/SVG for the tables.
6. Submit `https://<domain>/sitemap.xml` in Google Search Console.

## Notes for scale

- The reservation rate limiter is in memory, per server instance. Combined with the honeypot, the minimum fill time, the idempotency key and the database duplicate check, it is adequate for a single restaurant. For heavy abuse, put Vercel Firewall rules in front of `/api/reservations` or move the limiter to a shared store (e.g. Upstash Redis).
- Public pages are statically generated and revalidated every 2–5 minutes (ISR). Dashboard changes call `revalidatePath`, so they appear right away.

## 5. The page CMS (Admin → Home, The Place, … Global settings)

How it works, for whoever maintains the site:

- **Defaults stay in the code.** `messages/sq.json` and `messages/en.json` are the original texts; the repository images in `public/images` are the original photos. Nothing in the CMS overwrites them.
- **Overrides live in Supabase,** one JSON document per page section (`home.hero`, `about.night`, …). The list of sections and fields is `src/lib/cms/registry.ts`. To make something new editable: add the text to both JSON files, add a field to the registry, and (for links/images) read it in the component with `getCms()`. `tests/unit/cms-registry.test.ts` checks the registry against both JSON files.
- **Drafts are private.** Save draft writes `cms_drafts` (admins only). Preview turns on Next.js Draft Mode via `/api/cms/preview` (admin check first) so the public pages show drafts; a black bar marks the preview. Publish calls `cms_publish()`, which in one transaction writes `cms_published`, records a version in `cms_revisions` and clears **only that section's** draft, then revalidates the site. No commit or redeploy is needed.
- **Restore:** each section's editor lists its published versions; "Restore as draft" loads one back for review before publishing.
- **Safety:** only registry fields are accepted; a text that would break a translation (stray `{ }`, unknown placeholders, tags) is refused when saving and skipped when rendering; links must be a site path, `https://`, `mailto:` or `tel:`; images must be site files or this project's `media` bucket, and uploads are checked by file signature. Uploaded files are never deleted on replace (media library).
- **Contact messages** are inserted by `/api/contact` with the service role after validation, honeypot, minimum fill time and a 5-per-hour-per-address limit (in memory and in the database). Visitors see "sent" only after the row is stored. `php-contact/` is no longer used by the site.
