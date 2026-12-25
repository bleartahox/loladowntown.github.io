import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { countChanges, readContent, sameContent, type SectionContent } from "./content";

export interface SectionStatus {
  id: string;
  published: SectionContent | null;
  publishedVersion: number | null;
  publishedAt: string | null;
  draft: SectionContent | null;
  draftAt: string | null;
  /** draft differs from what is published */
  hasDraft: boolean;
  /** number of values different from the original */
  changes: number;
}

export async function loadStatuses(db: SupabaseClient, ids: string[]): Promise<Record<string, SectionStatus>> {
  const [pub, drafts] = await Promise.all([
    db.from("cms_published").select("section_id, content, version, published_at").in("section_id", ids),
    db.from("cms_drafts").select("section_id, content, updated_at").in("section_id", ids),
  ]);
  const out: Record<string, SectionStatus> = {};
  for (const id of ids) {
    const p = pub.data?.find((r) => r.section_id === id);
    const d = drafts.data?.find((r) => r.section_id === id);
    const published = p ? readContent(p.content) : null;
    const draft = d ? readContent(d.content) : null;
    out[id] = {
      id,
      published,
      publishedVersion: p?.version ?? null,
      publishedAt: p?.published_at ?? null,
      draft,
      draftAt: d?.updated_at ?? null,
      hasDraft: Boolean(draft && !sameContent(draft, published ?? {})),
      changes: countChanges(draft ?? published ?? {}),
    };
  }
  return out;
}

export async function loadRevisions(db: SupabaseClient, id: string) {
  const { data } = await db.from("cms_revisions").select("id, version, published_at, published_by").eq("section_id", id).order("version", { ascending: false }).limit(15);
  return data ?? [];
}

export async function loadLibrary(db: SupabaseClient) {
  const { data } = await db.from("media_assets").select("url, width, height, label").order("created_at", { ascending: false }).limit(60);
  return (data ?? []) as { url: string; width: number | null; height: number | null; label: string | null }[];
}

export const fmtDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Belgrade", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(new Date(iso)) : "";
