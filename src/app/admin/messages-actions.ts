"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";

/* Contact-message actions. requireAdmin() here, is_admin() in RLS. */

const STATUSES = ["unread", "read", "archived"] as const;

/** Only return to the inbox pages, never to an arbitrary address. */
function back(fd: FormData, fallback = "/admin/messages") {
  const b = String(fd.get("back") ?? "");
  return /^\/admin\/messages(\/[0-9a-f-]{36})?(\?[\w=&%.+-]*)?$/.test(b) ? b : fallback;
}
const go = (path: string, key: "ok" | "error", msg: string): never => redirect(`${path}${path.includes("?") ? "&" : "?"}${key}=${encodeURIComponent(msg)}`);

export async function setMessageStatus(fd: FormData) {
  const { db } = await requireAdmin();
  const id = z.uuid().safeParse(String(fd.get("id") ?? ""));
  const status = z.enum(STATUSES).safeParse(String(fd.get("status") ?? ""));
  const to = back(fd);
  if (!id.success || !status.success) go(to, "error", "Invalid request");
  const now = new Date().toISOString();
  const patch =
    status.data === "unread"
      ? { status: "unread", read_at: null, archived_at: null }
      : status.data === "read"
        ? { status: "read", read_at: now, archived_at: null }
        : { status: "archived", archived_at: now };
  const { error } = await db.from("contact_messages").update(patch).eq("id", id.data);
  if (error) go(to, "error", error.message);
  revalidatePath("/admin", "layout");
  go(to, "ok", status.data === "archived" ? "Archived" : `Marked as ${status.data}`);
}

export async function deleteMessage(fd: FormData) {
  const { db } = await requireAdmin();
  const id = z.uuid().safeParse(String(fd.get("id") ?? ""));
  if (!id.success) go("/admin/messages", "error", "Invalid request");
  if (fd.get("confirm") !== "on") go(`/admin/messages/${id.data}`, "error", "Tick the box to confirm the deletion.");
  const { error } = await db.from("contact_messages").delete().eq("id", id.data);
  if (error) go(`/admin/messages/${id.data}`, "error", error.message);
  revalidatePath("/admin", "layout");
  go("/admin/messages", "ok", "Message deleted permanently");
}
