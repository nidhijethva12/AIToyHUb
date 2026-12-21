import { notFound } from "next/navigation";

import { FeedItem, PostCard } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/ui";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { CATEGORY_QUERY } from "@/sanity/lib/queries";
import type { PostCard as Post } from "@/sanity/types";

type Category = { title: string; slug: string; description?: string; posts: Post[] } | null;
const getCategory = (slug: string) => sanityFetch<Category>(CATEGORY_QUERY, { slug });

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export async function generateStaticParams() {
  return [{ slug: "safety" }, { slug: "guides" }, { slug: "news" }];
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) return { title: "Category not found" };
  return pageMeta({ title: c.title, description: c.description, path: `/category/${c.slug}`, image: c.posts[0]?.mainImage });
}

export default async function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) notFound();
  const [first, second, ...rest] = c.posts;
  return (
    <>
      <PageHead crumbs={[["Home", "/"], [c.title]]} kicker={`${c.posts.length} articles`} title={c.title} description={c.description} />
      <div className="wrap page">
        {c.posts.length === 0 && <p className="empty-note">No articles in this category yet.</p>}
        {first && (
          <div className="g3" style={{ marginBottom: 40 }}>
            {[first, second].filter(Boolean).map((p) => (
              <PostCard key={p!._id} p={p!} />
            ))}
          </div>
        )}
        {rest.length > 0 && (
          <div className="feed" style={{ maxWidth: 900 }}>
            {rest.map((p) => (
              <FeedItem key={p._id} p={p} />
            ))}
          </div>
        )}
      </div>
      <CtaBand />
      <JsonLd data={breadcrumbLd([["Home", "/"], [c.title, `/category/${c.slug}`]])} />
    </>
  );
}
