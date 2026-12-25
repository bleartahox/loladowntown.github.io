"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { CmsLink } from "@/components/ui/CmsLink";
import { Logo } from "@/components/brand/Logo";
import { ModeSwitch } from "./ModeSwitch";
import { LangDropdown } from "./LangDropdown";
import { MobileMenu } from "./MobileMenu";
import { NAV_ITEMS, navHref, type NavHrefs } from "./nav-items";
import type { HoursLine } from "./HoursList";

export function Header({ hours, instagramUrl, navHrefs }: { hours: HoursLine[]; instagramUrl: string; navHrefs?: NavHrefs }) {
  const t = useTranslations("nav");
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-site-header
      data-scrolled={scrolled || menuOpen ? "true" : "false"}
      className="site-header fixed inset-x-0 top-0 z-50 text-fg transition-[background-color,border-color,box-shadow] duration-300"
    >
      <div className="wrap flex h-[68px] items-center justify-between gap-4 lg:h-[76px]">
        <Link href="/" aria-label={`KING lola. ${t("home")}`} className="shrink-0 text-[34px] lg:text-[38px]" onClick={() => setMenuOpen(false)}>
          <Logo />
        </Link>

        <nav aria-label={t("main")} className="hidden xl:block">
          <ul className="flex items-center gap-8">
            {NAV_ITEMS.map((item) => {
              const href = navHref(item.key, item.href, navHrefs);
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={item.href}>
                  {href === item.href ? (
                    <Link
                      href={href}
                      aria-current={active ? "page" : undefined}
                      className="link-u text-[13px] font-semibold uppercase tracking-[0.12em]"
                    >
                      {t(item.key)}
                    </Link>
                  ) : (
                    <CmsLink href={href} className="link-u text-[13px] font-semibold uppercase tracking-[0.12em]">
                      {t(item.key)}
                    </CmsLink>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-3 lg:gap-5">
          <span className="hidden sm:block">
            <ModeSwitch />
          </span>
          <span className="sm:hidden">
            <ModeSwitch compact />
          </span>
          <span className="hidden xl:block">
            <LangDropdown />
          </span>
          <CmsLink href={navHref("book", "/reservations", navHrefs)} className={`btn btn-sm hidden lg:inline-flex ${pathname.startsWith(navHref("book", "/reservations", navHrefs)) ? "btn-ink" : ""}`}>
            {t("book")}
          </CmsLink>
          <MobileMenu open={menuOpen} onOpenChange={setMenuOpen} hours={hours} instagramUrl={instagramUrl} navHrefs={navHrefs} />
        </div>
      </div>
      <style>{`
        .site-header{background-color:transparent;border-bottom:1px solid transparent}
        .site-header[data-scrolled="true"]{background-color:var(--color-background);border-bottom-color:var(--color-border-soft)}
      `}</style>
    </header>
  );
}
