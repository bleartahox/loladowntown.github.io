import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

/** Check the file's first bytes, not only the browser-reported type. */
export function sniffImage(bytes: Uint8Array): (typeof IMAGE_TYPES)[number] | null {
  const b = (i: number) => bytes[i];
  if (b(0) === 0xff && b(1) === 0xd8 && b(2) === 0xff) return "image/jpeg";
  if (b(0) === 0x89 && b(1) === 0x50 && b(2) === 0x4e && b(3) === 0x47) return "image/png";
  const ascii = (from: number, to: number) => String.fromCharCode(...bytes.slice(from, to));
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (ascii(4, 8) === "ftyp" && /^avi[fs]$/.test(ascii(8, 12))) return "image/avif";
  return null;
}

export interface Uploaded {
  url: string;
  width: number | null;
  height: number | null;
}

/**
 * Upload an image to the public "media" bucket and record it in the media
 * library (media_assets). Files are never overwritten or deleted on
 * replace, so earlier images can be restored. Throws a readable message.
 */
export async function uploadMedia(
  db: SupabaseClient,
  userId: string,
  file: File,
  folder: string,
  dims?: { width?: number | null; height?: number | null; label?: string | null },
): Promise<Uploaded> {
  if (!(IMAGE_TYPES as readonly string[]).includes(file.type)) throw new Error("Please upload a JPG, PNG, WebP or AVIF image.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Images must be under 8 MB.");
  const head = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const sniffed = sniffImage(head);
  if (!sniffed) throw new Error("That file does not look like an image.");
  const ext = sniffed.split("/")[1].replace("jpeg", "jpg");
  const safeFolder = folder.replace(/[^a-z0-9-]/g, "-").slice(0, 40) || "cms";
  const path = `${safeFolder}/${Date.now()}-${crypto.randomUUID().slice(0, 8)}.${ext}`;
  const { error } = await db.storage.from("media").upload(path, file, { contentType: sniffed, cacheControl: "31536000", upsert: false });
  if (error) throw new Error(`Upload failed: ${error.message}`);
  const url = db.storage.from("media").getPublicUrl(path).data.publicUrl;
  const width = dims?.width && dims.width > 0 ? Math.round(dims.width) : null;
  const height = dims?.height && dims.height > 0 ? Math.round(dims.height) : null;
  const rec = await db.from("media_assets").insert({ path, url, mime: sniffed, bytes: file.size, width, height, label: dims?.label?.slice(0, 200) ?? null, uploaded_by: userId });
  if (rec.error) console.error("[media] library record", rec.error.message);
  return { url, width, height };
}
