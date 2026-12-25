# Launch checklist

## Owner verification (business facts)
- [ ] Phone number **+383 43 843 481** is correct. Then tick "verified" in Settings.
- [ ] Wolt link **https://wolt.com/en/xkx/pristina/restaurant/lola-2** is Lola's. Then tick "verified". (The "Lola, to go" section only appears in production once verified.)
- [ ] Exact Google Maps place link pasted in Settings. The current one is an encoded address search, not a pinned place.
- [ ] Opening hours are right: Mon–Sat 08:00 – till late, Sun from 17:00.
- [ ] Public email address, if any.
- [ ] Privacy policy reviewed by the owner or a legal adviser. It is currently marked as a draft. Add the contact email.

## Content
- [ ] Original logo installed and favicon replaced (ASSETS.md).
- [ ] Real photography for the hero (day and night), The Place, The Drinks and the Gallery.
- [ ] Full menu entered in both languages, with confirmed prices.
- [ ] Allergens verified by the kitchen, dish by dish.
- [ ] Demo content no longer visible. It disappears automatically once Supabase is connected; check that no **Example** badges remain.
- [ ] Upcoming events added, or the empty state ("Something's always happening") accepted.
- [ ] Albanian copy read through by a native speaker from Prishtina.

## Reservations
- [ ] Booking windows, guest limits, notice and days-ahead defined (Reservations → Booking rules).
- [ ] Test request submitted on the live site. Check the email arrives at `RESERVATION_NOTIFY_EMAIL` and the guest copy arrives.
- [ ] Staff know the confirm/decline routine and who checks the dashboard when.

## Technical
- [ ] `NEXT_PUBLIC_SITE_URL` set to the final domain. Check that `robots.txt` now allows indexing.
- [ ] Supabase sign-ups disabled; only intended people in `admin_profiles`.
- [ ] `SUPABASE_SERVICE_ROLE_KEY` set only in server environment variables, never in a `NEXT_PUBLIC_*` variable.
- [ ] `npm run check` and `npm run test:e2e` pass against the production configuration.
- [ ] Lighthouse run on the live domain (mobile and desktop). Record the real scores.
- [ ] Menu QR code downloaded, printed, test-scanned at a table.
- [ ] Sitemap submitted to Google Search Console. Google Business Profile links to the site.
- [ ] Cross-check on a real iPhone and Android phone (Instagram in-app browser too).
