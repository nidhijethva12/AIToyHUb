import { notFound } from "next/navigation";

import { ArticleFoot, ArticleHead, Contents, FaqSection, QuickAnswer, SourcesList } from "@/components/Article";
import { Body, Figure, headingsOf } from "@/components/Body";
import { JsonLd } from "@/components/ui";
import { articleLd, breadcrumbLd, faqLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { staticSlugs } from "@/sanity/lib/params";
import { POST_QUERY } from "@/sanity/lib/queries";
import type { PostDetail } from "@/sanity/types";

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
  const cat = p.categories?.[0];
  const toc = headingsOf(p.body);
  if (p.faqs?.length) toc.push({ id: "faq", text: "Frequently asked questions" });
  if (p.sources?.length) toc.push({ id: "sources", text: "Sources" });
  const path = `/blog/${p.slug}`;
  const crumbs: [string, string][] = [["Home", "/"], ...(cat ? ([[cat.title, `/category/${cat.slug}`]] as [string, string][]) : []), [p.title, path]];

  return (
    <>
      <article className="article">
        <ArticleHead crumbs={[...crumbs.slice(0, -1), [p.title]]} label={p.label || cat?.title || "Article"} title={p.title} deck={p.excerpt} author={p.author} updated={p._updatedAt} readTime={p.readTime} />
        <Figure image={p.mainImage} placement="wide" priority />
        {(p.quickAnswer || p.takeaways?.length) && (
          <QuickAnswer>
            {p.quickAnswer && <p>{p.quickAnswer}</p>}
            {!p.quickAnswer && p.takeaways?.length ? (
              <ul>
                {p.takeaways.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            ) : null}
          </QuickAnswer>
        )}
        <Contents items={toc} />
        <div className="prose">
          <Body value={p.body} />
        </div>
        <FaqSection faqs={p.faqs} />
        <SourcesList sources={p.sources} credits={p.imageCredits} />
        <ArticleFoot author={p.author} readNext={(p.related ?? []).map((r) => ({ href: `/blog/${r.slug}`, title: r.title }))} />
      </article>
      <JsonLd data={articleLd({ title: p.title, description: p.seo?.description || p.excerpt, path, image: p.mainImage, publishedAt: p.publishedAt, updatedAt: p._updatedAt, author: p.author ?? null })} />
      <JsonLd data={breadcrumbLd(crumbs)} />
      {faqLd(p.faqs) && <JsonLd data={faqLd(p.faqs)!} />}
    </>
  );
}
