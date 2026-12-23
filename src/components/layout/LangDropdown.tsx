"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { usePathname } from "@/i18n/navigation";
import { locales } from "@/i18n/routing";

const NAMES: Record<string, string> = { sq: "Shqip", en: "English" };

/** Albania: red field with a black double-headed eagle (simplified for 20px). */
function FlagAL() {
  return (
    <svg viewBox="0 0 30 20" aria-hidden="true" className="h-full w-full">
      <rect width="30" height="20" fill="#e41e20" />
      <path
        fill="#000"
        d="M15 4.2 13.6 5.6 12.2 4.6 11 5.4l.9 1.2-2.2-.3-.7 1 1.9 1-2.3.5.2 1.1 2.3-.3-1.6 1.6.8.9 1.9-1.1v1.6l-1.3 1.3.8.8 1.1-.6.4 1.6h1.6l.4-1.6 1.1.6.8-.8-1.3-1.3v-1.6l1.9 1.1.8-.9-1.6-1.6 2.3.3.2-1.1-2.3-.5 1.9-1-.7-1-2.2.3.9-1.2-1.2-.8-1.4 1Z"
      />
    </svg>
  );
}

/** United Kingdom: Union Jack. */
function FlagGB() {
  // Unique per instance: the flag shows in the button and in the list
  const clip = `gb-clip-${useId().replace(/:/g, "")}`;
  return (
    <svg viewBox="0 0 60 30" aria-hidden="true" className="h-full w-full">
      <clipPath id={clip}>
        <path d="M30 15h30v15zv15H0zH0V0zV0h30z" />
      </clipPath>
      <path d="M0 0v30h60V0z" fill="#012169" />
      <path d="M0 0l60 30m0-30L0 30" stroke="#fff" strokeWidth="6" />
      <path d="M0 0l60 30m0-30L0 30" clipPath={`url(#${clip})`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30 0v30M0 15h60" stroke="#fff" strokeWidth="10" />
      <path d="M30 0v30M0 15h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}

function Flag({ locale }: { locale: string }) {
  return (
    <span className="inline-block h-[14px] w-[21px] shrink-0 overflow-hidden rounded-[2px] shadow-[0_0_0_1px_rgb(0_0_0/0.12)]">
      {locale === "en" ? <FlagGB /> : <FlagAL />}
    </span>
  );
}

/**
 * Language dropdown with flags. Keeps the current page, query (e.g. the
 * selected menu category) and hash. Closes on outside click and Escape.
 */
export function LangDropdown({ className = "" }: { className?: string }) {
  const t = useTranslations("nav");
  const locale = useLocale();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={`relative ${className}`}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        aria-label={`${t("language")}: ${NAMES[locale]}`}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex min-h-9 items-center gap-2 rounded-full px-2.5 text-[12px] font-semibold uppercase tracking-[0.14em] transition-colors hover:bg-fg/5"
      >
        <Flag locale={locale} />
        <span>{locale}</span>
        <svg aria-hidden="true" viewBox="0 0 12 12" className={`h-2.5 w-2.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2.5 4.5 6 8l3.5-3.5" />
        </svg>
      </button>

      <ul
        id={listId}
        hidden={!open}
        className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-[170px] overflow-hidden border border-line-soft bg-bg py-1.5 text-fg shadow-[0_18px_40px_-18px_rgb(0_0_0/0.35)]"
      >
        {locales.map((l) => {
          const href = `/${l}${pathname === "/" ? "" : pathname}`;
          const current = l === locale;
          return (
            <li key={l}>
              <a
                href={href}
                hrefLang={l}
                lang={l}
                aria-current={current ? "true" : undefined}
                onClick={(e) => {
                  if (current) {
                    e.preventDefault();
                    setOpen(false);
                    return;
                  }
                  const extra = window.location.search + window.location.hash;
                  if (extra) {
                    e.preventDefault();
                    window.location.href = href + extra;
                  }
                }}
                className={`flex items-center gap-3 px-4 py-2.5 text-[15px] transition-colors hover:bg-fg/5 ${current ? "font-semibold" : ""}`}
              >
                <Flag locale={l} />
                <span className="flex-1">{NAMES[l] ?? l.toUpperCase()}</span>
                {current && (
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3 8.5 3.2 3L13 4.5" />
                  </svg>
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
