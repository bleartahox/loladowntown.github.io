/**
 * ─────────────────────────────────────────────────────────────
 * CMS REGISTRY: every editable piece of the public website.
 *
 * Pages → sections → fields. A section is the unit that is saved as a
 * draft, previewed and published on its own.
 *
 *   text      a translation key from messages/{sq,en}.json. The JSON value
 *             stays the default; the CMS stores an override per language.
 *   list      a translation key whose value is a list of lines.
 *   sections  a translation key whose value is a list of {title, body}.
 *   link      where a button goes (internal path or https:// link).
 *   image     a replaceable photo with alt text in both languages.
 *
 * Ids are stable: renaming one orphans content saved under the old id.
 * tests/unit/cms-registry.test.ts checks every key against both JSON files.
 * ─────────────────────────────────────────────────────────────
 */

export type FieldDef =
  | { type: "heading"; label: string; hint?: string }
  | { type: "text"; key: string; label: string; hint?: string }
  | { type: "list"; key: string; label: string; hint?: string }
  | { type: "sections"; key: string; label: string; hint?: string }
  | { type: "link"; id: string; label: string; default: string; hint?: string }
  | {
      type: "image";
      id: string;
      label: string;
      /** Repository image used until one is uploaded (null = original artwork/route) */
      default: string | null;
      /** Translation key used as alt text when no alt text is saved */
      altKey?: string;
      /** Purely decorative by default (alt="") */
      decorative?: boolean;
      hint?: string;
    };

export interface SectionDef {
  /** Unique id "page.section" (lowercase, dashes) */
  id: string;
  slug: string;
  title: string;
  description?: string;
  /** Public path (without locale) to preview this section */
  preview: string;
  fields: FieldDef[];
  /** Section managed elsewhere: the card links there instead of an editor */
  redirect?: { href: string; label: string };
}

export interface PageDef {
  slug: string;
  title: string;
  description: string;
  /** Public path (without locale) */
  path: string;
  sections: SectionDef[];
  /** Records managed by their own screens (menu items, events…) */
  related?: { href: string; label: string; description: string }[];
}

/* ── field helpers ─────────────────────────────────────────── */
const h = (label: string, hint?: string): FieldDef => ({ type: "heading", label, hint });
const t = (key: string, label: string, hint?: string): FieldDef => ({ type: "text", key, label, hint });
const list = (key: string, label: string, hint?: string): FieldDef => ({ type: "list", key, label, hint });
const link = (id: string, label: string, def: string, hint?: string): FieldDef => ({ type: "link", id, label, default: def, hint });
const img = (id: string, label: string, def: string | null, opts: { altKey?: string; decorative?: boolean; hint?: string } = {}): FieldDef => ({
  type: "image",
  id,
  label,
  default: def,
  ...opts,
});
const sec = (page: string, slug: string, title: string, preview: string, fields: FieldDef[], description?: string): SectionDef => ({
  id: `${page}.${slug}`,
  slug,
  title,
  preview,
  fields,
  description,
});

const LINK_HINT = "A page of this website (e.g. /menu) or a full https:// link.";

