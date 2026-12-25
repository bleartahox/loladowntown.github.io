"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { NAV_ITEMS, navHref, type NavHrefs } from "./nav-items";
import { LangSwitch } from "./LangSwitch";
import { ModeSwitch } from "./ModeSwitch";
import { MartiniOlive } from "@/components/brand/Illustrations";
import type { HoursLine } from "./HoursList";

/**
 * Full-screen creative navigation (below xl). Dialog semantics, focus
 * trap, Escape to close, focus returned to the trigger.
 */
export function MobileMenu({
  open,
  onOpenChange,
  hours,
  instagramUrl,
  navHrefs,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  hours: HoursLine[];
  instagramUrl: string;
  navHrefs?: NavHrefs;
}) {
  const t = useTranslations("nav");
  const tc = useTranslations("hours");
  const pathname = usePathname();
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // Close on route change
  const lastPath = useRef(pathname);
  useEffect(() => {
    if (lastPath.current !== pathname) {
      lastPath.current = pathname;
      onOpenChange(false);
    }
  }, [pathname, onOpenChange]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex="0"]') ?? []).filter(
        (el) => el.offsetParent !== null,
      );
    focusables()[0]?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onOpenChange(false);
        return;
      }
      if (e.key === "Tab") {
        const list = focusables();
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      (previous ?? triggerRef.current)?.focus?.();
    };
  }, [open, onOpenChange]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="relative z-[61] inline-flex h-11 w-11 items-center justify-center xl:hidden"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? t("closeMenu") : t("openMenu")}
        onClick={() => onOpenChange(!open)}
      >
        <span aria-hidden="true" className="relative block h-3 w-7">
          <span className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300 ${open ? "top-1/2 rotate-45" : "top-0"}`} />
          <span className={`absolute left-0 h-[1.5px] w-full bg-current transition-transform duration-300 ${open ? "top-1/2 -rotate-45" : "bottom-0"}`} />
        </span>
      </button>

      <div
        id="mobile-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={t("main")}
        hidden={!open}
        className="mobile-menu fixed inset-0 z-[60] overflow-y-auto bg-bg text-fg xl:hidden"
      >
        <div className="wrap flex min-h-full flex-col pb-[max(28px,env(safe-area-inset-bottom))] pt-[92px] max-md:pb-[max(16px,env(safe-area-inset-bottom))] max-md:pt-[76px] short:pt-[68px]">
          <nav aria-label={t("main")}>
            <ul className="grid gap-1">
              {NAV_ITEMS.map((item, i) => (
                <li key={item.href} className="mm-item" style={{ ["--i" as string]: i }}>
                  <Link
                    href={navHref(item.key, item.href, navHrefs)}
                    onClick={() => onOpenChange(false)}
                    className="group flex items-baseline justify-between border-b border-line-soft py-3 max-md:py-2 short:py-1.5"
                  >
                    <span className="font-serif text-[clamp(40px,11vw,64px)] leading-[1.02] max-md:text-[clamp(28px,8.6vw,36px)] short:text-[28px] tracking-[-0.01em] transition-transform duration-300 group-hover:translate-x-1">
                      {t(item.key)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-8 flex flex-wrap items-center gap-4 max-md:mt-5 max-md:gap-3 short:mt-4">
            <Link href={navHref("book", "/reservations", navHrefs)} className="btn" onClick={() => onOpenChange(false)}>
              {t("book")}
            </Link>
            <ModeSwitch />
          </div>

          <div className="mt-auto grid grid-cols-[1fr_auto] items-end gap-6 pt-10 max-md:pt-5 short:pt-4">
            <div>
              <p className="t-label mb-3 text-fg-2 max-md:mb-2">{tc("title")}</p>
              <dl className="grid gap-2 text-[15px] max-md:gap-1 max-md:text-[13px]">
                {hours.map((h) => (
                  <div key={h.days}>
                    <dt className="text-fg-2">{h.days}</dt>
                    <dd className="font-serif text-[20px] leading-tight max-md:text-[17px]">{h.time}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-6 flex items-center gap-5 max-md:mt-3">
                <LangSwitch />
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer" className="link-u inline-flex min-h-11 items-center text-[13px] font-semibold uppercase tracking-[0.14em]">
                  Instagram
                </a>
              </div>
            </div>
            <MartiniOlive className="h-24 w-24 text-fg opacity-80 max-md:h-16 max-md:w-16" />
          </div>
        </div>
      </div>
      <style>{`
        .mobile-menu:not([hidden]){animation:mm-in 380ms var(--ease-out-lola) both}
        .mobile-menu:not([hidden]) .mm-item{animation:mm-item 520ms var(--ease-out-lola) both;animation-delay:calc(60ms + var(--i) * 45ms)}
        @keyframes mm-in{from{opacity:0;clip-path:inset(0 0 100% 0)}to{opacity:1;clip-path:inset(0)}}
        @keyframes mm-item{from{opacity:0;transform:translateY(18px)}}
      `}</style>
    </>
  );
}
