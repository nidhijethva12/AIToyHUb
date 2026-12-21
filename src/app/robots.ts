import type { MetadataRoute } from "next";

import { ALLOW_INDEXING, SITE_URL } from "@/lib/constants";

// /robots.txt. Before launch (ALLOW_INDEXING not "true") the whole site is
// blocked. After launch, only the admin panel and the webhook endpoint are.
export default function robots(): MetadataRoute.Robots {
  if (!ALLOW_INDEXING) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/studio", "/api/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
