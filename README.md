# Lola Downtown: website

**Lola by day. Lolita by night.**
This is the website for Lola Downtown, a café, kitchen and cocktail bar at Rr. Ali Pashë Tepelena, Prishtina, Kosovo.

The site has two personalities you can switch between: Lola (day) and Lolita (night). It includes:

- a printed-menu-style digital menu for QR codes
- a "What's On" events system
- a gallery
- table requests stored in a database
- a staff dashboard

The site is bilingual. Albanian is the default; English is available.

| | |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack), React 19, TypeScript |
| Styling | Tailwind CSS 4 + CSS custom properties (semantic day/night tokens) |
| i18n | next-intl 4: `/sq/…` (default) and `/en/…` |
| Data | Supabase (Postgres + RLS, Auth, Storage) |
| Forms | React Hook Form + Zod 4, libphonenumber-js (Kosovo + international) |
| Email | Resend |
| Tests | Vitest (unit), PGlite (SQL/RLS), Playwright (browser) |

## Run it locally

Requirements: Node.js 20.9 or newer (developed on Node 26).

```bash
npm install
npm run dev            # http://localhost:3000  → redirects to /sq
```

No configuration is needed: without Supabase variables the site runs in **demo mode** (see below).

```bash
npm run typecheck      # TypeScript
npm run lint           # ESLint
npm test               # unit tests (Vitest)
npm run test:sql       # applies the migrations to an in-memory Postgres and checks RLS
npm run build          # production build
npx playwright install chromium   # once
npm run test:e2e       # browser tests (desktop + mobile) against `next start` on :3100
npm run check          # typecheck + lint + unit + SQL + build
node scripts/screenshots.mjs http://localhost:3000 ./screenshots /sq /sq/menu   # day/night screenshots at 1440 and 390
```

## Demo mode and production mode

| | Demo mode (no Supabase env) | Production |
|---|---|---|
| Menu, events, gallery | Sample content from `src/content/demo`, each item marked **Example** | Published rows from Supabase |
| Photography | Art-directed SVG placeholders tagged "Photo to come" | Uploaded original photos |
| Reservations | The form validates fully. On submit, the API answers `demo` and the page says **nothing was sent**. | Saved as *pending*; staff notified by email |
| Admin `/admin` | **Locked**: no login, no data | Supabase Auth, invited staff only |
| Phone / Wolt link | Shown with a "to be verified" note | Hidden until marked verified |
| Search engines | `robots.txt` disallows everything until a real `NEXT_PUBLIC_SITE_URL` is set | Indexed; sitemap lists real content only |

A reservation is never shown as successful unless it was actually stored.

## How it is built

```
src/
  app/
    [locale]/            public pages: home, menu (+ item), about, events (+ [slug]),
                         gallery, reservations, contact, privacy, 404
    admin/               staff dashboard (own <html>, English, noindex)
      (panel)/           overview, reservations, menu (+ categories), events, gallery, settings
      actions.ts         every mutation: server action + requireAdmin() + RLS
    api/reservations     table-request endpoint (rate limit, honeypot, slot re-check, idempotency)
    api/menu-qr          downloadable QR (only with a production URL)
    sitemap.ts, robots.ts, icon.svg, [locale]/opengraph-image.tsx
  components/            home sections, layout (header, switch, mobile menu…), art, brand, admin
  config/site.ts         ONE place for business facts, theme hours, opening hours
  content/demo/          demo content (never used when Supabase is configured)
  lib/                   data access, time zone, booking rules, validation, SEO, notifications
messages/sq.json, en.json   all copy (staff can override homepage lines from the dashboard)
supabase/migrations/     schema, constraints, indexes, RLS, storage bucket
supabase/seed.sql        business settings, hours, categories (no booking windows: owner sets them)
```

### The day/night switch

- **No flash of the wrong theme.** A tiny inline script in `<head>` sets `html[data-mode]` before first paint.
  - It reads the visitor's saved choice from localStorage.
  - With no saved choice, it uses Prishtina time: 06:00–18:00 means day.
- **Rendered on the server.** Both personalities are rendered on the server, and CSS shows one of them (`.only-day` / `.only-night` / `.swap`). Nothing reloads and there are no hydration mismatches.
- **The transition:**
  - It uses the View Transitions API: a directional wipe plus a sweeping yellow line, about 900 ms.
  - Browsers without that API get a CSS crossfade.
  - With reduced motion, the switch is instant.
- **Never during a form.** The automatic time-based suggestion never changes the theme while someone is typing in a form. A manual choice always wins.
- **Opening hours are separate.** The theme hours are a visual setting, independent of the business's opening hours and booking rules.

### Motion

Everything is CSS: the door intro, reveals, arch masks, SVG line drawing, the stamp, scroll-linked parallax via `animation-timeline`, and page transitions.

Motion for React and GSAP were **deliberately not installed**. The site needed no orchestration that CSS could not do. Leaving them out keeps the client JavaScript small and makes reduced-motion handling trivial. If a future effect truly needs them, add them only for that component.

On phones and low-power devices (viewport under 768px, 2 CPU cores or fewer, or Save-Data on), the door intro runs as a lighter yellow split reveal. The full doors measured about 1.6s of main-thread blocking on a throttled mobile CPU, which the brief's fallback rule covers.

### Placeholder art

The temporary scene illustrations live as static files in `public/art/*.svg`. They are generated from the React components in `src/components/art/` by `scripts/build-art.mjs`, which runs automatically before `dev` and `build`. Serving them as static files instead of inline SVG cut the homepage HTML from about 686KB to about 205KB. Once real photos are uploaded through the admin, these files are no longer used.

### Security

- **Row Level Security on every table.**
  - Anonymous visitors can only read published public content.
  - `reservations` and `notification_logs` are never readable by the public.
- **Reservation inserts happen only on the server**, with the service-role key. That key is never sent to the browser.
- **Admin pages and actions call `requireAdmin()`.** It checks for a signed-in user who has an active row in `admin_profiles`. The database checks again through `is_admin()`. There is no public sign-up.
- **Spam and abuse protection:**
  - a per-IP rate limit
  - a honeypot field
  - a minimum time to fill the form
  - server-side re-validation of the date and time slot
  - an idempotency key
  - duplicate detection (same phone, same slot)
- **Security headers** are set, and `/admin` is marked noindex.

See [DEPLOYMENT.md](DEPLOYMENT.md) to go live, [CONTENT.md](CONTENT.md) for editing, [ASSETS.md](ASSETS.md) for photography and [LAUNCH-CHECKLIST.md](LAUNCH-CHECKLIST.md) before launch.

## Development notes

- The project lives in a OneDrive folder. Turbopack's first compile there is slow (20–30 s), and OneDrive file locks can break `npm install` / `create-next-app`. Moving the folder outside OneDrive makes development noticeably faster.
- `AGENTS.md` is generated by `next dev`.
- The dashboard is in English by design: it is a staff tool. The public site is bilingual.
