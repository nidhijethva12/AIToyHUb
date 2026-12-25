import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";

import { client } from "./client";
import { readToken } from "../env";

// Every page reads Sanity through this one cached function.
//
// - The result is cached by Next.js and tagged "sanity". When the client
//   publishes, the Sanity webhook calls /api/revalidate, which clears that tag,
//   so the site shows the change on the next visit.
// - The cache also refreshes on its own every 15 minutes. That is what makes
//   scheduled posts appear: queries hide anything whose publish date is still
//   in the future ($now), and the next refresh after that date includes it.
// - Preview: when an editor opens a page from the admin panel, Next.js draft
//   mode is on. Then this function re-runs on every request (nothing is
//   cached) and reads drafts with the read token, including scheduled posts.
//   Ordinary visitors never see drafts.
export async function sanityFetch<T>(query: string, params: Record<string, string | number | boolean | string[]> = {}): Promise<T> {
  "use cache";
  cacheTag("sanity");
  cacheLife({ stale: 300, revalidate: 900, expire: 60 * 60 * 24 * 7 });
  const { isEnabled: preview } = await draftMode();
  if (preview && readToken) {
    return client
      .withConfig({ token: readToken, perspective: "drafts", useCdn: false })
      .fetch<T>(query, { now: "9999-12-31T23:59:59Z", ...params });
  }
  const now = new Date().toISOString();
  return client.fetch<T>(query, { now, ...params });
}
