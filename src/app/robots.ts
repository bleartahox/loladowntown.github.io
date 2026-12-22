import type { MetadataRoute } from "next";
import { hasProductionUrl, siteUrl } from "@/lib/env";

export default function robots(): MetadataRoute.Robots {
  // Previews (no production URL configured) are not indexed.
  if (!hasProductionUrl()) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${siteUrl()}/sitemap.xml`,
    host: siteUrl(),
  };
}
