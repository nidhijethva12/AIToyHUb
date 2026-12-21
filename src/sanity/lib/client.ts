import { createClient } from "next-sanity";

import { apiVersion, dataset, projectId } from "../env";

// Optional, for local testing only: point the site at a mock of Sanity's
// query API (for example one serving seed data). Leave unset in production.
const mockApiHost = process.env.SANITY_API_HOST;

// The client the Next.js app uses to run GROQ queries against the Content Lake.
export const client = createClient({
  projectId,
  dataset,
  apiVersion,
  // Only published documents; drafts never reach the public site.
  perspective: "published",
  // Sanity's API CDN is purged when content changes, and Next.js caches the
  // results on top (see fetch.ts), so the CDN keeps API usage low.
  useCdn: !mockApiHost,
  ...(mockApiHost ? { apiHost: mockApiHost, useProjectHostname: false } : {}),
});
