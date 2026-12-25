import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { safePreviewPath } from "@/lib/cms/preview-path";

export const dynamic = "force-dynamic";

/** GET /api/cms/preview/exit?path=/sq: back to the published site. */
export async function GET(req: Request) {
  (await draftMode()).disable();
  redirect(safePreviewPath(new URL(req.url).searchParams.get("path")));
}
