import { defineRouting } from "next-intl/routing";

export const locales = ["sq", "en"] as const;

export const routing = defineRouting({
  locales,
  defaultLocale: "sq",
  localePrefix: "always",
  localeCookie: { name: "lola-locale", maxAge: 60 * 60 * 24 * 365 },
});

export function isLocale(value: string): value is (typeof locales)[number] {
  return (locales as readonly string[]).includes(value);
}
