// Cards and list rows used on the home page and listing pages.
import Link from "next/link";

import { overallScore, scoreLabel } from "@/lib/constants";
import type { BestCard, PostCard as Post, ReviewCard as Review, VsCard } from "@/sanity/types";

import { Icon, Img, Stars, formatDate } from "./ui";

export const postLabel = (p: Post) => p.label || p.category?.title || "Article";
export const postHref = (p: { slug: string }) => `/blog/${p.slug}`;
export const reviewHref = (r: { slug: string }) => `/reviews/${r.slug}`;

export function ReviewCard({ r, priority }: { r: Review; priority?: boolean }) {
  const s = overallScore(r.scores);
  return (
    <Link className="rc" href={reviewHref(r)}>
      <span className="p">
        <Img image={r.mainImage} sizes="(max-width:700px) 100vw, 300px" priority={priority} />
        {s >= 9 ? <span className="lab">Editor’s choice</span> : r.toyType ? <span className="lab dk">{r.toyType}</span> : null}
      </span>
      <span className="x">
        <span className="meta">
          {r.brand}
          {r.brand && r.ageRange && <i />}
          {r.ageRange}
        </span>
        <h3>{r.title} review</h3>
        <span className="vd">{r.verdict}</span>
        <span className="rbox">
          <b className={s >= 8.5 ? "" : "mid"}>{s.toFixed(1)}</b>
          <span>
            <strong>{scoreLabel(s)}</strong>
            <Stars score={s} />
          </span>
          {r.price != null && <em>${r.price}</em>}
        </span>
      </span>
    </Link>
  );
}

export function PostCard({ p }: { p: Post }) {
  return (
    <Link className="card" href={postHref(p)}>
      <span className="p">
        <Img image={p.mainImage} sizes="(max-width:700px) 100vw, 380px" />
        <span className="tagc">{postLabel(p)}</span>
      </span>
      <span className="x">
        <span className="meta">
          {formatDate(p.publishedAt)}
          {p.readTime ? (
            <>
              <i />
              {p.readTime} min read
            </>
          ) : null}
        </span>
        <h3>{p.title}</h3>
        {p.excerpt && <p>{p.excerpt}</p>}
        <span className="ft">
          <span className="meta">{p.author ? `By ${p.author.name}` : ""}</span>
          <span className="go">
            Read <Icon name="arrow" size={16} />
          </span>
        </span>
      </span>
    </Link>
  );
}

export function FeedItem({ p }: { p: Post }) {
  return (
    <Link className="fi" href={postHref(p)}>
      <span className="p">
        <Img image={p.mainImage} sizes="(max-width:700px) 120px, 220px" />
      </span>
      <span className="x">
        <span className="ct">{postLabel(p)}</span>
        <h3>{p.title}</h3>
        {p.excerpt && <p>{p.excerpt}</p>}
        <span className="meta">
          {p.author && (
            <>
              By {p.author.name}
              <i />
            </>
          )}
          {formatDate(p.publishedAt)}
          {p.readTime ? (
            <>
              <i />
              {p.readTime} min read
            </>
          ) : null}
        </span>
      </span>
    </Link>
  );
}

export function OverlayCard({ p, big, priority }: { p: Post; big?: boolean; priority?: boolean }) {
  return (
    <Link className={`ov${big ? " big" : ""}`} href={postHref(p)}>
      <span className="ovi">
        <Img image={p.mainImage} sizes={big ? "(max-width:700px) 100vw, 640px" : "(max-width:700px) 120px, 320px"} priority={priority} />
      </span>
      <span className="cap">
        <span className="lab">{postLabel(p)}</span>
        <strong>{p.title}</strong>
        <span className="m">
          {p.author?.name}
          {p.author && p.publishedAt ? " · " : ""}
          {formatDate(p.publishedAt, true)}
        </span>
      </span>
    </Link>
  );
}

export function VsTile({ v }: { v: VsCard }) {
  if (!v.a || !v.b) return null;
  const sa = overallScore(v.a.scores), sb = overallScore(v.b.scores);
  const w = sa >= sb ? v.a : v.b;
  return (
    <Link className="vsi" href={`/compare/${v.slug}`}>
      <span className="pp">
        <div>
          <Img image={v.a.mainImage} sizes="200px" alt={v.a.title} />
        </div>
        <div>
          <Img image={v.b.mainImage} sizes="200px" alt={v.b.title} />
        </div>
        <b>VS</b>
      </span>
      <span className="x">
        <h3>
          {v.a.title} vs {v.b.title}
        </h3>
        <span className="sc2">
          <span>
            <b>{sa.toFixed(1)}</b> {v.a.brand}
          </span>
          <span>
            {v.b.brand} <b>{sb.toFixed(1)}</b>
          </span>
        </span>
        <span className="win">
          <Icon name="star" size={15} /> Winner: {w.title}
        </span>
      </span>
    </Link>
  );
}

export function BestTile({ b }: { b: BestCard }) {
  const top = b.picks?.[0];
  return (
    <Link href={`/best/${b.slug}`}>
      <Img image={b.mainImage ?? top?.mainImage} sizes="(max-width:700px) 100vw, 260px" />
      <span className="lab" style={{ alignSelf: "flex-start", marginBottom: "auto" }}>
        {b.picks?.length ?? 0} picks
      </span>
      <strong>{b.title}</strong>
      {top && <span>Top pick: {top.title}</span>}
    </Link>
  );
}

export function MiniReview({ r }: { r: Review }) {
  const s = overallScore(r.scores);
  return (
    <Link href={reviewHref(r)}>
      <span className="th">
        <Img image={r.mainImage} sizes="64px" alt="" />
      </span>
      <span>
        <strong>{r.title}</strong>
        <small>
          {r.ageRange}
          {r.price != null ? ` · $${r.price}` : ""}
        </small>
      </span>
      <b>{s.toFixed(1)}</b>
    </Link>
  );
}

export function RelRow({ href, image, title, sub }: { href: string; image?: Review["mainImage"]; title: string; sub: string }) {
  return (
    <Link className="rel" href={href}>
      <span className="th">
        <Img image={image} sizes="54px" alt="" />
      </span>
      <span>
        <strong>{title}</strong>
        <small>{sub}</small>
      </span>
    </Link>
  );
}
