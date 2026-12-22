"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { sessionClient } from "@/lib/supabase/clients";
import { hasSupabase } from "@/lib/env";
import { clientIp, rateLimit } from "@/lib/rate-limit";

export interface LoginState {
  error?: string;
}

/** Email + password sign-in. There is no sign-up: admins are invited. */
export async function signIn(_: LoginState, fd: FormData): Promise<LoginState> {
  if (!hasSupabase()) return { error: "The dashboard is locked in demo mode." };
  const ip = clientIp(await headers());
  if (!rateLimit(`login:${ip}`, 8, 15 * 60_000).ok) return { error: "Too many attempts. Please wait 15 minutes." };

  const email = String(fd.get("email") ?? "").trim();
  const password = String(fd.get("password") ?? "");
  if (!email || !password) return { error: "Enter your email and password." };

  const db = await sessionClient();
  const { data, error } = await db.auth.signInWithPassword({ email, password });
  if (error || !data.user) return { error: "Email or password is incorrect." };

  const { data: profile } = await db.from("admin_profiles").select("active").eq("user_id", data.user.id).maybeSingle();
  if (!profile?.active) {
    await db.auth.signOut();
    return { error: "This account doesn't have dashboard access. Ask the owner to add you." };
  }
  redirect("/admin");
}