/* ── HOME ──────────────────────────────────────────────────── */
const home: PageDef = {
  slug: "home",
  title: "Home",
  description: "The front page: hero, introduction and every section down to the map.",
  path: "",
  sections: [
    sec("home", "hero", "Hero", "", [
      h("Day mode · Lola"),
      t("hero.dayWord", "Big word"),
      t("hero.dayTail", "Words after it"),
      t("hero.dayLine1", "Subtitle, line 1"),
      t("hero.dayLine2", "Subtitle, line 2 (italic)"),
      t("hero.dayCta", "Main button"),
      link("home.hero.dayCta", "Main button goes to", "/menu", LINK_HINT),
      t("hero.dayCta2", "Second link"),
      link("home.hero.dayCta2", "Second link goes to", "/reservations", LINK_HINT),
      t("hero.dayNote", "Handwritten note (large screens)"),
      img("home.hero.day", "Day photo", "/images/interior/bar-day.jpg", { decorative: true, hint: "Portrait, at least 1600 × 2000 px. Shown inside the arch." }),
      h("Night mode · Lolita"),
      t("hero.nightWord", "Big word"),
      t("hero.nightTail", "Words after it"),
      t("hero.nightLine1", "Subtitle, line 1"),
      t("hero.nightLine2", "Subtitle, line 2 (amber italic)"),
      t("hero.nightCta", "Main button"),
      link("home.hero.nightCta", "Main button goes to", "/menu?c=cocktails", LINK_HINT),
      t("hero.nightCta2", "Second link"),
      link("home.hero.nightCta2", "Second link goes to", "/events", LINK_HINT),
      t("hero.nightNote", "Handwritten note (large screens)"),
      img("home.hero.night", "Night photo", "/images/night/speaker-lamp.jpg", { decorative: true, hint: "Portrait. The glowing bar or the yellow door at night." }),
      h("Shared"),
      t("hero.h1", "Page heading for search engines and screen readers", "Not shown on screen. Keep the name Lola Downtown in it."),
      t("hero.stamp", "Rotating stamp text", "Keep the trailing “ · ” so the circle joins up."),
    ]),
    sec("home", "intro", "Introduction", "", [
      t("intro.tags", "Line under the icons", "Separate the words with “ · ”."),
      t("intro.titleA", "Heading"),
      t("intro.titleB", "Heading, second line (italic)"),
      t("intro.body", "Paragraph"),
      t("intro.cta", "Link text"),
      link("home.intro.cta", "Link goes to", "/about", LINK_HINT),
      h("Icon descriptions", "Read aloud by screen readers."),
      t("intro.olive", "Olive branch"),
      t("intro.shell", "Seashell"),
      t("intro.martini", "Martini"),
    ]),
    sec("home", "place", "The Place preview", "", [
      t("place.label", "Eyebrow"),
      t("place.titleA", "Heading"),
      t("place.titleB", "Heading, second line (italic)"),
      t("place.body", "Paragraph"),
      t("place.cta", "Button", "Opens directions to the address in Business information."),
      t("place.note", "Handwritten note over the photo"),
      t("place.detail", "Caption of the small photo"),
      img("home.place.day", "Large photo · day", "/images/entrance/yellow-door-day.jpg", { altKey: "place.titleB" }),
      img("home.place.night", "Large photo · night", "/images/night/bar-through-door.jpg", { altKey: "place.titleB" }),
      img("home.place.detail", "Small photo", "/images/night/door-night.jpg", { altKey: "place.detail" }),
    ]),
    sec("home", "food", "The Food", "", [
      t("food.label", "Eyebrow"),
      t("food.titleA", "Heading"),
      t("food.titleB", "Heading, italic part"),
      t("food.titleC", "Highlighted line"),
      t("food.body", "Paragraph"),
      t("food.dayPick", "Label above the dishes · day"),
      t("food.nightPick", "Label above the dishes · night"),
      t("food.cta", "Button"),
      link("home.food.cta", "Button goes to", "/menu", LINK_HINT),
      h("Photos", "The dishes shown come from Menu → featured dishes. These four photos frame them: by day in the order 1-2-3-4, by night 4-3-1-2."),
      img("home.food.photo1", "Photo 1 (sunny)", "/images/food/burrata-sun.jpg"),
      img("home.food.photo2", "Photo 2", "/images/food/pasta-tongs.jpg"),
      img("home.food.photo3", "Photo 3", "/images/food/burrata-served.jpg"),
      img("home.food.photo4", "Photo 4 (evening)", "/images/food/shrimp-martini-night.jpg"),
    ]),
    sec("home", "drinks", "The Drinks", "", [
      t("drinks.label", "Eyebrow"),
      t("drinks.titleA", "Heading"),
      t("drinks.titleB", "Heading, second line"),
      t("drinks.body", "Paragraph (italic)"),
      t("drinks.note", "Handwritten note"),
      t("drinks.cta", "Button"),
      link("home.drinks.cta", "Button goes to", "/menu?c=cocktails", LINK_HINT),
      t("drinks.selector", "Name of the drink picker (screen readers)"),
      img("home.drinks.fallback", "Photo when no drink is featured", "/images/cocktails/pink-highball.jpg", {
        decorative: true,
        hint: "Featured drinks (with a photo) come from Menu. This photo only shows when none are featured.",
      }),
    ]),
    sec("home", "night", "Night section", "", [
      t("night.label", "Eyebrow"),
      t("night.titleA", "Heading"),
      t("night.titleB", "Heading, second line (italic)"),
      t("night.titleC", "Amber line"),
      t("night.note", "Yellow handwritten tag"),
      img("home.night.main", "Arch photo", "/images/night/speaker-lamp.jpg", { altKey: "night.titleC" }),
      img("home.night.small", "Small photo", "/images/night/bar-through-door.jpg", { decorative: true }),
    ]),
    sec("home", "events", "Events preview", "", [
      t("homeEvents.titleA", "Heading"),
      t("homeEvents.titleB", "Heading, second line"),
      t("homeEvents.live", "Yellow sticker"),
      t("homeEvents.intro", "Paragraph"),
      t("homeEvents.allEvents", "Link text"),
      link("home.events.cta", "Link goes to", "/events", LINK_HINT),
      h("The events", "Listed automatically from Events (published, upcoming). Labels such as “Tables available” are under Events → Labels."),
    ]),
    sec("home", "gallery", "Gallery preview", "", [
      t("homeGallery.titleA", "Heading"),
      t("homeGallery.titleB", "Heading, second line (italic)"),
      t("homeGallery.cta", "Link text"),
      link("home.gallery.cta", "Link goes to", "/gallery", LINK_HINT),
      h("The photos", "The first five published photos from Gallery are shown here."),
    ]),
    sec("home", "takeaway", "Takeaway", "", [
      t("takeaway.kicker", "Handwritten line"),
      t("takeaway.titleA", "Heading"),
      t("takeaway.titleB", "Heading, highlighted part"),
      t("takeaway.body", "Paragraph"),
      t("takeaway.cta", "Button", "Goes to the delivery link in Business information. The section only shows once that link is verified."),
      img("home.takeaway.photo", "Photo", "/images/takeaway/bag-yellow-door.jpg", { altKey: "takeaway.kicker" }),
    ]),
    sec("home", "reserve", "Reservations CTA", "", [
      t("homeReserve.titleA", "Heading"),
      t("homeReserve.titleB", "Heading, second line"),
      t("homeReserve.lineA", "Line"),
      t("homeReserve.lineB", "Second line (italic)"),
      t("reserve.cta", "Button of the quick form"),
      h("Quick form", "Date / time / guests labels and the note under the button are shared with the full form: Reservations → Form labels."),
    ]),
    sec(
      "home",
      "location",
      "Location",
      "",
      [
        t("location.titleA", "Heading"),
        t("location.titleB", "Heading, underlined part"),
        t("location.address", "Address label"),
        t("location.instagram", "Instagram label"),
        t("location.contact", "Phone label"),
        t("location.verify", "Note under an unverified phone number"),
        t("location.mapLabel", "Handwritten mark on the map"),
        t("location.mapNote", "Caption under the map"),
        h("Address, hours, phone and links", "Come from Global settings → Business information, so they stay the same everywhere."),
      ],
      "Also shown on the Find Us (contact) page.",
    ),
  ],
};

