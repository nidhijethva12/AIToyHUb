import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleFoot, ArticleHead, Contents, FaqSection, QuickAnswer, ResearchScore, SourcesList, readTimeOf } from "@/components/Article";
import { Body, Figure } from "@/components/Body";
import { ReviewCard } from "@/components/cards";
import { JsonLd } from "@/components/ui";
import { DISCLOSURE } from "@/lib/constants";
import { breadcrumbLd, faqLd, ogImageUrl, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { staticSlugs } from "@/sanity/lib/params";
import { REVIEW_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { ReviewDetail, Settings } from "@/sanity/types";

const getReview = (slug: string) => sanityFetch<ReviewDetail | null>(REVIEW_QUERY, { slug });

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export async function generateStaticParams() {
  return staticSlugs("review");
}

export async function generateMetadata({ params }: PageProps<"/reviews/[slug]">) {
  const { slug } = await params;
  const r = await getReview(slug);
  if (!r) return { title: "Review not found" };
  return pageMeta({
    title: `${r.title} review`,
    description: r.verdict,
    path: `/reviews/${r.slug}`,
    seo: r.seo,
    image: r.mainImage,
    type: "article",
    publishedAt: r.publishedAt,
    updatedAt: r._updatedAt,
    author: r.author?.name,
  });
}

export default async function ReviewPage({ params }: PageProps<"/reviews/[slug]">) {
  const { slug } = await params;
  const r = await getReview(slug);
  if (!r) notFound();
  const settings = await sanityFetch<Settings>(SETTINGS_QUERY);
  const path = `/reviews/${r.slug}`;
  const deck = [r.brand && `${r.brand}${r.toyType ? ` ${r.toyType.toLowerCase()}` : ""}`, r.ageRange && `for ${r.ageRange.toLowerCase()}`, r.price != null && `priced at $${r.price}`].filter(Boolean).join(", ");
  const toc = [
    ...(r.usingAtHome ? [{ id: "what", text: "What it does" }] : []),
    ...(r.safetyPrivacy ? [{ id: "safety", text: "Safety and privacy" }] : []),
    ...(r.learningValue ? [{ id: "learn", text: "Learning value" }] : []),
    ...(r.scores ? [{ id: "score", text: "Research score" }] : []),
    ...(r.pros?.length || r.cons?.length ? [{ id: "owners", text: "What owners say" }] : []),
    ...(r.specs?.length ? [{ id: "specs", text: "Specifications" }] : []),
    ...(r.faqs?.length ? [{ id: "faq", text: "Frequently asked questions" }] : []),
    ...(r.sources?.length ? [{ id: "sources", text: "Sources" }] : []),
  ];
  const more = r.others ?? [];

  return (
    <>
      <article className="article">
        <ArticleHead
          crumbs={[["Home", "/"], ["Reviews", "/reviews"], [r.title]]}
          label={r.toyType || "Review"}
          title={`${r.title} review`}
          deck={deck ? `${deck.charAt(0).toUpperCase()}${deck.slice(1)}.` : undefined}
          author={r.author}
          updated={r._updatedAt}
          readTime={readTimeOf(r.verdict, r.bestFor, r.skipIf, r.usingAtHome, r.safetyPrivacy, r.learningValue)}
          note="Research-based review"
        />
        <Figure image={r.mainImage} placement="wide" priority />
        <QuickAnswer>
          <p>{r.verdict}</p>
          {(r.bestFor || r.skipIf) && (
            <dl className="fit">
              {r.bestFor && (
                <div>
                  <dt>Best for</dt>
                  <dd>{r.bestFor}</dd>
                </div>
              )}
              {r.skipIf && (
                <div>
                  <dt>Skip it if</dt>
                  <dd>{r.skipIf}</dd>
                </div>
              )}
            </dl>
          )}
          {r.buyUrl && (
            <p className="buy">
              <a className="btn" href={r.buyUrl} rel="sponsored nofollow noopener" target="_blank">
                Check price{r.price != null ? ` (from $${r.price})` : ""}
              </a>
              <small>{settings?.disclosure || DISCLOSURE}</small>
            </p>
          )}
        </QuickAnswer>
        <Contents items={toc} />
        <div className="prose">
          {r.usingAtHome && (
            <>
              <h2 id="what">What it does</h2>
              <p>{r.usingAtHome}</p>
            </>
          )}
          {(r.gallery ?? []).map((g, i) => (
            <Figure key={i} image={g} />
          ))}
          {r.safetyPrivacy && (
            <>
              <h2 id="safety">Safety and privacy</h2>
              <p>{r.safetyPrivacy}</p>
            </>
          )}
          {r.learningValue && (
            <>
              <h2 id="learn">Learning value</h2>
              <p>{r.learningValue}</p>
            </>
          )}
          <Body value={r.body} />
          <ResearchScore scores={r.scores} />
          {(r.pros?.length || r.cons?.length) && (
            <>
              <h2 id="owners">What owners say</h2>
              <div className="owners">
                {r.pros?.length ? (
                  <div>
                    <h3>What owners like</h3>
                    <ul>
                      {r.pros.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {r.cons?.length ? (
                  <div>
                    <h3>What owners complain about</h3>
                    <ul>
                      {r.cons.map((x, i) => (
                        <li key={i}>{x}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </>
          )}
          {r.specs?.length ? (
            <>
              <h2 id="specs">Specifications</h2>
              <div className="tbl">
                <table>
                  <tbody>
                    {r.price != null && (
                      <tr>
                        <th scope="row">Price</th>
                        <td>${r.price}</td>
                      </tr>
                    )}
                    {r.ageRange && (
                      <tr>
                        <th scope="row">Age range</th>
                        <td>{r.ageRange}</td>
                      </tr>
                    )}
                    {r.brand && (
                      <tr>
                        <th scope="row">Brand</th>
                        <td>{r.brand}</td>
                      </tr>
                    )}
                    {r.specs.map((sp) => (
                      <tr key={sp._key}>
                        <th scope="row">{sp.label}</th>
                        <td>{sp.value}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
          {r.versus && (
            <p>
              Deciding between two? Read <Link href={`/compare/${r.versus.slug}`}>{r.versus.a} vs {r.versus.b}</Link>.
            </p>
          )}
        </div>
        <FaqSection faqs={r.faqs} />
        <SourcesList sources={r.sources} credits={r.imageCredits} />
        <ArticleFoot author={r.author} readNext={(r.similar ?? []).map((x) => ({ href: `/reviews/${x.slug}`, title: `${x.title} review` }))} />
      </article>
      {more.length > 0 && (
        <section className="wrap related">
          <h2 className="sec-title">More AI toy reviews</h2>
          <div className="grid">
            {more.map((x) => (
              <ReviewCard key={x._id} r={x} />
            ))}
          </div>
        </section>
      )}
      {/* Product only: no Review, Rating or AggregateRating markup, because the toy was not tested by us. */}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: r.title,
          brand: r.brand ? { "@type": "Brand", name: r.brand } : undefined,
          image: ogImageUrl(r.mainImage),
          description: r.verdict,
          ...(r.price != null && r.buyUrl ? { offers: { "@type": "Offer", price: r.price, priceCurrency: "USD", url: r.buyUrl } } : {}),
        }}
      />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Reviews", "/reviews"], [r.title, path]])} />
      {faqLd(r.faqs) && <JsonLd data={faqLd(r.faqs)!} />}
    </>
  );
}
