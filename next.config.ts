import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Cache Components: pages are prerendered and data is cached with "use cache"
  // (see src/sanity/lib/fetch.ts). Publishing in Sanity clears the cache via
  // the /api/revalidate webhook.
  cacheComponents: true,
  // Links prefetch each route's shared App Shell (recommended for new projects).
  partialPrefetching: true,
  async redirects() {
    // The old "How we test" page is gone: AIToyHub does not test toys.
    return [{ source: "/how-we-test", destination: "/about", permanent: true }];
  },
  images: {
    // Images come from Sanity's CDN, which resizes them itself.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io" }],
  },
};

export default nextConfig;
