"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { directionsUrl } from "@/config/site";
import { navHref, type NavHrefs } from "./nav-items";

/**
 * Subtle bottom action bar on small screens, shown after the hero.
 * Hidden while typing in a form, on the reservations page and when the
 * footer is visible, so it never obscures content or form completion.
 */
export function MobileBar({ navHrefs }: { navHrefs?: NavHrefs } = {}) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [pastHero, setPastHero] = useState(false);
  const [typing, setTyping] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setPastHero(window.scrollY > window.innerHeight * 0.75);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    const isField = (el: EventTarget | null) =>
      el instanceof HTMLElement && el.matches("input, textarea, select, [contenteditable='true']");
    const onFocusIn = (e: FocusEvent) => setTyping(isField(e.target));
    const onFocusOut = () => setTyping(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);

    const footer = document.querySelector("[data-site-footer]");
    const io = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
    if (footer) io.observe(footer);

    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      io.disconnect();
    };
  }, []);

  const hidden = !pastHero || typing || footerVisible || pathname.startsWith("/reservations");

  return (
    <nav
      aria-label={t("quickActions")}
      data-visible={!hidden}
      inert={hidden}
      className="mobile-bar fixed inset-x-0 bottom-0 z-40 border-t border-line-soft bg-bg/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-sm transition-transform duration-300 md:hidden"
    >
      <ul className="grid grid-cols-3 items-stretch text-[12px] font-bold uppercase tracking-[0.12em]">
        <li>
          <Link href={navHref("menu", "/menu", navHrefs)} className="flex h-14 items-center justify-center">
            {t("menu")}
          </Link>
        </li>
        <li className="border-l border-line-soft">
          <a href={directionsUrl()} target="_blank" rel="noopener noreferrer" className="flex h-14 items-center justify-center">
            {t("directions")}
          </a>
        </li>
        <li>
          <Link href={navHref("book", "/reservations", navHrefs)} className="flex h-14 items-center justify-center bg-lola text-ink">
            {t("reserve")}
          </Link>
        </li>
      </ul>
      <style>{`.mobile-bar[data-visible="false"]{transform:translateY(110%)}`}</style>
    </nav>
  );
}
