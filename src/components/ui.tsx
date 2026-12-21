// Small presentational pieces used across the site.
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";


import { scoreLabel } from "@/lib/constants";

import { Img } from "./Img";
import type { SanityImage } from "@/sanity/types";

const PATHS: Record<string, ReactNode> = {
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  up: <path d="M12 19V5M6 11l6-6 6 6" />,
  shield: <><path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" /><path d="M8.5 12l2.5 2.5 4.5-5" /></>,
  lock: <><rect x="4.5" y="10.5" width="15" height="10" rx="2.5" /><path d="M8 10.5V7.5a4 4 0 018 0v3" /></>,
  book: <><path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z" /><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5" /></>,
  child: <><circle cx="12" cy="6" r="3" /><path d="M6 21v-3a6 6 0 0112 0v3M9 13l-3-2M15 13l3-2" /></>,
  coin: <><circle cx="12" cy="12" r="8.5" /><path d="M14.5 9.2c-.5-.8-1.4-1.2-2.5-1.2-1.6 0-2.7.8-2.7 2s1.1 1.6 2.7 2 2.7.9 2.7 2.1-1.1 2-2.7 2c-1.2 0-2.2-.5-2.7-1.4M12 6.5v11" /></>,
  cart: <><path d="M3 4h2l2.4 11.2a1.5 1.5 0 001.5 1.2h8.6a1.5 1.5 0 001.5-1.1L21 8H6" /><circle cx="9.5" cy="20" r="1.2" /><circle cx="17.5" cy="20" r="1.2" /></>,
  flask: <><path d="M9 3h6M10 3v6L4.8 18.2A2 2 0 006.5 21h11a2 2 0 001.7-2.8L14 9V3" /><path d="M7 15h10" /></>,
  ban: <><circle cx="12" cy="12" r="8.5" /><path d="M6 6l12 12" /></>,
  swap: <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0012 3z" />,
  calendar: <><rect x="3.5" y="5" width="17" height="15.5" rx="2.5" /><path d="M3.5 10h17M8 3v4M16 3v4" /></>,
  star: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.8z" />,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0116 0" /></>,
};
const PILLAR_ICON: Record<string, string> = { safety: "shield", privacy: "lock", education: "book", ageFit: "child", value: "coin" };

export function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return (
    <svg className="ic" aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {PATHS[name] ?? PATHS[PILLAR_ICON[name]]}
    </svg>
  );
}

export { Img } from "./Img";

export function ScoreRing({ score, size }: { score: number; size?: "lg" | "xl" }) {
  const tone = score >= 9 ? "a" : score >= 8 ? "" : "c";
  return (
    <span className={`ring ${tone} ${size ?? ""}`} style={{ "--v": score * 10 } as CSSProperties} role="img" aria-label={`Score ${score.toFixed(1)} out of 10`}>
      {score.toFixed(1)}
      {size === "xl" && <small>out of 10</small>}
    </span>
  );
}

export function Stars({ score }: { score: number }) {
  const n = Math.round(score / 2);
  return (
    <span className="stars" aria-hidden="true">
      {"★".repeat(n)}
      {"☆".repeat(5 - n)}
    </span>
  );
}

export function RatingWord({ score }: { score: number }) {
  return <>{scoreLabel(score)}</>;
}

export function Crumbs({ items }: { items: [string, string?][] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map(([label, href], i) =>
        href ? (
          <span key={i} style={{ display: "contents" }}>
            <Link href={href}>{label}</Link>
            <span aria-hidden="true">/</span>
          </span>
        ) : (
          <span key={i} aria-current="page">
            {label}
          </span>
        ),
      )}
    </nav>
  );
}

// Structured data for Google. `<` is escaped so content can't close the script tag.
export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function FaqList({ items, openFirst = true }: { items: { question: string; answer: string }[]; openFirst?: boolean }) {
  return (
    <div className="faq">
      {items.map((f, i) => (
        <details key={i} open={openFirst && i === 0}>
          <summary>{f.question}</summary>
          <p>{f.answer}</p>
        </details>
      ))}
    </div>
  );
}

export function SectionHead({ title, href, label }: { title: string; href?: string; label?: string }) {
  return (
    <div className="nh">
      <h2>{title}</h2>
      {href && (
        <Link href={href}>
          {label ?? "See all"} <Icon name="arrow" size={15} />
        </Link>
      )}
    </div>
  );
}

export function Avatar({ name, image, className = "avatar" }: { name?: string; image?: SanityImage; className?: string }) {
  if (image?.asset)
    return (
      <span className="aimg" aria-hidden="true">
        <Img image={image} sizes="96px" alt="" />
      </span>
    );
  const initials = (name ?? "?").split(" ").filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span className={className} aria-hidden="true">
      {initials}
    </span>
  );
}

export function formatDate(iso?: string, short = false): string {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", short ? { month: "short", day: "numeric", timeZone: "UTC" } : { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}
