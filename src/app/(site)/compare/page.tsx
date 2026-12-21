import { VsTile } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { CompareTool } from "@/components/client/browsers";
import { PageHead } from "@/components/PageHead";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { COMPARISONS_QUERY, REVIEWS_QUERY } from "@/sanity/lib/queries";
import type { ReviewCard, VsCard } from "@/sanity/types";

export const metadata = pageMeta({
  title: "Compare AI toys",
  description: "Pick any two AI toys and see how they score on safety, privacy, learning, age fit and value, side by side.",
  path: "/compare",
});

export default async function ComparePage() {
  const [reviews, versus] = await Promise.all([sanityFetch<ReviewCard[]>(REVIEWS_QUERY), sanityFetch<VsCard[]>(COMPARISONS_QUERY)]);
  const pairs = versus.filter((v) => v.a && v.b).map((v) => ({ slug: v.slug, a: v.a._id, b: v.b._id }));
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["Compare"]]} kicker="Head to head" title="Compare AI toys" description="Pick any two toys to see how they score on every pillar, or start with one of our written comparisons." />
      <div className="wrap page">
        <CompareTool reviews={reviews} pairs={pairs} />
        {versus.length > 0 && (
          <>
            <h2 className="sub" style={{ marginTop: 56 }}>
              Written comparisons
            </h2>
            <div className="vsn">
              {versus.map((v) => (
                <VsTile key={v._id} v={v} />
              ))}
            </div>
          </>
        )}
      </div>
      <CtaBand />
    </>
  );
}
