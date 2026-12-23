import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleFoot, ArticleHead, QuickAnswer, ScoreNote, SourcesList } from "@/components/Article";
import { Figure } from "@/components/Body";
import { Img, JsonLd } from "@/components/ui";
import { DISCLOSURE, overallScore } from "@/lib/constants";
import { abs, articleLd, breadcrumbLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { staticSlugs } from "@/sanity/lib/params";
import { BEST_QUERY, BESTS_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { BestCard, BestDetail, Settings } from "@/sanity/types";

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
  return pageMeta({ title: b.title, description: b.description, path: `/best/${b.slug}`, seo: b.seo, image: b.mainImage ?? b.picks?.[0]?.mainImage, type: "article", publishedAt: b.publishedAt, updatedAt: b._updatedAt });
}

export default async function BestListPage({ params }: PageProps<"/best/[slug]">) {
  const { slug } = await params;
  const b = await getList(slug);
  if (!b) notFound();
  const [settings, all] = await Promise.all([sanityFetch<Settings>(SETTINGS_QUERY), sanityFetch<BestCard[]>(BESTS_QUERY)]);
  const picks = (b.picks ?? []).filter(Boolean);
  const path = `/best/${b.slug}`;
  const author = picks[0]?.author;
  return (
    <>
      <article className="article">
        <ArticleHead crumbs={[["Home", "/"], ["Best picks", "/best"], [b.title]]} label="Buying guide" title={b.title} deck={b.description} author={author} updated={b._updatedAt} note="Research-based shortlist" />
        <Figure image={b.mainImage} placement="wide" priority />
        <QuickAnswer>
          <ol className="qa-list">
            {picks.map((p, i) => (
              <li key={p._id}>
                <Link href={`#pick-${i + 1}`}>{p.title}</Link>
                {p.bestFor ? `: ${p.bestFor}` : ""}
              </li>
            ))}
          </ol>
        </QuickAnswer>
        {picks.some((p) => p.buyUrl) && <p className="disc">{settings?.disclosure || DISCLOSURE}</p>}
        <ol className="picks">
          {picks.map((p, i) => (
            <li key={p._id} id={`pick-${i + 1}`}>
              <span className="p">
                <Img image={p.mainImage} sizes="(max-width:700px) 100vw, 220px" priority={i === 0} />
              </span>
              <div className="x">
                <h2>
                  <span className="rank">{i + 1}.</span> {p.title}
                </h2>
                {p.bestFor && (
                  <p>
                    <b>Best for:</b> {p.bestFor}
                  </p>
                )}
                <p className="meta">
                  {[p.ageRange, p.price != null ? `$${p.price}` : "", p.scores ? `Research score ${overallScore(p.scores).toFixed(1)} / 10` : ""].filter(Boolean).join(" · ")}
                </p>
                <p className="links">
                  <Link href={`/reviews/${p.slug}`}>Read the review</Link>
                  {p.buyUrl && (
                    <a href={p.buyUrl} rel="sponsored nofollow noopener" target="_blank">
                      Check price
                    </a>
                  )}
                </p>
              </div>
            </li>
          ))}
        </ol>
        {picks.some((p) => p.scores) && <ScoreNote />}
        <SourcesList sources={b.sources} credits={b.imageCredits} />
        <ArticleFoot author={author} readNext={all.filter((x) => x.slug !== b.slug).map((x) => ({ href: `/best/${x.slug}`, title: x.title }))} />
      </article>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: b.title,
          url: abs(path),
          itemListElement: picks.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/reviews/${p.slug}`), name: p.title })),
        }}
      />
      <JsonLd data={articleLd({ title: b.title, description: b.description, path, image: b.mainImage, publishedAt: b.publishedAt, updatedAt: b._updatedAt, author: author ?? null })} />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Best picks", "/best"], [b.title, path]])} />
    </>
  );
}
