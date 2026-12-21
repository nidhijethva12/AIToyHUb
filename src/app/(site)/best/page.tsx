import { BestTile } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { BESTS_QUERY } from "@/sanity/lib/queries";
import type { BestCard } from "@/sanity/types";

export const metadata = pageMeta({
  title: "Best AI toys",
  description: "Shortlists of the best AI toys for every budget, age and need. Every pick has been through a full hands-on review.",
  path: "/best",
});

export default async function BestIndexPage() {
  const lists = await sanityFetch<BestCard[]>(BESTS_QUERY);
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["Best picks"]]} kicker="Buying guides" title="Best AI toys" description="Shortlists for a budget, an age or a need. Every pick has been through a full review." />
      <div className="wrap page">
        {lists.length ? (
          <div className="bst">
            {lists.map((b) => (
              <BestTile key={b._id} b={b} />
            ))}
          </div>
        ) : (
          <p className="empty-note">No lists published yet.</p>
        )}
      </div>
      <CtaBand />
    </>
  );
}