/* ── THE PLACE ─────────────────────────────────────────────── */
const about: PageDef = {
  slug: "about",
  title: "The Place",
  description: "Behind the yellow door: first screen, Lola by day, golden hour, Lolita by night and the details.",
  path: "/about",
  sections: [
    sec("about", "hero", "First screen", "/about", [
      t("about.label", "Eyebrow"),
      t("about.titleA", "Title"),
      t("about.titleB", "Title, second part (italic)"),
      t("about.lead", "Introduction"),
      t("about.cta", "Reservation button"),
      link("about.hero.cta", "Reservation button goes to", "/reservations", LINK_HINT),
      t("about.findUs", "Contact link"),
      link("about.hero.findUs", "Contact link goes to", "/contact", LINK_HINT),
      img("about.hero.photo", "Photo", "/images/entrance/yellow-door-day.jpg", { altKey: "about.titleB" }),
    ]),
    sec("about", "day", "Lola by day", "/about", [
      t("about.dayTitle", "Title"),
      t("about.dayBody", "Paragraph"),
      img("about.day.photo", "Photo", "/images/interior/bar-day.jpg", { altKey: "about.dayTitle" }),
    ]),
    sec(
      "about",
      "dusk",
      "Day-to-night transition",
      "/about",
      [
        t("about.duskNote", "Handwritten note"),
        h("Illustration descriptions", "Read aloud by screen readers. The illustration and its crossfade are part of the design and are not edited here."),
        t("art.lola", "Lola (day)"),
        t("art.lolita", "Lolita (night)"),
      ],
      "The golden gradient and the Lola → Lolita crossfade stay exactly as designed.",
    ),
    sec("about", "night", "Lolita by night", "/about", [
      t("about.nightTitle", "Title"),
      t("about.nightBody", "Paragraph"),
      img("about.night.photo", "Photo", "/images/night/speaker-lamp.jpg", { altKey: "about.nightTitle" }),
    ]),
    sec("about", "details", "Details & final button", "/about", [
      t("about.detailsTitle", "Title"),
      list("about.details", "Details", "One line per detail. The order here is the order on the page."),
      img("about.details.photo", "Photo", "/images/interior/mosaics.jpg", { hint: "Without alt text, the fourth detail is used as the description." }),
      t("about.finalCta", "Button"),
      link("about.details.cta", "Button goes to", "/reservations", LINK_HINT),
    ]),
  ],
};

