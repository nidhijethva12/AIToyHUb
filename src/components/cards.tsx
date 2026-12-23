// Cards used on the home page and listing pages. One card style for the whole
// site: image, small meta line, title, one-line summary. No scores, stars,
// badges or footer rows on cards.
import Link from "next/link";

import type { BestCard as Best, PostCard as Post, ReviewCard as Review, SanityImage, VsCard } from "@/sanity/types";

import { Img, formatDate } from "./ui";

export const postLabel = (p: Post) => p.label || p.category?.title || "Article";
export const postHref = (p: { slug: string }) => `/blog/${p.slug}`;
export const reviewHref = (r: { slug: string }) => `/reviews/${r.slug}`;

export function Card({ href, image, meta, title, summary, priority }: { href: string; image?: SanityImage; meta: (string | undefined | false)[]; title: string; summary?: string; priority?: boolean }) {
  const parts = meta.filter(Boolean) as string[];
  return (
    <Link className="card" href={href}>
      <span className="p">
        <Img image={image} sizes="(max-width:700px) 100vw, 380px" priority={priority} />
      </span>
      <span className="x">
        {parts.length > 0 && (
          <span className="meta">
            {parts.map((m, i) => (
              <span key={i} style={{ display: "contents" }}>
                {i > 0 && <i />}
                {m}
              </span>
            ))}
          </span>
        )}
        <h3>{title}</h3>
        {summary && <p>{summary}</p>}
      </span>
    </Link>
  );
}

export function ReviewCard({ r, priority }: { r: Review; priority?: boolean }) {
  return <Card href={reviewHref(r)} image={r.mainImage} meta={[r.brand, r.ageRange, r.price != null && `$${r.price}`]} title={`${r.title} review`} summary={r.verdict} priority={priority} />;
}

export function PostCard({ p }: { p: Post }) {
  return <Card href={postHref(p)} image={p.mainImage} meta={[postLabel(p), formatDate(p.publishedAt)]} title={p.title} summary={p.excerpt} />;
}

export function VsCardItem({ v }: { v: VsCard }) {
  if (!v.a || !v.b) return null;
  return <Card href={`/compare/${v.slug}`} image={v.a.mainImage} meta={["Comparison", formatDate(v.publishedAt)]} title={`${v.a.title} vs ${v.b.title}`} summary={v.verdict} />;
}

export function BestCardItem({ b }: { b: Best }) {
  return <Card href={`/best/${b.slug}`} image={b.mainImage ?? b.picks?.[0]?.mainImage} meta={["Buying guide", formatDate(b.publishedAt)]} title={b.title} summary={b.description} />;
}

// Hero story with the title over the photo (home page only).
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
