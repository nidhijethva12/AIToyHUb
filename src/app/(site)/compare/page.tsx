import { VsCardItem } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { COMPARISONS_QUERY } from "@/sanity/lib/queries";
import type { VsCard } from "@/sanity/types";

export const metadata = pageMeta({
  title: "Compare AI toys",
  description: "Side-by-side comparisons of popular AI toys: specs, privacy and who each one suits.",
  path: "/compare",
});

export default async function ComparePage() {
  const versus = await sanityFetch<VsCard[]>(COMPARISONS_QUERY);
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["Compare"]]} title="Compare AI toys" description="Side-by-side comparisons: specs, privacy and who each toy suits." />
      <div className="wrap page">
        {versus.length ? (
          <div className="grid">
            {versus.map((v) => (
              <VsCardItem key={v._id} v={v} />
            ))}
          </div>
        ) : (
          <p className="empty-note">No comparisons published yet.</p>
        )}
      </div>
      <CtaBand />
    </>
  );
}
