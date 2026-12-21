import { notFound } from "next/navigation";

import { PostCard, ReviewCard } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { Avatar, Crumbs, JsonLd } from "@/components/ui";
import { abs, breadcrumbLd, pageMeta, personLd } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { AUTHOR_QUERY, AUTHORS_QUERY } from "@/sanity/lib/queries";
import type { AuthorRef, PostCard as Post, ReviewCard as Review } from "@/sanity/types";

type Author = NonNullable<AuthorRef> & { posts: Post[]; reviews: Review[] };
const getAuthor = (slug: string) => sanityFetch<Author | null>(AUTHOR_QUERY, { slug });

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export async function generateStaticParams() {
  const all = await sanityFetch<{ slug: string }[]>(AUTHORS_QUERY);
  return all.length ? all.map((a) => ({ slug: a.slug })) : [{ slug: "__placeholder" }];
}

export async function generateMetadata({ params }: PageProps<"/author/[slug]">) {
  const { slug } = await params;
  const a = await getAuthor(slug);
  if (!a) return { title: "Author not found" };
  return pageMeta({ title: `${a.name}, ${a.role || "author"}`, description: a.bio || `Reviews and articles by ${a.name}.`, path: `/author/${a.slug}`, image: a.image });
}

export default async function AuthorPage({ params }: PageProps<"/author/[slug]">) {
  const { slug } = await params;
  const a = await getAuthor(slug);
  if (!a) notFound();
  const links = [
    ["X", a.links?.x],
    ["LinkedIn", a.links?.linkedin],
    ["Website", a.links?.website],
  ].filter(([, u]) => u) as [string, string][];
  return (
    <>
      <div className="phead">
        <div className="wrap">
          <Crumbs items={[["Home", "/"], ["Authors", "/about#team"], [a.name]]} />
          <div className="author-hero">
            <Avatar name={a.name} image={a.image} />
            <div>
              <h1 style={{ marginTop: 0 }}>{a.name}</h1>
              {a.role && <p className="d" style={{ marginTop: 4 }}>{a.role}</p>}
            </div>
          </div>
          {a.bio && <p className="d">{a.bio}</p>}
          {links.length > 0 && (
            <p className="social">
              {links.map(([n, u]) => (
                <a key={n} href={u} rel="noopener me" target="_blank">
                  {n}
                </a>
              ))}
            </p>
          )}
        </div>
      </div>
      <div className="wrap page">
        {a.reviews.length > 0 && (
          <>
            <h2 className="sub">Reviews by {a.name.split(" ")[0]} ({a.reviews.length})</h2>
            <div className="g4n">
              {a.reviews.map((r) => (
                <ReviewCard key={r._id} r={r} />
              ))}
            </div>
          </>
        )}
        {a.posts.length > 0 && (
          <>
            <h2 className="sub" style={{ marginTop: a.reviews.length ? 56 : 0 }}>
              Articles by {a.name.split(" ")[0]} ({a.posts.length})
            </h2>
            <div className="g3">
              {a.posts.map((p) => (
                <PostCard key={p._id} p={p} />
              ))}
            </div>
          </>
        )}
        {!a.posts.length && !a.reviews.length && <p className="empty-note">Nothing published yet.</p>}
      </div>
      <CtaBand />
      <JsonLd data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: abs(`/author/${a.slug}`), mainEntity: personLd(a) }} />
      <JsonLd data={breadcrumbLd([["Home", "/"], [a.name, `/author/${a.slug}`]])} />
    </>
  );
}
