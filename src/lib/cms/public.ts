import "server-only";
import { cache } from "react";
import { draftMode } from "next/headers";
import { getLocale } from "next-intl/server";
import { hasSupabase } from "@/lib/env";
import { publicClient, sessionClient } from "@/lib/supabase/clients";
import { EMPTY_BUNDLE, isAllowedImageSrc, linkProblem, mergeContents, readContent, type CmsBundle, type Lang, type SectionContent } from "./content";

/**
 * Published CMS content for the public website.
 *
 * - Normal visitors: cms_published only (public, cacheable with ISR).
 * - Draft Mode (an admin pressed "Preview"): published content with the
 *   admin's drafts on top, read with the admin's session (RLS: drafts are
 *   readable by admins only).
 * - Demo mode / database errors: nothing, so the bundled text shows.
 */
export const getCmsBundle = cache(async (): Promise<CmsBundle> => {
  if (!hasSupabase()) return EMPTY_BUNDLE;
  let preview = false;
  try {
    preview = (await draftMode()).isEnabled;
  } catch {
    // outside a request (build-time helpers): published only
  }
  try {
    const db = preview ? await sessionClient() : publicClient();
    const [pub, legacy] = await Promise.all([
      db.from("cms_published").select("section_id, content"),
      // Older single-line overrides (Settings → Homepage text) stay honoured underneath.
      db.from("content_sections").select("key, value_sq, value_en").eq("published", true),
    ]);
    if (pub.error) console.error("[cms] published", pub.error.message);
    const docs: SectionContent[] = [];
    const legacyDoc: SectionContent = { t: {} };
    for (const r of legacy.data ?? []) {
      const v: Partial<Record<Lang, string>> = {};
      if (r.value_sq) v.sq = String(r.value_sq);
      if (r.value_en) v.en = String(r.value_en);
      legacyDoc.t![String(r.key)] = v;
    }
    docs.push(legacyDoc);
    for (const r of pub.data ?? []) docs.push(readContent(r.content));
    if (preview) {
      const drafts = await db.from("cms_drafts").select("section_id, content");
      for (const r of drafts.data ?? []) docs.push(readContent(r.content));
    }
    return mergeContents(docs);
  } catch (e) {
    console.error("[cms]", e instanceof Error ? e.message : e);
    return EMPTY_BUNDLE;
  }
});

export interface CmsView {
  /** Uploaded image for a slot, or null (the component keeps its original). */
  src(id: string): string | null;
  /** Alt text saved for a slot in the current language, or null. */
  alt(id: string): string | null;
  /** Saved destination for a link, or the original. */
  href(id: string, fallback: string): string;
  image(id: string): { src: string | null; alt: string | null; width: number | null; height: number | null };
}

export function makeView(bundle: CmsBundle, locale: Lang): CmsView {
  const image = (id: string) => {
    const v = bundle.images[id];
    const src = v?.src && isAllowedImageSrc(v.src, process.env.NEXT_PUBLIC_SUPABASE_URL) ? v.src : null;
    return {
      src,
      alt: v?.alt?.[locale]?.trim() || null,
      width: v?.width ?? null,
      height: v?.height ?? null,
    };
  };
  return {
    src: (id) => image(id).src,
    alt: (id) => image(id).alt,
    href: (id, fallback) => {
      const v = bundle.links[id];
      return v && !linkProblem(v) ? v : fallback;
    },
    image,
  };
}

/** CMS lookups for the current request's language. */
export async function getCms(locale?: Lang): Promise<CmsView> {
  const [bundle, current] = await Promise.all([getCmsBundle(), locale ? Promise.resolve(locale) : (getLocale() as Promise<Lang>)]);
  return makeView(bundle, current === "en" ? "en" : "sq");
}

/** Whether the current request is an admin's draft preview. */
export async function isPreview(): Promise<boolean> {
  try {
    return (await draftMode()).isEnabled;
  } catch {
    return false;
  }
}
