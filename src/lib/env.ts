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

/**
 * Public address of the site. NEXT_PUBLIC_SITE_URL wins; on a Vercel deployment
 * without it, the project's vercel.app address is used so canonical, hreflang,
 * sitemap and og:image URLs never point at localhost. Locally: localhost:3000.
 */
export function siteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL;
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  if (vercel) return `https://${vercel}`.replace(/\/$/, "");
  return "http://localhost:3000";
}

/**
 * True only when NEXT_PUBLIC_SITE_URL is set to a real public host (QR codes,
 * structured data, search-engine indexing). A vercel.app fallback is NOT production.
 */
export function hasProductionUrl(): boolean {
  if (!process.env.NEXT_PUBLIC_SITE_URL) return false;
  try {
    const { hostname, protocol } = new URL(siteUrl());
    return protocol === "https:" && hostname !== "localhost" && !hostname.endsWith(".local");
  } catch {
    return false;
  }
}
