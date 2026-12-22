/**
 * Environment helpers. Demo mode = Supabase is not configured.
 * In demo mode the site renders sample content from src/content/demo,
 * never submits reservations and keeps the admin dashboard locked.
 */

export function hasSupabase(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export function hasServiceRole(): boolean {
  return hasSupabase() && Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function isDemoMode(): boolean {
  return !hasSupabase();
}

export function hasEmail(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL);
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
}

/** True when NEXT_PUBLIC_SITE_URL points to a real public host (QR codes, structured data). */
export function hasProductionUrl(): boolean {
  try {
    const { hostname, protocol } = new URL(siteUrl());
    return protocol === "https:" && hostname !== "localhost" && !hostname.endsWith(".local");
  } catch {
    return false;
  }
}
