import { CtaBand } from "@/components/chrome";
import { ReviewsBrowser } from "@/components/client/browsers";
import { PageHead } from "@/components/PageHead";
import { JsonLd } from "@/components/ui";
import { abs, breadcrumbLd, pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { REVIEWS_QUERY } from "@/sanity/lib/queries";
import type { ReviewCard } from "@/sanity/types";

export const metadata = pageMeta({
  title: "AI toy reviews",
  description: "Hands-on reviews of every AI toy we test, scored on safety, privacy, learning, age fit and value.",
  path: "/reviews",
});

export default async function ReviewsPage() {
  const reviews = await sanityFetch<ReviewCard[]>(REVIEWS_QUERY);
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["Reviews"]]} kicker={`${reviews.length} toys tested`} title="AI toy reviews" description="Hands-on reviews of every AI toy we test, scored on the same five pillars." />
      <div className="wrap page">
        {reviews.length ? <ReviewsBrowser reviews={reviews} /> : <p className="empty-note">No reviews published yet.</p>}
      </div>
      <CtaBand />
      <JsonLd data={breadcrumbLd([["Home", "/"], ["Reviews", "/reviews"]])} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          itemListElement: reviews.slice(0, 30).map((r, i) => ({ "@type": "ListItem", position: i + 1, url: abs(`/reviews/${r.slug}`), name: r.title })),
        }}
      />
    </>
  );
}