/* ── MENU ──────────────────────────────────────────────────── */
const menu: PageDef = {
  slug: "menu",
  title: "Menu",
  description: "Page text for the menu. Dishes, prices, categories and allergens are managed in Dishes and Categories.",
  path: "/menu",
  related: [
    { href: "/admin/menu", label: "Dishes", description: "Names, prices, photos, allergens, availability, featured, order." },
    { href: "/admin/menu/categories", label: "Categories", description: "Names, descriptions, day/night highlight, order." },
  ],
  sections: [
    sec("menu", "intro", "Page introduction", "/menu", [
      t("menu.title", "Title (italic)"),
      t("menu.intro", "Introduction"),
      t("menu.demoNote", "Note shown with sample dishes (preview only)"),
      t("menu.noMenu", "Message when the menu is empty"),
    ]),
    sec("menu", "browser", "Search, tabs & labels", "/menu", [
      h("Tabs & search"),
      t("menu.food", "Food tab"),
      t("menu.drinks", "Drinks tab"),
      t("menu.categories", "Categories (screen readers)"),
      t("menu.all", "“All” chip"),
      t("menu.search", "Search label"),
      t("menu.searchPlaceholder", "Search placeholder"),
      t("menu.clear", "Clear search"),
      t("menu.filters", "Dietary filters (screen readers)"),
      t("menu.results", "Result count", "Keep the {count, plural, …} part; only change the words inside it."),
      t("menu.emptyTitle", "No results: title"),
      t("menu.emptyBody", "No results: text"),
      t("menu.print", "Print button"),
      h("Badges"),
      t("menu.featured", "Featured dish"),
      t("menu.unavailable", "Not available today"),
      t("menu.dayHighlight", "Day highlight"),
      t("menu.nightHighlight", "Night highlight"),
      t("menu.tags.vegetarian", "Vegetarian"),
      t("menu.tags.vegan", "Vegan"),
      t("menu.tags.gluten-free", "Gluten-free"),
      t("menu.tags.spicy", "Spicy"),
    ]),
    sec("menu", "item", "Dish page", "/menu", [
      t("menu.backToMenu", "Back link"),
      t("menu.ingredients", "Ingredients label"),
      t("menu.dietary", "Dietary label"),
      t("menu.allergens", "Allergens label"),
      t("menu.allergensUnknown", "Shown while allergens are not verified"),
      h("Allergen names", "The 14 EU allergens. Edit the wording only, never the meaning."),
      ...["gluten", "crustaceans", "eggs", "fish", "peanuts", "soy", "milk", "nuts", "celery", "mustard", "sesame", "sulphites", "lupin", "molluscs"].map((a) =>
        t(`menu.allergenNames.${a}`, a[0].toUpperCase() + a.slice(1)),
      ),
    ]),
  ],
};

