import Link from "next/link";

import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { Avatar } from "@/components/ui";
import { BRAND_LINE, DISCLOSURE } from "@/lib/constants";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { AUTHORS_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { AuthorRef, Settings } from "@/sanity/types";

export const metadata = pageMeta({
  title: "About us",
  description: "AIToyHub publishes independent, research-based reviews of AI toys for kids. Here is how we research and who writes for us.",
  path: "/about",
});

const PROMISES = [
  "No maker can pay for a review or a ranking.",
  "Affiliate links are labelled on every page that has them.",
  "We update reviews when a product, price or policy changes, and show the date.",
  "If we get something wrong, we correct it and say so.",
];

export default async function AboutPage() {
  const [authors, settings] = await Promise.all([sanityFetch<NonNullable<AuthorRef>[]>(AUTHORS_QUERY), sanityFetch<Settings>(SETTINGS_QUERY)]);
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["About"]]} title="About AIToyHub" description={BRAND_LINE} />
      <div className="wrap page narrow-col">
        <section>
          <h2 className="sec-title">How we research</h2>
          <p>
            We do not test toys in a lab. Each review is built from the maker’s specifications and privacy policy, published safety certifications, regulator and consumer-group reports, and verified owner reviews. Every article lists its sources.
          </p>
        </section>
        {authors.length > 0 && (
          <section id="team">
            <h2 className="sec-title">Our team</h2>
            <div className="team">
              {authors.map((a) => (
                <div key={a.slug}>
                  <Avatar name={a.name} image={a.image} />
                  <strong>
                    <Link href={`/author/${a.slug}`}>{a.name}</Link>
                  </strong>
                  <em>{a.role}</em>
                  {a.bio && <p>{a.bio}</p>}
                </div>
              ))}
            </div>
          </section>
        )}
        <section>
          <h2 className="sec-title">Our promises</h2>
          <ul className="plain-list">
            {PROMISES.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>
        <section id="affiliate">
          <h2 className="sec-title">Affiliate links</h2>
          <p>{settings?.disclosure || DISCLOSURE}</p>
        </section>
      </div>
      <CtaBand />
    </>
  );
}
