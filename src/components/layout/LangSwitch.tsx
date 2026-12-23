"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";

/**
 * SQ / EN switch. Keeps the current page, query (e.g. the selected menu
 * category) and hash. The Lola/Lolita mode persists via localStorage.
 */
export function LangSwitch({ className = "" }: { className?: string }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={t("language")} className={`inline-flex items-center gap-1 text-[12px] font-semibold tracking-[0.14em] ${className}`}>
      {locales.map((l, i) => {
        const href = `/${l}${pathname === "/" ? "" : pathname}`;
        const current = l === locale;
        return (
          <span key={l} className="inline-flex items-center gap-1">
            {i > 0 && <span aria-hidden="true" className="opacity-40">/</span>}
            <a
              href={href}
              hrefLang={l}
              lang={l}
              aria-current={current ? "true" : undefined}
              onClick={(e) => {
                if (current) {
                  e.preventDefault();
                  return;
                }
                const extra = window.location.search + window.location.hash;
                if (extra) {
                  e.preventDefault();
                  window.location.href = href + extra;
                }
              }}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center uppercase ${current ? "" : "opacity-60 hover:opacity-100"}`}
            >
              {l}
            </a>
          </span>
        );
      })}
    </nav>
  );
}