/* ── EVENTS ────────────────────────────────────────────────── */
const events: PageDef = {
  slug: "events",
  title: "Events",
  description: "Page text for What's On. The events themselves are managed in All events.",
  path: "/events",
  related: [{ href: "/admin/events", label: "All events", description: "Create, edit, feature, archive; posters and status." }],
  sections: [
    sec("events", "intro", "Page introduction", "/events", [
      t("events.titleA", "Title"),
      t("events.titleB", "Title, second line"),
      t("events.intro", "Introduction"),
      t("art.poster", "Poster illustration description (screen readers)"),
      t("events.listLabel", "“Upcoming” label"),
      h("No events"),
      t("events.emptyA", "Big line"),
      t("events.emptyB", "Second line", "{handle} becomes the Instagram handle and links to it."),
      t("events.demoNote", "Note shown with sample events (preview only)"),
    ]),
    sec("events", "labels", "Buttons & labels", "/events", [
      t("events.details", "Details link"),
      t("events.book", "Booking button"),
      t("events.allEvents", "Back to all events (event page)"),
      t("events.live", "“Live” badge"),
      t("events.tonight", "“Tonight” badge"),
      t("events.past", "Event has passed"),
      t("events.performer", "Performer label"),
      t("events.starts", "Start label"),
      t("events.tickets", "Tickets label"),
      h("Status"),
      t("events.status.scheduled", "Scheduled"),
      t("events.status.few_tables", "Few tables"),
      t("events.status.sold_out", "Sold out"),
      t("events.status.cancelled", "Cancelled"),
      h("Categories"),
      t("events.category.live-music", "Live music"),
      t("events.category.saxophone", "Saxophone"),
      t("events.category.dj", "DJ"),
      t("events.category.special", "Special"),
      t("events.category.cocktails", "Cocktails"),
      t("events.category.seasonal", "Seasonal"),
    ]),
  ],
};

/* ── GALLERY ───────────────────────────────────────────────── */
const gallery: PageDef = {
  slug: "gallery",
  title: "Gallery",
  description: "Page text for the gallery. Photos (upload, order, day/night, publish) are managed in Photos.",
  path: "/gallery",
  related: [{ href: "/admin/gallery", label: "Photos", description: "Upload, replace, order, day/night, publish or hide." }],
  sections: [
    sec("gallery", "intro", "Page title", "/gallery", [
      t("gallery.titleA", "Title"),
      t("gallery.titleB", "Title, second line (italic)"),
    ]),
    sec("gallery", "viewer", "Photo viewer", "/gallery", [
      t("gallery.open", "Open a photo", "{alt} becomes the photo's description."),
      t("gallery.dialog", "Viewer name"),
      t("gallery.close", "Close"),
      t("gallery.prev", "Previous"),
      t("gallery.next", "Next"),
      t("gallery.counter", "Counter", "Keep {current} and {total}."),
    ]),
  ],
};

