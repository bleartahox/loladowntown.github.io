import QRCode from "qrcode";
import { hasProductionUrl, siteUrl } from "@/lib/env";

/**
 * GET /api/menu-qr?locale=sq&format=svg|png
 * Downloadable QR code for the in-restaurant menu. Only available once
 * NEXT_PUBLIC_SITE_URL points at the real production domain, so no
 * QR code is ever printed with a localhost or preview address.
 */
export async function GET(req: Request) {
  if (!hasProductionUrl()) {
    return new Response("Configure NEXT_PUBLIC_SITE_URL with the production domain first.", { status: 404 });
  }
  const { searchParams } = new URL(req.url);
  const locale = searchParams.get("locale") === "en" ? "en" : "sq";
  const format = searchParams.get("format") === "png" ? "png" : "svg";
  const target = `${siteUrl()}/${locale}/menu`;
  const opts = { errorCorrectionLevel: "M" as const, margin: 2, color: { dark: "#151513", light: "#FFFFFF" } };
  const headers = {
    "Content-Disposition": `attachment; filename="lola-menu-qr-${locale}.${format}"`,
    "Cache-Control": "public, max-age=3600",
  };
  if (format === "png") {
    const buf = await QRCode.toBuffer(target, { ...opts, width: 1200 });
    return new Response(new Uint8Array(buf), { headers: { ...headers, "Content-Type": "image/png" } });
  }
  const svg = await QRCode.toString(target, { ...opts, type: "svg" });
  return new Response(svg, { headers: { ...headers, "Content-Type": "image/svg+xml" } });
}
