-- ════════════════════════════════════════════════════════════════
-- LOLA DOWNTOWN: base seed (verified facts only)
-- Contains only information published by the venue. Menu items,
-- events and gallery images are added by staff in the dashboard.
-- ════════════════════════════════════════════════════════════════

insert into public.business_settings (id, phone, phone_verified, maps_url, delivery_url, delivery_verified)
values (
  1,
  '+383 43 843 481',          -- ⚠ preliminary: verify, then set phone_verified = true
  false,
  'https://www.google.com/maps/search/?api=1&query=Lola%20Downtown%2C%20Rr.%20Ali%20Pash%C3%AB%20Tepelena%2C%20Prishtina%2C%20Kosovo',
  'https://wolt.com/en/xkx/pristina/restaurant/lola-2', -- ⚠ verify, then set delivery_verified = true
  false
)
on conflict (id) do nothing;

-- Instagram bio: Mon–Sat 08:00 – Till late · Sunday from 17:00
insert into public.opening_hours (weekday, closed, opens_at, closes_at, closes_late) values
  (0, false, '17:00', null, false),
  (1, false, '08:00', null, true),
  (2, false, '08:00', null, true),
  (3, false, '08:00', null, true),
  (4, false, '08:00', null, true),
  (5, false, '08:00', null, true),
  (6, false, '08:00', null, true)
on conflict (weekday) do nothing;

-- Booking rules start EMPTY: the owner must define bookable windows
-- in the dashboard (Settings → Booking availability) before tables
-- can be requested online.
insert into public.reservation_settings (id, enabled, windows)
values (1, true, '[]'::jsonb)
on conflict (id) do nothing;

-- Menu category structure (names only, no items)
insert into public.menu_categories (slug, kind, name_sq, name_en, highlight, sort_order) values
  ('breakfast',    'food',   'Mëngjes',          'Breakfast',    'day',   10),
  ('brunch',       'food',   'Brunch',           'Brunch',       'day',   20),
  ('tapas',        'food',   'Tapas',            'Tapas',        'night', 30),
  ('night-bites',  'food',   'Kafshata nate',    'Night Bites',  'night', 40),
  ('sandwiches',   'food',   'Sanduiçë',         'Sandwiches',   null,    50),
  ('street-food',  'food',   'Street food',      'Street Food',  null,    60),
  ('wraps',        'food',   'Wraps',            'Wraps',        null,    70),
  ('pasta',        'food',   'Pasta',            'Pasta',        null,    80),
  ('salads',       'food',   'Sallata',          'Salads',       null,    90),
  ('desserts',     'food',   'Ëmbëlsira',        'Desserts',     null,   100),
  ('coffee',       'drinks', 'Kafe',             'Coffee',       'day',  110),
  ('fresh-drinks', 'drinks', 'Pije të freskëta', 'Fresh Drinks', 'day',  120),
  ('cocktails',    'drinks', 'Kokteje',          'Cocktails',    'night',130),
  ('wine',         'drinks', 'Verë',             'Wine',         'night',140),
  ('beer',         'drinks', 'Birra',            'Beer',         null,   150)
on conflict (slug) do nothing;
