import type { Metadata } from "next";
import Link from "next/link";

import { BestTile, FeedItem, MiniReview, OverlayCard, ReviewCard, VsTile, postHref, postLabel } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { NewsletterForm } from "@/components/client/widgets";
import { Icon, Img, SectionHead, formatDate } from "@/components/ui";
import { AGE_GROUPS, PILLARS, SITE_NAME, overallScore } from "@/lib/constants";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { HOME_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { BestCard, PostCard, ReviewCard as Review, Settings, VsCard } from "@/sanity/types";

type Home = {
  posts: PostCard[];
  latest: PostCard[];
  reviews: Review[];
  bests: BestCard[];
  versus: VsCard[];
  categories: { title: string; slug: string }[];
  ageCounts: Record<string, number>;
};

export async function generateMetadata(): Promise<Metadata> {
  const s = await sanityFetch<Settings>(SETTINGS_QUERY);
  return pageMeta({
    title: `${s?.siteName || SITE_NAME}: ${s?.tagline || "AI toy reviews and news for parents"}`,
    description: s?.description || "Independent, hands-on reviews of AI toys for kids, scored on safety, privacy, learning, age fit and value.",
    path: "/",
    image: s?.defaultOgImage,
  });
}

const PILLS: [string, string, string][] = [
  ["/reviews", "star", "Reviews"],
  ["/best", "check", "Best picks"],
  ["/compare", "swap", "Compare"],
  ["/category/safety", "shield", "Safety Hub"],
  ["/category/guides", "book", "Buying guides"],
  ["/category/news", "calendar", "News"],
  ["/ages", "child", "Toys by age"],
  ["/about", "flask", "How we test"],
];

function CategoryBlock({ title, slug, posts }: { title: string; slug: string; posts: PostCard[] }) {
  const [lead, ...rest] = posts;
  if (!lead) return null;
  return (
    <div className="cb">
      <SectionHead title={title} href={`/category/${slug}`} />
      <Link className="lead" href={postHref(lead)}>
        <span className="p">
          <Img image={lead.mainImage} sizes="(max-width:700px) 100vw, 400px" />
        </span>
        <h3>{lead.title}</h3>
        <span className="meta">
          {lead.author?.name}
          {lead.author && <i />}
          {formatDate(lead.publishedAt, true)}
        </span>
      </Link>
      <ul>
        {rest.slice(0, 4).map((p) => (
          <li key={p._id}>
            <Link href={postHref(p)}>
              {p.title}
              <small>
                {formatDate(p.publishedAt, true)}
                {p.readTime ? ` · ${p.readTime} min read` : ""}
              </small>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function HomePage() {
  const d = await sanityFetch<Home>(HOME_QUERY);
  const [lead, s1, s2, s3, s4] = d.posts;
  const used = new Set([lead, s1, s2, s3, s4].filter(Boolean).map((p) => p._id));
  const feed = d.latest.filter((p) => !used.has(p._id)).slice(0, 8);
  const picks = (d.posts.filter((p) => p.featured).length ? d.posts.filter((p) => p.featured) : d.latest).slice(0, 5);
  const topRated = [...d.reviews].sort((a, b) => overallScore(b.scores) - overallScore(a.scores)).slice(0, 5);
  const inCat = (slug: string) => d.latest.filter((p) => p.category?.slug === slug);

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
      {d.latest.length > 0 && (
        <div className="ticker">
          <div className="wrap">
            <b>Trending</b>
            <div className="tk">
              <div>
                {[...d.latest.slice(0, 8), ...d.latest.slice(0, 8)].map((p, i) => (
                  <Link key={i} href={postHref(p)} tabIndex={i >= Math.min(8, d.latest.length) ? -1 : undefined} aria-hidden={i >= Math.min(8, d.latest.length) || undefined}>
                    {p.title}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="wrap">
        <nav className="pills" aria-label="Sections">
          {PILLS.map(([href, icon, label]) => (
            <Link key={href} href={href}>
              <Icon name={icon} size={16} />
              {label}
            </Link>
          ))}
        </nav>
        <h1 className="sr">{SITE_NAME}: AI toy reviews, news and buying guides</h1>
        {lead && (
          <section className="tops" aria-label="Top stories">
            <OverlayCard p={lead} big priority />
            {s1 && <OverlayCard p={s1} />}
            {s2 && <OverlayCard p={s2} />}
            <div className="latest">
              <h2>
                <span className="live" aria-hidden="true" />
                Latest
              </h2>
              <ol className="tl">
                {d.latest.slice(0, 7).map((p) => (
                  <li key={p._id}>
                    <time dateTime={p.publishedAt}>
                      {formatDate(p.publishedAt, true)} · {postLabel(p)}
                    </time>
                    <Link href={postHref(p)}>{p.title}</Link>
                  </li>
                ))}
              </ol>
              <Link className="link" href="/blog">
                All news <Icon name="arrow" size={15} />
              </Link>
            </div>
            {s3 && <OverlayCard p={s3} />}
            {s4 && <OverlayCard p={s4} />}
          </section>
        )}
      </div>

      {d.reviews.length > 0 && (
        <section className="nsec">
          <div className="wrap">
            <SectionHead title="Latest reviews" href="/reviews" label="All reviews" />
            <div className="g4n rail-m">
              {d.reviews.slice(0, 8).map((r) => (
                <ReviewCard key={r._id} r={r} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="nsec band">
        <div className="wrap feedwrap">
          <div>
            <SectionHead title="Latest news and guides" href="/blog" label="More news" />
            <div className="feed">
              {feed.length ? feed.map((p) => <FeedItem key={p._id} p={p} />) : <p className="empty-note">More stories are on the way.</p>}
            </div>
            <Link className="btn ghost morebtn" href="/blog">
              Load more stories <Icon name="arrow" size={16} />
            </Link>
          </div>
          <aside className="rail">
            {picks.length > 0 && (
              <div>
                <h3>Editor’s picks</h3>
                <ol className="pop">
                  {picks.map((p) => (
                    <li key={p._id}>
                      <Link href={postHref(p)}>
                        {p.title}
                        <small>
                          {postLabel(p)}
                          {p.readTime ? ` · ${p.readTime} min read` : ""}
                        </small>
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {topRated.length > 0 && (
              <div>
                <h3>Top rated</h3>
                <div className="mini">
                  {topRated.map((r) => (
                    <MiniReview key={r._id} r={r} />
                  ))}
                </div>
              </div>
            )}
            <div className="nlbox">
              <strong>Get the weekly brief</strong>
              <p>New reviews, safety alerts and the best picks of the week, every Friday.</p>
              <NewsletterForm id="nl-rail" />
            </div>
          </aside>
        </div>
      </section>

      {d.bests.length > 0 && (
        <section className="nsec">
          <div className="wrap">
            <SectionHead title="Best AI toys 2026" href="/best" label="All buying guides" />
            <div className="bst rail-m">
              {d.bests.map((b) => (
                <BestTile key={b._id} b={b} />
              ))}
            </div>
          </div>
        </section>
      )}

      {d.versus.length > 0 && (
        <section className="nsec band">
          <div className="wrap">
            <SectionHead title="Head to head" href="/compare" label="Compare any two" />
            <div className="vsn rail-m">
              {d.versus.map((v) => (
                <VsTile key={v._id} v={v} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="nsec">
        <div className="wrap cols3">
          <CategoryBlock title="Safety Hub" slug="safety" posts={inCat("safety")} />
          <CategoryBlock title="Buying guides" slug="guides" posts={inCat("guides")} />
          <CategoryBlock title="Industry news" slug="news" posts={inCat("news")} />
        </div>
      </section>

      <section className="nsec band">
        <div className="wrap">
          <SectionHead title="Shop by age" href="/ages" label="Age guide" />
          <div className="agen">
            {AGE_GROUPS.map((a) => (
              <Link key={a.value} href={`/ages/${a.value}`}>
                <b>{a.range}</b>
                <span>
                  <strong>{a.title}</strong>
                  <small>{d.ageCounts[a.value] ?? 0} toys reviewed</small>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec deep">
        <div className="wrap">
          <div className="sec-head">
            <div>
              <span className="kicker">How we test</span>
              <h2>Every score means the same thing</h2>
              <p>We buy every toy at retail, use it at home for weeks and score it on five weighted pillars. No maker pays for a review.</p>
            </div>
            <Link className="link" href="/about" style={{ color: "#fff" }}>
              Our method <Icon name="arrow" size={16} />
            </Link>
          </div>
          <div className="meth">
            {PILLARS.map((p) => (
              <div key={p.key}>
                <b>{p.weight}%</b>
                <strong>{p.name}</strong>
                <span>{p.how}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
