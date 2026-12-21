import { cacheLife, cacheTag } from "next/cache";

import { client } from "./client";

// Every page reads Sanity through this one cached function.
//
// - The result is cached by Next.js and tagged "sanity". When the client
//   publishes, the Sanity webhook calls /api/revalidate, which clears that tag,
//   so the site shows the change on the next visit.
// - The cache also refreshes on its own every 15 minutes. That is what makes
//   scheduled posts appear: queries hide anything whose publish date is still
//   in the future ($now), and the next refresh after that date includes it.
export async function sanityFetch<T>(query: string, params: Record<string, string | number | boolean | string[]> = {}): Promise<T> {
  "use cache";
  cacheTag("sanity");
  cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 7 });
  const now = new Date().toISOString();
  return client.fetch<T>(query, { now, ...params });
}
