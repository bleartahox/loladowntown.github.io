import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin/auth";
import { safePreviewPath } from "@/lib/cms/preview-path";

export const dynamic = "force-dynamic";

/**
 * GET /api/cms/preview?path=/sq/about
 * Admins only: turns on Draft Mode so the public pages show drafts on top
 * of the published content, then opens the page.
 */
export async function GET(req: Request) {
  await requireAdmin();
  (await draftMode()).enable();
  redirect(safePreviewPath(new URL(req.url).searchParams.get("path")));
}