/* ── RESERVATIONS ──────────────────────────────────────────── */
const reservations: PageDef = {
  slug: "reservations",
  title: "Reservations",
  description: "Text of the booking page and form. Requests, booking times and blocked dates have their own screens.",
  path: "/reservations",
  related: [
    { href: "/admin/reservations", label: "Requests", description: "Confirm, decline, notes." },
    { href: "/admin/settings/booking", label: "Booking rules", description: "Bookable times, party size, notice, blocked dates." },
  ],
  sections: [
    sec("reservations", "intro", "Page introduction", "/reservations", [
      t("reserve.titleA", "Title"),
      t("reserve.titleB", "Title, second line (italic)"),
      t("reserve.lineA", "Line"),
      t("reserve.lineB", "Second line"),
    ]),
    sec(
      "reservations",
      "form",
      "Form labels & help",
      "/reservations",
      [
        h("Steps"),
        t("reserve.steps.label", "Step counter", "Keep {current}."),
        t("reserve.steps.one", "Step 1"),
        t("reserve.steps.two", "Step 2"),
        t("reserve.steps.three", "Step 3"),
        h("When"),
        t("reserve.date", "Date"),
        t("reserve.time", "Time"),
        t("reserve.guests", "Guests"),
        t("reserve.guestsCount", "Guest count", "Keep the {count, plural, …} structure."),
        t("reserve.noTimes", "No times for the chosen date"),
        t("reserve.noDates", "Online requests closed"),
        t("reserve.largeGroup", "Large group note", "Keep {max}."),
        t("reserve.event", "Event field"),
        t("reserve.noEvent", "No event option"),
        h("Who"),
        t("reserve.name", "Name"),
        t("reserve.namePlaceholder", "Name example"),
        t("reserve.phone", "Phone"),
        t("reserve.phonePlaceholder", "Phone example"),
        t("reserve.phoneHint", "Phone help"),
        t("reserve.email", "Email"),
        t("reserve.emailPlaceholder", "Email example"),
        t("reserve.occasion", "Occasion"),
        t("reserve.occasions.none", "No occasion"),
        t("reserve.occasions.birthday", "Birthday"),
        t("reserve.occasions.anniversary", "Anniversary"),
        t("reserve.occasions.date", "Date night"),
        t("reserve.occasions.business", "Business"),
        t("reserve.occasions.celebration", "Celebration"),
        t("reserve.occasions.other", "Something else"),
        t("reserve.notes", "Special requests"),
        t("reserve.notesHint", "Special requests help"),
        t("reserve.consent", "Consent sentence"),
        t("reserve.privacyLink", "Privacy link text"),
        h("Buttons"),
        t("reserve.next", "Continue"),
        t("reserve.back", "Back"),
        t("reserve.edit", "Edit"),
        t("reserve.submit", "Send"),
        t("reserve.submitting", "Sending…"),
        t("reserve.requestNote", "Note under the button", "Also under the quick form on Home."),
      ],
      "Wording only: the rules (dates, times, party size, validation) do not change.",
    ),
    sec("reservations", "messages", "Confirmation & errors", "/reservations", [
      h("After sending"),
      t("reserve.successTitle", "Success title"),
      t("reserve.successBody", "Success text"),
      t("reserve.successRef", "Reference label"),
      t("reserve.successPending", "Status line"),
      t("reserve.successEmail", "Email sent"),
      t("reserve.successEmailFailed", "Email failed (request saved)"),
      h("Problems"),
      t("reserve.errorTitle", "Error title"),
      t("reserve.errorBody", "Error text"),
      t("reserve.errorRate", "Too many requests"),
      t("reserve.errorSlot", "Time taken"),
      t("reserve.errorDuplicate", "Duplicate request"),
      t("reserve.demoTitle", "Not connected: title"),
      t("reserve.demoBody", "Not connected: text"),
      h("Field errors"),
      t("reserve.errors.date", "Date"),
      t("reserve.errors.time", "Time"),
      t("reserve.errors.party", "Guests"),
      t("reserve.errors.name", "Name"),
      t("reserve.errors.phone", "Phone"),
      t("reserve.errors.email", "Email"),
      t("reserve.errors.notes", "Notes too long"),
      t("reserve.errors.consent", "Consent"),
      t("reserve.errors.past", "Date passed"),
      t("reserve.errors.too-far", "Too far ahead"),
      t("reserve.errors.blocked", "Date blocked"),
      t("reserve.errors.closed", "Closed that day"),
      t("reserve.errors.no-windows", "No times that day"),
      t("reserve.errors.disabled", "Requests paused"),
    ]),
  ],
};

