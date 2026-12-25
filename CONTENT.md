# Content guide (for the Lola team)

Everything below is done at **/admin** on a phone or a laptop. Changes appear on the website within a few minutes.

## The golden rules

- **Only facts the owner has confirmed.** No guessed prices, ingredients, allergens, event details or opening times.
- **Allergens:** tick "Allergens verified by the kitchen" only after the kitchen has checked the list. Until then, guests see "ask our team".
- **Photos:** real photos of Lola only, and only with permission from anyone who can be recognised.
- **Write in both languages.** Albanian is the default language of the site.

## Menu

**Dashboard → Menu.**

- **Publish / Unpublish:** controls whether a dish appears on the website at all.
- **Sold out / Available again:** the dish stays visible with an "unavailable today" note.
- **Featured:** the dish can appear in the homepage "The Food" / "The Drinks" sections.
  - Food categories marked *By day* lead in Lola mode; those marked *By night* lead in Lolita mode.
- **Prices:** type them in euro, e.g. `6.50`. They are stored as cents. Leave the field empty to hide the price.
- **Order:** use the ▲ ▼ arrows.
- **Categories:** managed under **Menu → Categories**. Categories with no published dishes are hidden automatically.

Every category and dish can be linked directly, e.g. `/sq/menu?c=tapas` or `/en/menu/item/avo-cream-toast`.

## Events

**Dashboard → Events → + New event.**

- Times are Prishtina time. If the end time is after midnight, it is handled automatically.
- Upload the poster. Portrait (4:5) works best; it is shown in the electric-blue poster style.
- **Featured** events show first on the homepage.
- **Availability:** "Tables available", "Few tables left", "Fully booked" or "Cancelled".
- **Past events** disappear from "What's On" automatically. Use "Archive all past events" now and then to keep the dashboard list tidy.
- When "Guests can request a table" is on, the event page has a "Request a table" button, and the event can be chosen in the reservation form.

## Reservations

**Dashboard → Reservations.**

1. Every request arrives as **pending**, and an email is sent to the restaurant inbox.
2. Contact the guest, then press **Confirm** or **Decline**.
3. After the visit, mark it **Completed** or **No-show**.
4. Internal notes are for staff only.
5. Search by name, phone, email or reference (e.g. `LOLA-7KQ2MX`).

Guests are always told it is a *request*. The website never tells them their table is confirmed.

## Gallery

**Dashboard → Gallery → Upload a photo.**

- **Alt text:** describe the photo in Albanian and English for people using screen readers. It is required.
- **Show in:** *Lola (day)* photos lead in day mode; *Lolita (night)* photos lead in night mode.

## Settings

- **Business details:**
  - phone and Wolt link, with their "verified" switches
  - Google Maps link
  - Instagram (now under Global settings → Social media)
  - hero photos for day and night (now under Home → Hero)
- **Opening hours:** use "Till late" rather than inventing a closing time.
- **Holidays & exceptions:** closed days also block online table requests.
- **Booking rules:**
  - when online table requests are accepted
  - guest limits
  - interval between times
  - minimum notice
  - how many days ahead
- **Blocked dates:** for private events or full houses.
- **Page text and photos (CMS):** every page has its own entry in the sidebar (Home, The Place, Menu, Events, Gallery, Reservations, Contact, Privacy Policy, Global settings), split into sections. Each text has **Shqip | English** tabs; "Use original" puts the shipped text back. Save draft → Preview → Publish, per section. Published versions can be restored as a draft.
- **Messages:** what visitors send through the contact form (All / Unread / Read / Archived, search, reply by email, archive, delete).
- **Menu QR code** (Global settings → Business information): downloads are available once the live domain is configured.

## Brand voice (for new copy)

Effortlessly cool, slightly cheeky, warm and confident. The established English campaign lines are kept in English on purpose:

- "lola by day, lolita by night"
- "Tapas. Cocktails. Moments."
- "Sharing is optional. Ordering more isn't."

Albanian copy should sound like Prishtina today, not like a textbook.
