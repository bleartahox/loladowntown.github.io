"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { NavGroup, NavLink } from "./nav";

/** Does this link point at the current page? Query strings matter (message folders). */
function matches(href: string, pathname: string, search: URLSearchParams): boolean {
  const [path, query] = href.split("?");
  if (path !== pathname) return false;
  const want = new URLSearchParams(query ?? "");
  if (!query) return !search.get("status");
  for (const [k, v] of want) if (search.get(k) !== v) return false;
  return true;
}

function groupActive(g: NavGroup, pathname: string) {
  if (g.href === "/admin") return pathname === "/admin";
  if (pathname === g.href || pathname.startsWith(`${g.href}/`)) return true;
  return g.links.some((l) => {
    const p = l.href.split("?")[0];
    return pathname === p || (p !== "/admin/menu" && p !== "/admin/settings" && pathname.startsWith(`${p}/`)) || (p === "/admin/menu" && /^\/admin\/menu\/(?!categories)/.test(pathname));
  });
}

/**
 * Dark sidebar with collapsible categories. The current category opens
 * by itself and the current section is marked (aria-current).
 */
export function AdminNav({ groups, unread }: { groups: NavGroup[]; unread: number }) {
  const pathname = usePathname();
  const search = useSearchParams();
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close the phone menu after navigating
  const here = `${pathname}?${search.toString()}`;
  const [lastHere, setLastHere] = useState(here);
  if (here !== lastHere) {
    setLastHere(here);
    setMobileOpen(false);
  }

  const linkCls = (active: boolean) =>
    `flex items-center justify-between gap-2 border-l-2 py-1.5 pl-3 pr-2 text-[14px] leading-snug ${active ? "border-lola bg-paper/10 font-bold text-lola" : "border-transparent text-paper/75 hover:border-paper/40 hover:text-paper"}`;

  const Badge = ({ n }: { n: number }) => (n > 0 ? <span className="min-w-6 bg-lola px-1.5 text-center text-[12px] font-bold text-ink">{n}</span> : null);

  return (
    <>
      <button
        type="button"
        className="ml-auto inline-flex min-h-10 items-center border border-paper/40 px-3 text-[14px] font-bold md:hidden"
        aria-expanded={mobileOpen}
        aria-controls="admin-nav"
        onClick={() => setMobileOpen((v) => !v)}
      >
        {mobileOpen ? "Close" : "Menu"}
        {unread > 0 && <span className="ml-2 bg-lola px-1.5 text-[12px] text-ink">{unread}</span>}
      </button>
      <nav id="admin-nav" aria-label="Dashboard" className={`${mobileOpen ? "block" : "hidden"} w-full md:block`}>
        <ul className="grid gap-0.5 px-3 pb-6">
          {groups.map((g) => {
            const active = groupActive(g, pathname);
            const isOpen = open[g.label] ?? active;
            const selfActive = pathname === g.href;
            if (!g.links.length) {
              return (
                <li key={g.label}>
                  <Link href={g.href} aria-current={selfActive ? "page" : undefined} className={`block px-3 py-2.5 text-[15px] font-semibold ${selfActive ? "bg-lola text-ink" : "hover:bg-paper/10"}`}>
                    {g.label}
                  </Link>
                </li>
              );
            }
            return (
              <li key={g.label}>
                <div className={`flex items-stretch ${active ? "bg-paper/[0.06]" : ""}`}>
                  <Link
                    href={g.href}
                    aria-current={selfActive ? "page" : undefined}
                    className={`flex flex-1 items-center gap-2 px-3 py-2.5 text-[15px] font-semibold ${selfActive ? "bg-lola text-ink" : active ? "text-lola" : "hover:bg-paper/10"}`}
                  >
                    {g.label}
                    {g.label === "Messages" && <Badge n={unread} />}
                  </Link>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-label={`${isOpen ? "Collapse" : "Expand"} ${g.label}`}
                    onClick={() => setOpen((o) => ({ ...o, [g.label]: !isOpen }))}
                    className="grid w-10 place-items-center text-paper/70 hover:bg-paper/10 hover:text-paper"
                  >
                    <span aria-hidden="true" className={`inline-block transition-transform ${isOpen ? "rotate-90" : ""}`}>
                      ›
                    </span>
                  </button>
                </div>
                {isOpen && (
                  <ul className="mb-2 ml-3 mt-1 grid gap-0.5 border-l border-paper/15">
                    {g.links.map((l: NavLink) => {
                      const here = matches(l.href, pathname, search) || (l.href.split("?")[0] !== "/admin/messages" && pathname.startsWith(`${l.href}/`) && l.href !== "/admin/menu");
                      return (
                        <li key={l.href}>
                          <Link href={l.href} aria-current={here ? "page" : undefined} className={linkCls(here)}>
                            <span>{l.label}</span>
                            {l.badge === "unread" && <Badge n={unread} />}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
