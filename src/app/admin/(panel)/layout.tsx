import type { ReactNode } from "react";
import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin/auth";
import { signOut } from "../actions";
import { Logo } from "@/components/brand/Logo";
import { AdminNav } from "@/components/admin/AdminNav";
import { ADMIN_NAV } from "@/components/admin/nav";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: ReactNode }) {
  const { profile, user, db } = await requireAdmin();
  const { count: unread } = await db.from("contact_messages").select("id", { count: "exact", head: true }).eq("status", "unread");
  return (
    <div className="min-h-screen md:grid md:grid-cols-[260px_1fr]">
      <aside className="flex flex-wrap items-center border-b border-ink bg-ink text-paper md:sticky md:top-0 md:block md:h-screen md:overflow-y-auto md:border-b-0">
        <div className="flex items-center gap-4 px-5 py-4 md:block md:px-6 md:pb-6 md:pt-8">
          <Link href="/admin" className="block text-lola">
            <Logo className="h-9 w-auto [&_*]:fill-current" />
          </Link>
          <p className="hidden pt-2 text-[12px] uppercase tracking-[0.16em] text-paper/60 md:block">Dashboard</p>
        </div>
        <Suspense fallback={null}>
          <AdminNav groups={ADMIN_NAV} unread={unread ?? 0} />
        </Suspense>
        <div className="hidden border-t border-transparent px-6 py-6 text-[13px] text-paper/70 md:block">
          <p className="truncate">{profile.full_name || user.email}</p>
          <p className="uppercase tracking-[0.12em] text-paper/45">{profile.role}</p>
          <div className="mt-4 flex gap-4">
            <a href="/sq" target="_blank" rel="noopener noreferrer" className="underline">
              View site
            </a>
            <form action={signOut}>
              <button className="underline">Sign out</button>
            </form>
          </div>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-12 md:py-12">
        {children}
        <form action={signOut} className="mt-16 md:hidden">
          <button className="underline">Sign out</button>
        </form>
      </main>
    </div>
  );
}
