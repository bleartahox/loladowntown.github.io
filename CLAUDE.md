@AGENTS.md

# Lola Downtown website: notes for Claude

Website for LOLA DOWNTOWN (Prishtina, Kosovo), concept "Lola by day. Lolita by night."
The full original brief and design decisions are summarised in README.md; content rules in CONTENT.md; assets in ASSETS.md; launch steps in LAUNCH-CHECKLIST.md and DEPLOYMENT.md.

## Status (as of 2026-12-21)

- The whole site is built: all pages in /sq (default) and /en, menu, events, gallery, 3-step reservations, protected admin dashboard, Supabase migrations with RLS, SEO, docs.
- Runs in **demo mode** (no Supabase env): reservations answer honestly that they can't be sent; admin is locked.
- Last checks (2026-12-25, after the CMS): tsc OK; ESLint 0 errors, 17 warnings (same as before the CMS); Vitest 68/68; SQL/RLS checks pass; build 75/75 pages; Playwright 41 passed, 1 skipped.
- Lighthouse (local, demo): home 86 mobile / 99 desktop performance; accessibility 97–100. Not re-run after the last two a11y fixes.
- Live Supabase and Resend have never been tested.
- 2026-12-22: code is on GitHub (public) at github.com/bleartahox/loladowntown.github.io, branch main. Vercel project blearta/lola-downtown (account bleartahox) is connected to it: every push to main deploys to https://lola-downtown.vercel.app. Since 2026-12-25 Supabase is live: Vercel has NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY and RESERVATION_IP_SALT (production + preview); localhost uses the same project via .env.local. Public pages revalidate every 60s (src/app/[locale]/layout.tsx) so edits published from localhost also reach Vercel. NEXT_PUBLIC_SITE_URL and Resend are not set yet.

## Page CMS (2026-12-25)

- Admin sidebar = Dashboard, Home, The Place, Menu, Events, Gallery, Reservations, Contact, Privacy Policy, Messages, Global settings (src/components/admin/nav.ts, collapsible AdminNav).
- Content model: src/lib/cms/registry.ts (pages → sections → text/list/sections/link/image fields). Text fields ARE next-intl keys; messages/*.json stay the defaults. Overrides: cms_published (public) / cms_drafts / cms_revisions / media_assets (migration 20261225000000_cms.sql). Applied in src/i18n/request.ts (applyTextOverrides skips unsafe ICU); links/images via getCms() in components.
- Home-only copies of shared keys: homeEvents.*, homeGallery.*, homeReserve.*, about.finalCta. Privacy text is privacy.sections in messages.
- Preview = Draft Mode (/api/cms/preview, admin-checked) + PreviewBar. Publish = rpc cms_publish (one section, atomic) + revalidatePath("/", "layout").
- Contact form → /api/contact → contact_messages (service role); Admin → Messages. php-contact/ is no longer used by the site.
- Settings split: /admin/settings (business info, hours, holidays, QR), /admin/settings/booking, /admin/settings/social.
- Not yet run against a live Supabase: admin CMS screens were type-checked, built and covered by unit + PGlite RLS tests only.

## Waiting on the owner

- Supabase project + keys, Resend key, NEXT_PUBLIC_SITE_URL, RESERVATION_IP_SALT (see .env.example).
- Bookable times in admin settings (no closing time invented for "Till late").
- Verify phone, Wolt link, Google Maps link.
- Logo and photos (2026-12-21): cut from the owner's Instagram screenshots into public/brand/logo/king-lola.png and public/images/; mapped per scene in ART_PHOTOS (src/components/ui/Photo.tsx). Some are small (~440px wide: door-night, salads, tacos-lamp); ask for full-res originals before launch. Section numbering (01 / …) and decorative dots were removed at the owner's request.
- Real menu, prices, allergens and events.

## Design refinement (2026-12-21)

- Yellow doors play on EVERY full page load (no storage); head script in src/lib/theme-script.ts, CSS "ENTRANCE" in globals.css. Client navigation and the mode switch never replay it.
- Original artwork: src/components/brand/Artwork.tsx (LolaWoman, LolitaWoman, Muse crossfade, YellowDoor, CocktailArt, EspressoSun, NightPoster, BarArch) and Ornaments.tsx. Static copies: public/illustrations/ via scripts/build-illustrations.mjs (runs before dev/build). Every stroked element needs pathLength=1 for [data-draw].
- Footer redesigned (4 columns). Menu categories wrap (grid on phones), no horizontal scrolling anywhere. Decorative rules after descriptions removed (Eyebrow has no rule).

- The Place (/about): first screen fits 100svh (.place-hero etc. in globals.css "THE PLACE"); between day and night a .dusk-band gradient with DuskMuse (Lola → Lolita crossfade via one IntersectionObserver).
- Don't use CSS scroll-driven animations (animation-timeline) for new effects: they stopped IntersectionObserver reveals firing on /about. Mask/arch reveals are observed through their parent (RevealObserver) because a fully clipped element never intersects.

- Phones (<768px): every section fits one screen. Use max-md: for phone-only tweaks and the custom short: variant (phone AND height <740px, e.g. iPhone SE). Desktop/tablet must stay identical; long lists (menu, gallery, privacy, booking form) still scroll.

## Working on this machine

- Node is portable: in bash run `export PATH="/c/Users/blrtd/.tools/node-v26.15.1-win-x64:$PATH"` first.
- Use `MSYS_NO_PATHCONV=1` when passing paths like "/sq" as arguments in Git Bash.
- Project is on OneDrive: if the build fails with EPERM on `.next/static`, delete `.next\static` (PowerShell) and rebuild.
- Dev: `npm run dev` → http://localhost:3000/sq. E2E tests use `next start` on :3100 (`npm run build` first).
- Placeholder art is generated by `scripts/build-art.mjs` (runs before dev/build). Don't use react-dom/server in route handlers.
- Never invent business facts, allergens, cocktail recipes, events or reviews. Don't publish without the owner's approval.
