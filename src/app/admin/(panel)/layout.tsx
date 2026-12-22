import type { ReactNode } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "../actions";
import { Logo } from "@/components/brand/Logo";

export const dynamic = "force-dynamic";

const NAV = [
  ["/admin", "Today"],
  ["/admin/reservations", "Reservations"],
  ["/admin/menu", "Menu"],
  ["/admin/events", "Events"],
  ["/admin/gallery", "Gallery"],
  ["/admin/settings", "Settings"],
] as const;

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const { profile, user } = await requireAdmin();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[230px_1fr]">
      <aside className="border-b border-ink bg-ink text-paper md:sticky md:top-0 md:h-screen md:border-b-0">
        <div className="flex items-center justify-between gap-4 px-5 py-4 md:block md:px-6 md:py-8">
          <Link href="/admin" className="block text-lola">
            <Logo className="h-9 w-auto [&_*]:fill-current" />
          </Link>
          <p className="hidden pt-2 text-[12px] uppercase tracking-[0.16em] text-paper/60 md:block">Dashboard</p>
        </div>
        <nav aria-label="Dashboard" className="overflow-x-auto">
          <ul className="flex gap-1 px-3 pb-3 md:grid md:gap-0 md:px-3">
            {NAV.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="block whitespace-nowrap px-3 py-2.5 text-[15px] font-semibold hover:bg-paper/10 focus-visible:bg-paper/10">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="hidden px-6 py-6 text-[13px] text-paper/70 md:absolute md:bottom-0 md:block">
          <p className="truncate">{profile.full_name || user.email}</p>
          <p className="uppercase tracking-[0.12em] text-paper/45">{profile.role}</p>
          <div className="mt-4 flex gap-4">
            <a href="/sq" target="_blank" rel="noopener noreferrer" className="underline">
              View site ↗︎
            </a>
            <form action={signOut}>
              <button className="underline">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="px-5 py-8 md:px-12 md:py-12">
        {children}
        <form action={signOut} className="mt-16 md:hidden">
          <button className="underline">Sign out</button>
        </form>
      </main>
    </div>
  );
}