/* ── CONTACT ───────────────────────────────────────────────── */
const contact: PageDef = {
  slug: "contact",
  title: "Contact",
  description: "The Find Us page: introduction, contact details, the contact form and its messages.",
  path: "/contact",
  related: [{ href: "/admin/messages", label: "Messages", description: "What visitors sent through the contact form." }],
  sections: [
    sec("contact", "intro", "Page introduction", "/contact", [
      t("contact.label", "Eyebrow"),
      t("contact.intro", "Introduction"),
      t("contact.social", "Supporting line"),
    ]),
    {
      ...sec("contact", "info", "Contact information", "/contact", []),
      redirect: { href: "/admin/settings", label: "Business information" },
      description: "Address, phone, email, hours and map link are shared across the site.",
    },
    sec("contact", "form", "Contact form", "/contact", [
      t("contactForm.label", "Eyebrow"),
      t("contactForm.title", "Title"),
      t("contactForm.intro", "Introduction"),
      h("Fields"),
      t("contactForm.name", "Name"),
      t("contactForm.email", "Email"),
      t("contactForm.phone", "Phone"),
      t("contactForm.message", "Message"),
      t("contactForm.send", "Send button"),
      t("contactForm.sending", "Sending…"),
      h("Messages to the visitor"),
      t("contactForm.sent", "Sent"),
      t("contactForm.another", "Send another"),
      t("contactForm.eName", "Name error"),
      t("contactForm.eEmail", "Email error"),
      t("contactForm.ePhone", "Phone error"),
      t("contactForm.eMessage", "Message error"),
      t("contactForm.eRate", "Too many messages"),
      t("contactForm.eServer", "Could not send"),
      t("contactForm.offline", "Form not connected"),
    ]),
    sec("contact", "images", "Supporting image", "/contact", [
      img("contact.images.door", "Photo next to the introduction", null, {
        altKey: "art.door",
        hint: "Optional. Until a photo is uploaded, the drawn yellow door is shown.",
      }),
      t("art.door", "Door drawing description (screen readers)"),
    ]),
    {
      ...sec("contact", "buttons", "Buttons & links", "/contact", []),
      redirect: { href: "/admin/content/global/shared", label: "Shared buttons" },
      description: "Get Directions, Call, Order on Wolt and Book a Table are shared across the site.",
    },
  ],
};

/* ── PRIVACY ───────────────────────────────────────────────── */
const privacy: PageDef = {
  slug: "privacy",
  title: "Privacy Policy",
  description: "The privacy policy, in both languages. Legal text is never rewritten automatically.",
  path: "/privacy",
  sections: [
    sec("privacy", "policy", "Policy", "/privacy", [
      t("privacy.title", "Title"),
      t("privacy.draft", "Notice under the title", "Clear both languages to hide the notice once the policy is final."),
      {
        type: "sections",
        key: "privacy.sections",
        label: "Sections",
        hint: "Each section has a heading and text. A blank line starts a new paragraph. Links: [text](https://…), [text](mailto:…) or [text](/sq/contact).",
      },
    ]),
  ],
};

/* ── GLOBAL ────────────────────────────────────────────────── */
const SEO_PAGES: [string, string, string][] = [
  ["home", "Home", "home"],
  ["menu", "Menu", "menu"],
  ["about", "The Place", "about"],
  ["events", "Events", "events"],
  ["gallery", "Gallery", "gallery"],
  ["reservations", "Reservations", "reservations"],
  ["contact", "Contact", "contact"],
  ["privacy", "Privacy", "privacy"],
];

