import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { sessionClient } from "@/lib/supabase/clients";
import { hasSupabase } from "@/lib/env";

export interface AdminContext {
  db: SupabaseClient;
  user: User;
  profile: { full_name: string; role: "owner" | "manager" | "staff" };
}

/**
 * Server-side authorization for every admin page AND every admin action.
 * A signed-in user is NOT enough: they must have an active row in
 * admin_profiles (also enforced by RLS through is_admin()).
 */
export const requireAdmin = cache(async (): Promise<AdminContext> => {
  if (!hasSupabase()) redirect("/admin/login");
  const db = await sessionClient();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/admin/login");
  const { data: profile } = await db
    .from("admin_profiles")
    .select("full_name, role, active")
    .eq("user_id", user.id)
    .maybeSingle();
  if (!profile?.active) redirect("/admin/login?error=forbidden");
  return { db, user, profile: { full_name: profile.full_name, role: profile.role } };
});
