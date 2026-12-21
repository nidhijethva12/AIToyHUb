import Link from "next/link";
import { notFound } from "next/navigation";

import { Body, headingsOf } from "@/components/Body";
import { PostCard, RelRow } from "@/components/cards";
import { AuthorBox, Byline, CtaBand } from "@/components/chrome";
import { NewsletterForm } from "@/components/client/widgets";
import { Crumbs, FaqList, Icon, Img, JsonLd, formatDate } from "@/components/ui";
import { overallScore } from "@/lib/constants";
import { articleLd, breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { staticSlugs } from "@/sanity/lib/params";
import { POST_QUERY, REVIEWS_QUERY } from "@/sanity/lib/queries";
import type { PostDetail, ReviewCard } from "@/sanity/types";

const getPost = (slug: string) => sanityFetch<PostDetail | null>(POST_QUERY, { slug });

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export async function generateStaticParams() {
  return staticSlugs("post");
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) return { title: "Article not found" };
  return pageMeta({
    title: p.title,
    description: p.excerpt,
    path: `/blog/${p.slug}`,
    seo: p.seo,
    image: p.mainImage,
    type: "article",
    publishedAt: p.publishedAt,
    updatedAt: p._updatedAt,
    author: p.author?.name,
  });
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) notFound();
  const reviews = await sanityFetch<ReviewCard[]>(REVIEWS_QUERY);
  const topRated = [...reviews].sort((a, b) => overallScore(b.scores) - overallScore(a.scores)).slice(0, 3);
  const cat = p.categories?.[0];
  const toc = headingsOf(p.body);
  if (p.faqs?.length) toc.push({ id: "faq", text: "Frequently asked questions" });
  const path = `/blog/${p.slug}`;
  const crumbs: [string, string][] = [["Home", "/"], ...(cat ? ([[cat.title, `/category/${cat.slug}`]] as [string, string][]) : []), [p.title, path]];

  return (
    <>
      <div className="phead">
        <div className="wrap">
          <div className="art-head">
            <Crumbs items={[...crumbs.slice(0, -1), [p.title]]} />
            <span className="tagc dark">{p.label || cat?.title || "Article"}</span>
            <h1>{p.title}</h1>
            {p.excerpt && <p className="deck">{p.excerpt}</p>}
            <Byline author={p.author ?? null}>
              <Icon name="calendar" size={15} /> <time dateTime={p.publishedAt}>{formatDate(p.publishedAt)}</time>
              {p.readTime ? (
                <>
                  <i />
                  {p.readTime} min read
                </>
              ) : null}
            </Byline>
          </div>
        </div>
      </div>
      <div className="wrap">
        <div className="two-col">
          <article className="main" data-progress="">
            {p.mainImage?.asset && (
              <figure style={{ margin: 0 }}>
                <div className="hero-img">
                  <Img image={p.mainImage} sizes="(max-width:1020px) 100vw, 780px" priority />
                </div>
                {p.mainImage.caption && <figcaption style={{ fontSize: 14, color: "var(--muted)", marginTop: 8 }}>{p.mainImage.caption}</figcaption>}
              </figure>
            )}
            <div className="prose">
              {p.takeaways?.length ? (
                <aside className="sticker take">
                  <h2>Key takeaways</h2>
                  <ul>
                    {p.takeaways.map((t, i) => (
                      <li key={i}>
                        <Icon name="check" size={16} />
                        <span>{t}</span>
                      </li>
                    ))}
                  </ul>
                </aside>
              ) : null}
              <Body value={p.body} />
            </div>
            {p.faqs?.length ? (
              <section className="art-faq" id="faq">
                <h2>Frequently asked questions</h2>
                <FaqList items={p.faqs} />
              </section>
            ) : null}
            <AuthorBox author={p.author ?? null} />
            {p.related?.length ? (
              <section className="related">
                <h2>More from {cat?.title || "the blog"}</h2>
                <div className="g3">
                  {p.related.map((r) => (
                    <PostCard key={r._id} p={r} />
                  ))}
                </div>
              </section>
            ) : null}
          </article>
          <aside className="side">
            {toc.length > 1 && (
              <nav className="s-card toc" aria-label="In this article">
                <h4>In this article</h4>
                {toc.map((h) => (
                  <a key={h.id} href={`#${h.id}`}>
                    {h.text}
                  </a>
                ))}
              </nav>
            )}
            {topRated.length > 0 && (
              <div className="s-card">
                <h4>Top-rated toys</h4>
                {topRated.map((r) => (
                  <RelRow key={r._id} href={`/reviews/${r.slug}`} image={r.mainImage} title={r.title} sub={`${overallScore(r.scores).toFixed(1)} / 10${r.price != null ? ` · $${r.price}` : ""}`} />
                ))}
                <Link className="link" href="/reviews">
                  All reviews <Icon name="arrow" size={15} />
                </Link>
              </div>
            )}
            <div className="s-card">
              <h4>Weekly brief</h4>
              <p style={{ color: "var(--muted)" }}>New reviews and safety alerts every Friday.</p>
              <NewsletterForm id="nl-side" />
            </div>
          </aside>
        </div>
      </div>
      <CtaBand />
      <JsonLd data={articleLd({ title: p.title, description: p.seo?.description || p.excerpt, path, image: p.mainImage, publishedAt: p.publishedAt, updatedAt: p._updatedAt, author: p.author ?? null })} />
      <JsonLd data={breadcrumbLd(crumbs)} />
      {faqLd(p.faqs) && <JsonLd data={faqLd(p.faqs)!} />}
    </>
  );
}
