import { getPage } from "@/lib/cms/registry";

/** Sidebar structure. CMS section links come from the registry. */
export interface NavLink {
  href: string;
  label: string;
  badge?: "unread";
}
export interface NavGroup {
  label: string;
  href: string;
  links: NavLink[];
}

const sections = (page: string, prefix = ""): NavLink[] =>
  (getPage(page)?.sections ?? []).map((s) => ({
    href: s.redirect?.href ?? `/admin/content/${page}/${s.slug}`,
    label: `${prefix}${s.title}`,
  }));

export const ADMIN_NAV: NavGroup[] = [
  { label: "Dashboard", href: "/admin", links: [] },
  { label: "Home", href: "/admin/content/home", links: sections("home") },
  { label: "The Place", href: "/admin/content/about", links: sections("about") },
  {
    label: "Menu",
    href: "/admin/content/menu",
    links: [{ href: "/admin/menu", label: "Dishes" }, { href: "/admin/menu/categories", label: "Categories" }, ...sections("menu", "Text · ")],
  },
  {
    label: "Events",
    href: "/admin/content/events",
    links: [{ href: "/admin/events", label: "All events" }, { href: "/admin/events/new", label: "New event" }, ...sections("events", "Text · ")],
  },
  { label: "Gallery", href: "/admin/content/gallery", links: [{ href: "/admin/gallery", label: "Photos" }, ...sections("gallery", "Text · ")] },
  {
    label: "Reservations",
    href: "/admin/content/reservations",
    links: [{ href: "/admin/reservations", label: "Requests" }, { href: "/admin/settings/booking", label: "Booking rules" }, ...sections("reservations", "Text · ")],
  },
  { label: "Contact", href: "/admin/content/contact", links: sections("contact") },
  { label: "Privacy Policy", href: "/admin/content/privacy/policy", links: [] },
  {
    label: "Messages",
    href: "/admin/messages",
    links: [
      { href: "/admin/messages", label: "All messages" },
      { href: "/admin/messages?status=unread", label: "Unread", badge: "unread" },
      { href: "/admin/messages?status=read", label: "Read" },
      { href: "/admin/messages?status=archived", label: "Archived" },
    ],
  },
  {
    label: "Global settings",
    href: "/admin/content/global",
    links: [
      { href: "/admin/content/global/header", label: "Header & navigation" },
      { href: "/admin/content/global/footer", label: "Footer" },
      { href: "/admin/content/global/brand", label: "Brand assets" },
      { href: "/admin/settings", label: "Business information" },
      { href: "/admin/content/global/hours", label: "Opening hours wording" },
      { href: "/admin/settings/social", label: "Social media" },
      { href: "/admin/content/global/shared", label: "Shared buttons & labels" },
      { href: "/admin/content/global/seo", label: "SEO" },
    ],
  },
];
