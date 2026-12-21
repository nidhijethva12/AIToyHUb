import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { Icon, Img, JsonLd, ScoreRing, formatDate } from "@/components/ui";
import { overallScore } from "@/lib/constants";
import { abs, breadcrumbLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { staticSlugs } from "@/sanity/lib/params";
import { BEST_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { BestDetail, Settings } from "@/sanity/types";

const getList = (slug: string) => sanityFetch<BestDetail | null>(BEST_QUERY, { slug });

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export async function generateStaticParams() {
  return staticSlugs("bestList");
}

export async function generateMetadata({ params }: PageProps<"/best/[slug]">) {
  const { slug } = await params;
  const b = await getList(slug);
  if (!b) return { title: "List not found" };
  return pageMeta({ title: b.title, description: b.description, path: `/best/${b.slug}`, seo: b.seo, image: b.mainImage ?? b.picks?.[0]?.mainImage, type: "article", updatedAt: b._updatedAt });
}

export default async function BestListPage({ params }: PageProps<"/best/[slug]">) {
  const { slug } = await params;
  const b = await getList(slug);
  if (!b) notFound();
  const settings = await sanityFetch<Settings>(SETTINGS_QUERY);
  const picks = (b.picks ?? []).filter(Boolean);
  const path = `/best/${b.slug}`;
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["Best picks", "/best"], [b.title]]} kicker={`Best picks · Updated ${formatDate(b._updatedAt)}`} title={b.title} description={b.description} />
      <div className="wrap page" style={{ maxWidth: 980 }}>
        {picks.some((p) => p.buyUrl) && <p className="disc">{settings?.disclosure || "We may earn a commission when you buy through links on this page. It never changes the order."}</p>}
        <ol className="ranked">
          {picks.map((p, i) => {
            const s = overallScore(p.scores);
            return (
              <li key={p._id}>
                <span className="rank">{i + 1}</span>
                <span className="p">
                  <Img image={p.mainImage} sizes="(max-width:700px) 100vw, 300px" priority={i === 0} />
                </span>
                <div className="x">
                  <div className="h">
                    <div>
                      <span className={`tagc${i ? "" : " hl"}`}>{i ? p.toyType || "Pick" : "Best overall"}</span>
                      <h2 style={{ marginTop: 8 }}>
                        <Link href={`/reviews/${p.slug}`}>{p.title}</Link>
                      </h2>
                    </div>
                    <ScoreRing score={s} size="lg" />
                  </div>
                  <p>{p.verdict}</p>
                  {p.bestFor && (
                    <p className="why">
                      <b>Best for:</b> {p.bestFor}
                    </p>
                  )}
                  <span className="meta">
                    {p.ageRange}
                    {p.price != null && (
                      <>
                        <i />${p.price}
                      </>
                    )}
                    {p.toyType && (
                      <>
                        <i />
                        {p.toyType}
                      </>
                    )}
                  </span>
                  <div className="cta">
                    <Link className="btn" href={`/reviews/${p.slug}`}>
                      Read review <Icon name="arrow" size={16} />
                    </Link>
                    {p.buyUrl && (
                      <a className="btn ghost" href={p.buyUrl} rel="sponsored nofollow noopener" target="_blank">
                        <Icon name="cart" /> Check price
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <CtaBand />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: b.title,
          url: abs(path),
          itemListElement: picks.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/reviews/${p.slug}`), name: p.title })),
        }}
      />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Best picks", "/best"], [b.title, path]])} />
    </>
  );
}
