import { notFound } from "next/navigation";

import { PostCard, ReviewCard } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/ui";
import { AGE_GROUPS, overallScore } from "@/lib/constants";
import { breadcrumbLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { AGE_QUERY } from "@/sanity/lib/queries";
import type { PostCard as Post, ReviewCard as Review } from "@/sanity/types";

const ageOf = (slug: string) => AGE_GROUPS.find((a) => a.value === slug);

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export function generateStaticParams() {
  return AGE_GROUPS.map((a) => ({ slug: a.value }));
}

export async function generateMetadata({ params }: PageProps<"/ages/[slug]">) {
  const { slug } = await params;
  const a = ageOf(slug);
  if (!a) return { title: "Not found" };
  return pageMeta({ title: `Best AI toys for ${a.title.toLowerCase()} (ages ${a.range})`, description: a.note, path: `/ages/${a.value}` });
}

export default async function AgePage({ params }: PageProps<"/ages/[slug]">) {
  const { slug } = await params;
  const a = ageOf(slug);
  if (!a) notFound();
  const d = await sanityFetch<{ reviews: Review[]; posts: Post[] }>(AGE_QUERY, { age: a.value });
  const reviews = [...d.reviews].sort((x, y) => overallScore(y.scores) - overallScore(x.scores));
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["By age", "/ages"], [a.title]]} kicker={`Ages ${a.range}`} title={`Best AI toys for ${a.title.toLowerCase()}`} description={a.note} />
      <div className="wrap page">
        <h2 className="sub">Reviewed for this age ({reviews.length})</h2>
        {reviews.length ? (
          <div className="g4n">
            {reviews.map((r) => (
              <ReviewCard key={r._id} r={r} />
            ))}
          </div>
        ) : (
          <p className="empty-note">No reviews for this age group yet.</p>
        )}
        {d.posts.length > 0 && (
          <>
            <h2 className="sub" style={{ marginTop: 56 }}>
              Guides and safety advice
            </h2>
            <div className="g3">
              {d.posts.map((p) => (
                <PostCard key={p._id} p={p} />
              ))}
            </div>
          </>
        )}
      </div>
      <CtaBand />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["By age", "/ages"], [a.title, `/ages/${a.value}`]])} />
    </>
  );
}
