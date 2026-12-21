import type { CSSProperties } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { Icon, Img, JsonLd, ScoreRing } from "@/components/ui";
import { PILLARS, overallScore } from "@/lib/constants";
import { articleLd, breadcrumbLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { staticSlugs } from "@/sanity/lib/params";
import { COMPARISON_QUERY } from "@/sanity/lib/queries";
import type { VsDetail } from "@/sanity/types";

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
  return pageMeta({ title: `${v.a.title} vs ${v.b.title}`, description: v.verdict, path: `/compare/${v.slug}`, seo: v.seo, image: v.a.mainImage, type: "article", updatedAt: v._updatedAt });
}

export default async function VsPage({ params }: PageProps<"/compare/[slug]">) {
  const { slug } = await params;
  const v = await getVs(slug);
  if (!v?.a || !v.b) notFound();
  const { a, b } = v;
  const sa = overallScore(a.scores), sb = overallScore(b.scores);
  const w = sa >= sb ? a : b;
  const title = `${a.title} vs ${b.title}`;
  const path = `/compare/${v.slug}`;
  const specKeys = Array.from(new Set([...(a.specs ?? []), ...(b.specs ?? [])].map((s) => s.label)));
  const spec = (r: typeof a, k: string) => r.specs?.find((s) => s.label === k)?.value ?? "—";
  const head = (r: typeof a, s: number) => (
    <div className={`head${r === w ? " w" : ""}`}>
      <span className="p">
        <Img image={r.mainImage} sizes="(max-width:700px) 50vw, 560px" priority />
      </span>
      {r === w && <span className="tagc hl">Overall winner</span>}
      <div className="r">
        <ScoreRing score={s} />
        <h3>{r.title}</h3>
      </div>
      <span className="meta">
        {r.price != null && <>${r.price}</>}
        {r.price != null && r.ageRange && <i />}
        {r.ageRange}
      </span>
      <Link className="link" href={`/reviews/${r.slug}`} style={{ alignSelf: "flex-start" }}>
        Full review <Icon name="arrow" size={15} />
      </Link>
    </div>
  );
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["Compare", "/compare"], [title]]} kicker="Comparison" title={title} description={v.verdict} />
      <div className="wrap page">
        <div className="heads">
          {head(a, sa)}
          <b>VS</b>
          {head(b, sb)}
        </div>
        <div className="banner">
          <Icon name="star" size={22} />
          <span>
            <b>{w.title}</b> wins overall, {Math.max(sa, sb).toFixed(1)} to {Math.min(sa, sb).toFixed(1)}.
          </span>
        </div>
        <div className="two-col" style={{ marginTop: 12 }}>
          <div className="main">
            <h2 className="sub">Pillar by pillar</h2>
            <div className="duels">
              {PILLARS.map((p) => {
                const x = a.scores?.[p.key] ?? 0, y = b.scores?.[p.key] ?? 0;
                return (
                  <div className="duel" key={p.key}>
                    <h3>
                      <Icon name={p.key} size={18} />
                      {p.name} <em>{p.weight}% of score</em>
                    </h3>
                    {[[a, x, x > y], [b, y, y > x]].map(([r, val, win]) => (
                      <div key={(r as typeof a)._id} className={`d-row${win ? " w" : ""}`}>
                        <span>{(r as typeof a).title}</span>
                        <i>
                          <u style={{ "--w": (val as number) * 10 } as CSSProperties} />
                        </i>
                        <b>{(val as number).toFixed(1)}</b>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
            <h2 className="sub" style={{ marginTop: 48 }}>
              Specs side by side
            </h2>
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
                    <td className={(a.price ?? 0) < (b.price ?? 0) ? "w" : ""}>{a.price != null ? `$${a.price}` : "—"}</td>
                    <td className={(b.price ?? 0) < (a.price ?? 0) ? "w" : ""}>{b.price != null ? `$${b.price}` : "—"}</td>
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
          </div>
          <aside className="side">
            <div className="s-card">
              <h4>Our verdict</h4>
              <p style={{ color: "var(--muted)" }}>{v.verdict}</p>
              <Link className="btn block" href="/compare">
                Compare other toys <Icon name="arrow" size={16} />
              </Link>
            </div>
          </aside>
        </div>
      </div>
      <CtaBand />
      <JsonLd data={articleLd({ title, description: v.verdict, path, image: a.mainImage, publishedAt: v.publishedAt, updatedAt: v._updatedAt })} />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Compare", "/compare"], [title, path]])} />
    </>
  );
}
