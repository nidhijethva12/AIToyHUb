import type { MetadataRoute } from "next";

import { AGE_GROUPS, SITE_URL } from "@/lib/constants";
import { sanityFetch } from "@/sanity/lib/fetch";
import { SITEMAP_QUERY } from "@/sanity/lib/queries";

type Row = { slug: string; _updatedAt: string };
type Data = Record<"posts" | "reviews" | "bests" | "versus" | "categories" | "authors", Row[]> & { latest?: string };

// /sitemap.xml, built from published Sanity content. Scheduled posts and
// pages marked "Hide from search engines" are left out by the query.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const d = await sanityFetch<Data>(SITEMAP_QUERY);
  const rows = (list: Row[], base: string, priority: number) =>
    list.map((r) => ({ url: `${SITE_URL}${base}${r.slug}`, lastModified: r._updatedAt, priority }));
  // Static pages change when content does, so they take the newest content date.
  const lastModified = d.latest;
  const pages = ["", "/reviews", "/blog", "/best", "/compare", "/ages", "/about"].map((p) => ({ url: `${SITE_URL}${p}`, lastModified, priority: p ? 0.7 : 1 }));
  return [
    ...pages,
    ...AGE_GROUPS.map((a) => ({ url: `${SITE_URL}/ages/${a.value}`, lastModified, priority: 0.6 })),
    ...rows(d.reviews, "/reviews/", 0.9),
    ...rows(d.posts, "/blog/", 0.8),
    ...rows(d.bests, "/best/", 0.8),
    ...rows(d.versus, "/compare/", 0.7),
    ...rows(d.categories, "/category/", 0.6),
    ...rows(d.authors, "/author/", 0.5),
  ];
}