const global: PageDef = {
  slug: "global",
  title: "Global settings",
  description: "Header, footer, logo, shared buttons and search-engine text used on every page.",
  path: "",
  sections: [
    sec("global", "header", "Header & navigation", "", [
      h("Navigation"),
      t("nav.menu", "Menu"),
      link("nav.menu", "Menu goes to", "/menu", LINK_HINT),
      t("nav.place", "The Place"),
      link("nav.place", "The Place goes to", "/about", LINK_HINT),
      t("nav.whatsOn", "What's On"),
      link("nav.whatsOn", "What's On goes to", "/events", LINK_HINT),
      t("nav.gallery", "Gallery"),
      link("nav.gallery", "Gallery goes to", "/gallery", LINK_HINT),
      t("nav.findUs", "Find Us"),
      link("nav.findUs", "Find Us goes to", "/contact", LINK_HINT),
      t("nav.book", "Book a Table button"),
      link("nav.book", "Book a Table goes to", "/reservations", LINK_HINT),
      h("Phone bar & menu"),
      t("nav.reserve", "Reserve (phone bar)"),
      t("nav.directions", "Directions (phone bar)"),
      t("nav.openMenu", "Open menu"),
      t("nav.closeMenu", "Close menu"),
      t("nav.language", "Language"),
      h("Lola / Lolita switch"),
      t("mode.day", "Day"),
      t("mode.night", "Night"),
      t("mode.dayLong", "Day, long"),
      t("mode.nightLong", "Night, long"),
      t("mode.label", "Switch name (screen readers)"),
      t("mode.switched", "Announcement", "Keep {mode}."),
      h("Screen readers"),
      t("nav.skip", "Skip to content"),
      t("nav.main", "Main navigation"),
      t("nav.home", "Home link"),
      t("nav.quickActions", "Phone bar name"),
    ]),
    sec("global", "footer", "Footer", "", [
      t("footer.statement", "Statement"),
      t("footer.signature", "Handwritten signature"),
      t("footer.explore", "Column: Explore"),
      t("footer.home", "Home link"),
      t("footer.visit", "Column: Visit"),
      t("footer.connect", "Column: Connect"),
      t("footer.rights", "Copyright", "Keep {year}: it becomes the current year."),
      t("nav.privacy", "Privacy link"),
      t("nav.backToTop", "Back to top"),
      h("Links", "The Explore links follow Header & navigation. Address, hours, phone, email and Instagram come from Business information."),
    ]),
    sec("global", "brand", "Brand assets", "", [
      img("global.brand.logo", "Logo", "/brand/logo/king-lola.png", {
        decorative: true,
        hint: "A PNG with a transparent background. It is drawn in the page's text colour (ink by day, cream by night), so only its shape matters.",
      }),
      img("global.brand.share", "Default sharing image", null, {
        decorative: true,
        hint: "Shown when a page is shared on WhatsApp, Facebook… 1200 × 630 px. Until one is uploaded, the designed Lola card is used.",
      }),
    ]),
    sec("global", "shared", "Shared buttons & labels", "", [
      t("common.getDirections", "Get Directions"),
      t("common.call", "Call"),
      t("common.orderWolt", "Order on Wolt"),
      t("common.details", "Details"),
      t("common.back", "Back"),
      t("common.location", "Location line"),
      t("common.opensNewTab", "“Opens in a new tab” (screen readers)"),
      h("Preview labels", "Only visible while the site runs without the database."),
      t("common.demoBanner", "Demo banner"),
      t("common.demoBadge", "Example badge"),
      t("common.photoPlaceholder", "Photo placeholder"),
      h("Page not found"),
      t("notFound.title", "Title"),
      t("notFound.body", "Text"),
      t("notFound.home", "Home button"),
      t("notFound.menu", "Menu button"),
    ]),
    sec(
      "global",
      "hours",
      "Opening hours wording",
      "",
      [
        t("hours.title", "Title"),
        t("hours.monSat", "Monday – Saturday"),
        t("hours.tillLate", "Till late"),
        t("hours.from", "From …", "Keep {time}."),
        t("hours.range", "Range", "Keep {from} and {to}."),
        t("hours.closed", "Closed"),
        ...[1, 2, 3, 4, 5, 6, 0].map((d) => t(`hours.days.${d}`, ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][d])),
      ],
      "The hours themselves are set in Business information.",
    ),
    sec(
      "global",
      "seo",
      "SEO",
      "",
      SEO_PAGES.flatMap(([key, label, page]) => [
        h(label),
        t(`meta.${key}Title`, "Page title", key === "home" ? "Shown as is." : "“ | Lola Downtown” is added after it."),
        t(`meta.${key}Description`, "Description", "About 150 characters."),
        img(`seo.${page}`, "Sharing image", null, { decorative: true, hint: "Optional, 1200 × 630 px. Without one, the default sharing image is used." }),
      ]),
      "Titles and descriptions for search engines and link previews, separately in Albanian and English.",
    ),
  ],
};

export const PAGES: PageDef[] = [home, about, menu, events, gallery, reservations, contact, privacy, global];

export function getPage(slug: string): PageDef | undefined {
  return PAGES.find((p) => p.slug === slug);
}

export function getSection(id: string): { page: PageDef; section: SectionDef } | undefined {
  for (const page of PAGES) {
    const section = page.sections.find((s) => s.id === id);
    if (section) return { page, section };
  }
  return undefined;
}

export function allSections(): SectionDef[] {
  return PAGES.flatMap((p) => p.sections);
}

/** Image slot definition by id (for defaults and validation). */
export function imageSlot(id: string): Extract<FieldDef, { type: "image" }> | undefined {
  for (const s of allSections()) for (const f of s.fields) if (f.type === "image" && f.id === id) return f;
  return undefined;
}

/** Link definition by id. */
export function linkSlot(id: string): Extract<FieldDef, { type: "link" }> | undefined {
  for (const s of allSections()) for (const f of s.fields) if (f.type === "link" && f.id === id) return f;
  return undefined;
}
