import Link from "next/link";
import { notFound } from "next/navigation";

import { ArticleFoot, ArticleHead, Contents, QuickAnswer, ScoreNote, SourcesList, readTimeOf } from "@/components/Article";
import { Figure } from "@/components/Body";
import { JsonLd } from "@/components/ui";
import { PILLARS, overallScore } from "@/lib/constants";
import { articleLd, breadcrumbLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { staticSlugs } from "@/sanity/lib/params";
import { COMPARISON_QUERY, COMPARISONS_QUERY } from "@/sanity/lib/queries";
import type { VsCard, VsDetail } from "@/sanity/types";

const getVs = (slug: string) => sanityFetch<VsDetail | null>(COMPARISON_QUERY, { slug });

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export async function generateStaticParams() {
  return staticSlugs("comparison");
}

export async function generateMetadata({ params }: PageProps<"/compare/[slug]">) {
  const { slug } = await params;
  const v = await getVs(slug);
  if (!v?.a || !v.b) return { title: "Comparison not found" };
  return pageMeta({ title: `${v.a.title} vs ${v.b.title}`, description: v.verdict, path: `/compare/${v.slug}`, seo: v.seo, image: v.a.mainImage, type: "article", publishedAt: v.publishedAt, updatedAt: v._updatedAt });
}

export default async function VsPage({ params }: PageProps<"/compare/[slug]">) {
  const { slug } = await params;
  const v = await getVs(slug);
  if (!v?.a || !v.b) notFound();
  const { a, b } = v;
  const all = await sanityFetch<VsCard[]>(COMPARISONS_QUERY);
  const title = `${a.title} vs ${b.title}`;
  const path = `/compare/${v.slug}`;
  const specKeys = Array.from(new Set([...(a.specs ?? []), ...(b.specs ?? [])].map((s) => s.label)));
  const spec = (r: typeof a, k: string) => r.specs?.find((s) => s.label === k)?.value ?? "—";
  const chooseA = v.chooseA || a.bestFor;
  const chooseB = v.chooseB || b.bestFor;
  const toc = [
    { id: "specs", text: "Specs side by side" },
    ...(chooseA ? [{ id: "choose-a", text: `Choose ${a.title} if` }] : []),
    ...(chooseB ? [{ id: "choose-b", text: `Choose ${b.title} if` }] : []),
    ...(a.scores && b.scores ? [{ id: "score", text: "Research scores" }] : []),
    ...(v.sources?.length ? [{ id: "sources", text: "Sources" }] : []),
  ];

  return (
    <>
      <article className="article">
        <ArticleHead crumbs={[["Home", "/"], ["Compare", "/compare"], [title]]} label="Comparison" title={title} author={a.author} updated={v._updatedAt} readTime={readTimeOf(v.verdict, chooseA, chooseB, a.verdict, b.verdict)} note="Research-based comparison" />
        <div className="pair">
          <Figure image={a.mainImage} />
          <Figure image={b.mainImage} />
        </div>
        <QuickAnswer>
          <p>{v.verdict}</p>
        </QuickAnswer>
        <Contents items={toc} />
        <div className="prose">
          <h2 id="specs">Specs side by side</h2>
          <div className="tbl">
            <table>
              <thead>
                <tr>
                  <th scope="col">Specification</th>
                  <th scope="col">{a.title}</th>
                  <th scope="col">{b.title}</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Price</th>
                  <td>{a.price != null ? `$${a.price}` : "—"}</td>
                  <td>{b.price != null ? `$${b.price}` : "—"}</td>
                </tr>
                <tr>
                  <th scope="row">Age range</th>
                  <td>{a.ageRange ?? "—"}</td>
                  <td>{b.ageRange ?? "—"}</td>
                </tr>
                {specKeys.map((k) => (
                  <tr key={k}>
                    <th scope="row">{k}</th>
                    <td>{spec(a, k)}</td>
                    <td>{spec(b, k)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {chooseA && (
            <>
              <h2 id="choose-a">Choose {a.title} if</h2>
              <p>{chooseA}</p>
              <p>
                <Link href={`/reviews/${a.slug}`}>Read the {a.title} review</Link>
              </p>
            </>
          )}
          {chooseB && (
            <>
              <h2 id="choose-b">Choose {b.title} if</h2>
              <p>{chooseB}</p>
              <p>
                <Link href={`/reviews/${b.slug}`}>Read the {b.title} review</Link>
              </p>
            </>
          )}
          {a.scores && b.scores && (
            <section className="rscore" id="score">
              <h2>Research scores</h2>
              <div className="tbl">
                <table>
                  <thead>
                    <tr>
                      <th scope="col">Out of 10</th>
                      <th scope="col">{a.title}</th>
                      <th scope="col">{b.title}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <th scope="row">Research score</th>
                      <td>
                        <b>{overallScore(a.scores).toFixed(1)}</b>
                      </td>
                      <td>
                        <b>{overallScore(b.scores).toFixed(1)}</b>
                      </td>
                    </tr>
                    {PILLARS.map((p) => (
                      <tr key={p.key}>
                        <th scope="row">{p.label}</th>
                        <td>{(a.scores?.[p.key] ?? 0).toFixed(1)}</td>
                        <td>{(b.scores?.[p.key] ?? 0).toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <ScoreNote />
            </section>
          )}
        </div>
        <SourcesList sources={v.sources} credits={v.imageCredits} />
        <ArticleFoot author={a.author} readNext={all.filter((x) => x.slug !== v.slug && x.a && x.b).map((x) => ({ href: `/compare/${x.slug}`, title: `${x.a.title} vs ${x.b.title}` }))} />
      </article>
      <JsonLd data={articleLd({ title, description: v.verdict, path, image: a.mainImage, publishedAt: v.publishedAt, updatedAt: v._updatedAt, author: a.author ?? null })} />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Compare", "/compare"], [title, path]])} />
    </>
  );
}
