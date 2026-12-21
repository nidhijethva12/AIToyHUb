import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Body } from "@/components/Body";
import { ReviewCard } from "@/components/cards";
import { AuthorBox, Byline, CtaBand } from "@/components/chrome";
import { Gallery } from "@/components/client/widgets";
import { Crumbs, FaqList, Icon, JsonLd, ScoreRing, formatDate } from "@/components/ui";
import { AGE_GROUPS, PILLARS, overallScore, scoreLabel } from "@/lib/constants";
import { abs, breadcrumbLd, faqLd, ogImageUrl, pageMeta, personLd, publisherLd } from "@/lib/seo";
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

function BuyButton({ url, block }: { url?: string; block?: boolean }) {
  if (!url) return null;
  return (
    <a className={`btn${block ? " block" : ""}`} href={url} rel="sponsored nofollow noopener" target="_blank">
      <Icon name="cart" /> Check price
    </a>
  );
}

export default async function ReviewPage({ params }: PageProps<"/reviews/[slug]">) {
  const { slug } = await params;
  const r = await getReview(slug);
  if (!r) notFound();
  const settings = await sanityFetch<Settings>(SETTINGS_QUERY);
  const s = overallScore(r.scores);
  const age = AGE_GROUPS.find((a) => a.value === r.ageGroup);
  const path = `/reviews/${r.slug}`;
  const similar = [...(r.similar ?? []), ...(r.others ?? [])].slice(0, 3);
  const toc: [string, string][] = [
    ["verdict", "Our verdict"],
    ...(r.usingAtHome ? ([["use", "Using it at home"]] as [string, string][]) : []),
    ["scores", "How it scored"],
    ...(r.pros?.length || r.cons?.length ? ([["pros", "Pros and cons"]] as [string, string][]) : []),
    ...(r.safetyPrivacy ? ([["safety", "Safety and privacy"]] as [string, string][]) : []),
    ...(r.learningValue ? ([["learn", "Learning value"]] as [string, string][]) : []),
    ...(r.specs?.length ? ([["specs", "Specifications"]] as [string, string][]) : []),
    ...(r.faqs?.length ? ([["faq", "FAQ"]] as [string, string][]) : []),
  ];
  const facts: [string, string][] = [
    ...(r.price != null ? ([["Price", `$${r.price}`]] as [string, string][]) : []),
    ...(r.ageRange ? ([["Ages", r.ageRange.replace(/^Ages\s*/i, "")]] as [string, string][]) : []),
    ...(r.weeksTested ? ([["Tested for", `${r.weeksTested} weeks`]] as [string, string][]) : []),
  ];

  return (
    <>
      <div className="phead">
        <div className="wrap">
          <div className="art-head">
            <Crumbs items={[["Home", "/"], ["Reviews", "/reviews"], [r.title]]} />
            <span className="tagc dark">Review</span> {r.toyType && <span className="tagc">{r.toyType}</span>}
            <h1>{r.title} review</h1>
            {r.verdict && <p className="deck">{r.verdict}</p>}
            <Byline author={r.author ?? null}>
              <Icon name="calendar" size={15} /> Updated <time dateTime={r._updatedAt}>{formatDate(r._updatedAt)}</time>
              {r.weeksTested ? (
                <>
                  <i />
                  Tested for {r.weeksTested} weeks
                </>
              ) : null}
            </Byline>
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="two-col">
          <article className="main" data-progress="">
            <section id="verdict" className="sticker verdict">
              <div className="v-s">
                <ScoreRing score={s} size="xl" />
                <b>{scoreLabel(s)}</b>
                {s >= 9 && <span className="tagc good">AIToyHub Recommended</span>}
              </div>
              <div className="v-t">
                <span className="kicker">Our verdict</span>
                <p>{r.verdict}</p>
                {(r.bestFor || r.skipIf) && (
                  <div className="bw">
                    {r.bestFor && (
                      <div className="y">
                        <Icon name="check" />
                        <span>
                          <b>Best for</b>
                          {r.bestFor}
                        </span>
                      </div>
                    )}
                    {r.skipIf && (
                      <div className="n">
                        <Icon name="x" />
                        <span>
                          <b>Skip it if</b>
                          {r.skipIf}
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
              <div className="v-f">
                <div className="qf">
                  {facts.map(([k, v]) => (
                    <span key={k} className="tagc">
                      {k}: <b>{v}</b>
                    </span>
                  ))}
                </div>
                <BuyButton url={r.buyUrl} />
              </div>
            </section>
            {r.buyUrl && (
              <p className="disc">
                {settings?.disclosure || "We may earn a commission if you buy through our links. It never affects a score."} <Link href="/about#affiliate">How we test</Link>
              </p>
            )}
            <Gallery images={[r.mainImage ?? null, ...(r.gallery ?? [])]} title={r.title} />
            <div className="prose">
              {r.usingAtHome && (
                <>
                  <h2 id="use">Using it at home</h2>
                  <p>{r.usingAtHome}</p>
                </>
              )}
              <h2 id="scores">How it scored</h2>
              <p>
                Each pillar is scored out of ten{r.weeksTested ? ` after ${r.weeksTested} weeks of testing` : ""}. The overall {s.toFixed(1)} is the weighted average.
              </p>
              <div className="bars">
                {PILLARS.map((p) => {
                  const v = r.scores?.[p.key] ?? 0;
                  return (
                    <div className="bar" key={p.key}>
                      <div className="t">
                        <span>
                          <Icon name={p.key} size={17} />
                          {p.name} <em>{p.weight}%</em>
                        </span>
                        <b>{v.toFixed(1)}</b>
                      </div>
                      <i>
                        <u style={{ "--w": v * 10, "--c": v >= 9 ? "var(--good)" : v >= 8 ? "var(--mid)" : "var(--warn)" } as CSSProperties} />
                      </i>
                      <small>{p.how}</small>
                    </div>
                  );
                })}
              </div>
              {(r.pros?.length || r.cons?.length) && (
                <>
                  <h2 id="pros">Pros and cons</h2>
                  <div className="proscons">
                    <div className="pro">
                      <h3>
                        <Icon name="check" /> What we like
                      </h3>
                      <ul>
                        {r.pros?.map((x, i) => (
                          <li key={i}>
                            <Icon name="check" size={15} />
                            <span>{x}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="con">
                      <h3>
                        <Icon name="x" /> What could be better
                      </h3>
                      <ul>
                        {r.cons?.map((x, i) => (
                          <li key={i}>
                            <Icon name="x" size={15} />
                            <span>{x}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </>
              )}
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
                <aside className="callout" style={{ background: "var(--band)" }}>
                  <Icon name="swap" size={22} />
                  <span>
                    <b>Deciding between two?</b>See our{" "}
                    <Link className="link" href={`/compare/${r.versus.slug}`}>
                      {r.versus.a} vs {r.versus.b}
                    </Link>{" "}
                    comparison.
                  </span>
                </aside>
              )}
            </div>
            {r.faqs?.length ? (
              <section className="art-faq" id="faq">
                <h2>Frequently asked questions</h2>
                <FaqList items={r.faqs} />
              </section>
            ) : null}
            <AuthorBox author={r.author ?? null} />
          </article>
          <aside className="side">
            <div className="s-card buy">
              <div className="r">
                <ScoreRing score={s} size="lg" />
                <span>
                  <strong>{r.title}</strong>
                  <span className="meta">{scoreLabel(s)}</span>
                </span>
              </div>
              {r.price != null && <span className="pr">${r.price}</span>}
              {r.pros?.length ? (
                <ul>
                  {r.pros.slice(0, 3).map((x, i) => (
                    <li key={i}>
                      <Icon name="check" size={15} />
                      {x}
                    </li>
                  ))}
                </ul>
              ) : null}
              <BuyButton url={r.buyUrl} block />
            </div>
            <nav className="s-card toc" aria-label="On this page">
              <h4>On this page</h4>
              {toc.map(([id, t]) => (
                <a key={id} href={`#${id}`}>
                  {t}
                </a>
              ))}
            </nav>
          </aside>
        </div>
        {similar.length > 0 && (
          <section className="related">
            <h2>More {age ? `${age.title.toLowerCase()} ` : ""}toys we reviewed</h2>
            <div className="g4n">
              {similar.map((x) => (
                <ReviewCard key={x._id} r={x} />
              ))}
            </div>
          </section>
        )}
      </div>
      <CtaBand />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: r.title,
          brand: r.brand ? { "@type": "Brand", name: r.brand } : undefined,
          image: ogImageUrl(r.mainImage),
          description: r.verdict,
          ...(r.price != null && r.buyUrl ? { offers: { "@type": "Offer", price: r.price, priceCurrency: "USD", url: r.buyUrl } } : {}),
          review: {
            "@type": "Review",
            name: `${r.title} review`,
            url: abs(path),
            datePublished: r.publishedAt,
            dateModified: r._updatedAt,
            reviewBody: r.verdict,
            author: personLd(r.author ?? null),
            publisher: publisherLd(),
            reviewRating: { "@type": "Rating", ratingValue: s, bestRating: 10, worstRating: 0 },
            positiveNotes: r.pros?.length ? { "@type": "ItemList", itemListElement: r.pros.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p })) } : undefined,
            negativeNotes: r.cons?.length ? { "@type": "ItemList", itemListElement: r.cons.map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p })) } : undefined,
          },
        }}
      />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Reviews", "/reviews"], [r.title, path]])} />
      {faqLd(r.faqs) && <JsonLd data={faqLd(r.faqs)!} />}
    </>
  );
}
