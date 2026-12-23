import { BestCardItem } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { BESTS_QUERY } from "@/sanity/lib/queries";
import type { BestCard } from "@/sanity/types";

export const metadata = pageMeta({
  title: "Best AI toys",
  description: "Shortlists for a budget, an age or a need.",
  path: "/best",
});

export default async function BestIndexPage() {
  const lists = await sanityFetch<BestCard[]>(BESTS_QUERY);
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["Best picks"]]} title="Best AI toys" description="Shortlists for a budget, an age or a need." />
      <div className="wrap page">
        {lists.length ? (
          <div className="grid">
            {lists.map((b) => (
              <BestCardItem key={b._id} b={b} />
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
