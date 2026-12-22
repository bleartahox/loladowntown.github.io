import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "../globals.css";
import { fontVariables } from "../fonts";
import { hasSupabase } from "@/lib/env";
import { Logo } from "@/components/brand/Logo";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Lola Dashboard" },
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-mode="day" className={fontVariables}>
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        {hasSupabase() ? (
          children
        ) : (
          <main className="mx-auto grid min-h-screen max-w-[560px] content-center gap-6 px-6">
            <Logo className="h-12 w-auto" />
            <h1 className="font-serif text-[44px] leading-none">The dashboard is locked.</h1>
            <p className="text-[17px] text-ink/75">
              This preview runs in <strong>demo mode</strong>: no database is connected, so there is nothing to manage and no
              way to sign in. Connect Supabase (see <code>DEPLOYMENT.md</code>) to enable the staff dashboard.
            </p>
            <Link href="/sq" className="w-fit border border-ink px-4 py-2 font-bold">
              ← Back to the website
            </Link>
          </main>
        )}
      </body>
    </html>
  );
}
