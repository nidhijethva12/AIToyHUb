import { sanityFetch } from "./fetch";
import { SLUGS_QUERY } from "./queries";

// Slugs to prerender at build time. With Cache Components, generateStaticParams
// must return at least one entry, so an empty dataset returns a placeholder
// that the page turns into a 404. Pages not listed render on first visit.
export async function staticSlugs(type: string): Promise<{ slug: string }[]> {
  const rows = await sanityFetch<{ slug: string }[]>(SLUGS_QUERY, { type });
  return rows.length ? rows : [{ slug: "__placeholder" }];
}
