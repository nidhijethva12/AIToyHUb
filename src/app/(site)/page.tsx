import type { Metadata } from "next";
import Link from "next/link";

import { OverlayCard, PostCard, ReviewCard, postHref, postLabel } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { Icon, SectionHead, formatDate } from "@/components/ui";
import { AGE_GROUPS, META_DESCRIPTION, SITE_NAME } from "@/lib/constants";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { HOME_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { PostCard as Post, ReviewCard as Review, Settings } from "@/sanity/types";

type Home = {
  posts: Post[];
  latest: Post[];
  reviews: Review[];
  bests: { title: string; slug: string }[];
  versus: { slug: string; a?: string; b?: string }[];
};

export async function generateMetadata(): Promise<Metadata> {
  const s = await sanityFetch<Settings>(SETTINGS_QUERY);
  return pageMeta({
    title: `${s?.siteName || SITE_NAME}: AI toy reviews and buying guides for parents`,
    description: META_DESCRIPTION,
    path: "/",
    image: s?.defaultOgImage,
  });
}

// Six short sections: hero, latest reviews, news and guides, shortlists and
// comparisons, shop by age, newsletter.
export default async function HomePage() {
  const d = await sanityFetch<Home>(HOME_QUERY);
  const [lead, s1, s2] = d.posts;
  const hero = new Set([lead, s1, s2].filter(Boolean).map((p) => p._id));
  const news = d.latest.filter((p) => !hero.has(p._id)).slice(0, 6);
  const versus = d.versus.filter((v) => v.a && v.b);

  if (!d.posts.length && !d.reviews.length) {
    return (
      <div className="wrap notfound">
        <h1>Welcome to {SITE_NAME}</h1>
        <p>There is no published content yet. Add your first post or review in the admin panel.</p>
        <Link className="btn" href="/studio">
          Open the admin panel
        </Link>
      </div>
    );
  }

  return (
    <>
      <div className="wrap">
        <h1 className="sr">{SITE_NAME}: research-based AI toy reviews, news and buying guides</h1>
        {lead && (
          <section className="tops" aria-label="Top stories">
            <OverlayCard p={lead} big priority />
            {s1 && <OverlayCard p={s1} />}
            {s2 && <OverlayCard p={s2} />}
            <div className="latest">
              <h2>Latest</h2>
              <ol className="tl">
                {d.latest.slice(0, 6).map((p) => (
                  <li key={p._id}>
                    <time dateTime={p.publishedAt}>
                      {formatDate(p.publishedAt, true)} · {postLabel(p)}
                    </time>
                    <Link href={postHref(p)}>{p.title}</Link>
                  </li>
                ))}
              </ol>
              <Link className="link" href="/blog">
                All articles <Icon name="arrow" size={15} />
              </Link>
            </div>
          </section>
        )}
      </div>

      {d.reviews.length > 0 && (
        <section className="nsec">
          <div className="wrap">
            <SectionHead title="Latest reviews" href="/reviews" label="All reviews" />
            <div className="grid g4">
              {d.reviews.slice(0, 4).map((r) => (
                <ReviewCard key={r._id} r={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      {news.length > 0 && (
        <section className="nsec">
          <div className="wrap">
            <SectionHead title="Latest news and guides" href="/blog" label="All articles" />
            <div className="grid g3">
              {news.map((p) => (
                <PostCard key={p._id} p={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {(d.bests.length > 0 || versus.length > 0) && (
        <section className="nsec">
          <div className="wrap">
            <SectionHead title="Shortlists and comparisons" href="/best" label="All shortlists" />
            {d.bests.length > 0 && (
              <ul className="linkrow" aria-label="Best AI toys 2026">
                {d.bests.map((b) => (
                  <li key={b.slug}>
                    <Link href={`/best/${b.slug}`}>{b.title}</Link>
                  </li>
                ))}
              </ul>
            )}
            {versus.length > 0 && (
              <ul className="linkrow" aria-label="Comparisons">
                {versus.map((v) => (
                  <li key={v.slug}>
                    <Link href={`/compare/${v.slug}`}>
                      {v.a} vs {v.b}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      )}

      <section className="nsec">
        <div className="wrap">
          <SectionHead title="Shop by age" href="/ages" label="All ages" />
          <div className="agen">
            {AGE_GROUPS.map((a) => (
              <Link key={a.value} href={`/ages/${a.value}`}>
                <b>{a.range}</b>
                <span>
                  <strong>{a.title}</strong>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
