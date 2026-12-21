import "./site.css";

import { Footer } from "@/components/chrome";
import { Header } from "@/components/client/Header";
import { SiteEffects } from "@/components/client/widgets";
import { JsonLd } from "@/components/ui";
import { SITE_NAME, SITE_URL, overallScore } from "@/lib/constants";
import { sanityFetch } from "@/sanity/lib/fetch";
import { LAYOUT_QUERY } from "@/sanity/lib/queries";
import type { SearchIndex, Settings } from "@/sanity/types";

// Every public page must be fully static (all its data is cached). This also
// makes a page that was not prerendered wait for its complete render, so a
// missing post or review returns a real 404 status instead of a streamed one.
export const ensureStatic = "navigation";

// Layout for every public page: header, footer and site-wide effects.
export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const { settings, search } = await sanityFetch<{ settings: Settings; search: SearchIndex }>(LAYOUT_QUERY);
  return (
    <>
      <Header settings={settings} search={search} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer settings={settings} reviews={[...search.reviews].sort((a, b) => overallScore(b.scores) - overallScore(a.scores))} />
      <SiteEffects />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: settings?.siteName || SITE_NAME, url: SITE_URL, sameAs: Object.values(settings?.social ?? {}).filter(Boolean) },
            { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: settings?.siteName || SITE_NAME, url: SITE_URL, publisher: { "@id": `${SITE_URL}/#org` } },
          ],
        }}
      />
    </>
  );
}
