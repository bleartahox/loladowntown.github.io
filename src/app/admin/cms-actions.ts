"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { uploadMedia } from "@/lib/admin/media";
import { getSection } from "@/lib/cms/registry";
import { countChanges, parseSectionForm, readContent, sameContent, type SectionContent } from "@/lib/cms/content";
import en from "../../../messages/en.json";
import sq from "../../../messages/sq.json";

/* ─────────────────────────────────────────────────────────────
 * CMS actions. Each starts with requireAdmin() (server check) and the
 * database re-checks is_admin() through RLS. Only fields defined in the
 * registry for that section can be written.
 * ───────────────────────────────────────────────────────────── */

export interface CmsState {
  ok?: boolean;
  message?: string;
  errors?: Record<string, string>;
  previewUrl?: string;
  /** bumps on every successful save so the client can clear file inputs */
  savedAt?: number;
}

const DEFAULTS = { sq, en };
const intentSchema = z.enum(["draft", "publish", "preview"]);

function revalidateSite() {
  revalidatePath("/", "layout");
}

export async function saveCmsSection(_prev: CmsState, fd: FormData): Promise<CmsState> {
  const { db, user } = await requireAdmin();
  const found = getSection(String(fd.get("section") ?? ""));
  if (!found || found.section.redirect) return { ok: false, message: "Unknown section." };
  const { section, page } = found;
  const intent = intentSchema.safeParse(fd.get("intent"));
  if (!intent.success) return { ok: false, message: "Unknown action." };

  const parsed = parseSectionForm(section, fd, DEFAULTS, process.env.NEXT_PUBLIC_SUPABASE_URL);
  if (Object.keys(parsed.errors).length) {
    return { ok: false, message: "Nothing was saved. Please fix the highlighted fields.", errors: parsed.errors };
  }

  // Store new photos (kept in the media library even if replaced later)
  const content: SectionContent = parsed.content;
  for (const [slot, file] of Object.entries(parsed.uploads)) {
    try {
      const current = content.i?.[slot] ?? {};
      const up = await uploadMedia(db, user.id, file, `cms-${page.slug}`, { width: current.width, height: current.height, label: slot });
      (content.i ??= {})[slot] = { ...current, src: up.url, width: up.width, height: up.height };
    } catch (e) {
      return { ok: false, message: "Nothing was saved.", errors: { [`i:${slot}`]: (e as Error).message } };
    }
  }

  const { data: pub } = await db.from("cms_published").select("content, version").eq("section_id", section.id).maybeSingle();

  if (intent.data === "publish") {
    const { error } = await db.rpc("cms_publish", { p_section: section.id, p_content: content });
    if (error) return { ok: false, message: `Not published: ${error.message}` };
    revalidateSite();
    return { ok: true, message: `Published. “${section.title}” is live on the website.`, savedAt: Date.now() };
  }

  // Draft (and preview): nothing changes for visitors
  if (pub && sameContent(readContent(pub.content), content)) {
    await db.from("cms_drafts").delete().eq("section_id", section.id);
  } else {
    const { error } = await db
      .from("cms_drafts")
      .upsert({ section_id: section.id, content, base_version: pub?.version ?? null, updated_by: user.id });
    if (error) return { ok: false, message: `Draft not saved: ${error.message}` };
  }
  revalidatePath(`/admin/content/${page.slug}`, "layout");

  if (intent.data === "preview") {
    const path = `/sq${section.preview}`;
    return { ok: true, message: "Draft saved. The preview opens in a new tab.", previewUrl: `/api/cms/preview?path=${encodeURIComponent(path)}`, savedAt: Date.now() };
  }
  const n = countChanges(content);
  return { ok: true, message: `Draft saved (${n} change${n === 1 ? "" : "s"} from the original). Not live until you publish.`, savedAt: Date.now() };
}

export async function discardCmsDraft(_prev: CmsState, fd: FormData): Promise<CmsState> {
  const { db } = await requireAdmin();
  const found = getSection(String(fd.get("section") ?? ""));
  if (!found) return { ok: false, message: "Unknown section." };
  const { error } = await db.from("cms_drafts").delete().eq("section_id", found.section.id);
  if (error) return { ok: false, message: error.message };
  revalidatePath(`/admin/content/${found.page.slug}`, "layout");
  return { ok: true, message: "Draft discarded. The editor shows the published version again.", savedAt: Date.now() };
}

/** Put an earlier published version back as a draft (review, then publish). */
export async function restoreCmsRevision(_prev: CmsState, fd: FormData): Promise<CmsState> {
  const { db, user } = await requireAdmin();
  const id = z.uuid().safeParse(String(fd.get("revision") ?? ""));
  if (!id.success) return { ok: false, message: "Unknown version." };
  const { data: rev, error } = await db.from("cms_revisions").select("section_id, version, content").eq("id", id.data).maybeSingle();
  if (error || !rev) return { ok: false, message: "That version was not found." };
  const found = getSection(rev.section_id);
  if (!found) return { ok: false, message: "That section no longer exists." };
  const { data: pub } = await db.from("cms_published").select("version").eq("section_id", rev.section_id).maybeSingle();
  const up = await db
    .from("cms_drafts")
    .upsert({ section_id: rev.section_id, content: readContent(rev.content), base_version: pub?.version ?? null, updated_by: user.id });
  if (up.error) return { ok: false, message: up.error.message };
  revalidatePath(`/admin/content/${found.page.slug}`, "layout");
  return { ok: true, message: `Version ${rev.version} loaded as a draft. Preview it, then Publish to make it live.`, savedAt: Date.now() };
}
