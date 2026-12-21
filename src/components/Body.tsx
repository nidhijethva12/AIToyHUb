// Renders Portable Text (the body field) with the site's custom blocks.
import Link from "next/link";
import { PortableText, type PortableTextBlock, type PortableTextComponents } from "next-sanity";

import { overallScore } from "@/lib/constants";
import type { ReviewCard, SanityImage } from "@/sanity/types";

import { Icon, Img, ScoreRing } from "./ui";

export function slugifyHeading(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
}

const blockText = (b: PortableTextBlock) =>
  ((b.children as { text?: string }[] | undefined) ?? []).map((c) => c.text ?? "").join("");

// Headings in the body, for the "In this article" menu.
export function headingsOf(body?: PortableTextBlock[]): { id: string; text: string }[] {
  return (body ?? []).filter((b) => b._type === "block" && b.style === "h2").map((b) => ({ text: blockText(b), id: slugifyHeading(blockText(b)) }));
}

function youtubeId(url: string): string | null {
  const m = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

const components: PortableTextComponents = {
  block: {
    h2: ({ children, value }) => <h2 id={slugifyHeading(blockText(value))}>{children}</h2>,
    h3: ({ children }) => <h3>{children}</h3>,
    blockquote: ({ children }) => <blockquote>{children}</blockquote>,
  },
  marks: {
    link: ({ children, value }) => {
      const href: string = value?.href ?? "#";
      if (href.startsWith("/")) return <Link href={href}>{children}</Link>;
      const rel = value?.sponsored ? "sponsored nofollow noopener" : "noopener";
      return (
        <a href={href} rel={rel} target="_blank">
          {children}
        </a>
      );
    },
  },
  types: {
    mainImage: ({ value }: { value: SanityImage }) =>
      value?.asset ? (
        <figure>
          <div className="fig">
            <Img image={value} sizes="(max-width:1020px) 100vw, 760px" />
          </div>
          {value.caption && <figcaption>{value.caption}</figcaption>}
        </figure>
      ) : null,
    tip: ({ value }: { value: { title?: string; text: string } }) => (
      <aside className="callout">
        <Icon name="bulb" size={22} />
        <span>
          <b>{value.title || "Parent tip"}</b>
          {value.text}
        </span>
      </aside>
    ),
    productBox: ({ value }: { value: { note?: string; review?: ReviewCard | null } }) => {
      const r = value.review;
      if (!r) return null;
      const s = overallScore(r.scores);
      return (
        <aside className="pbox">
          <span className="p">
            <Img image={r.mainImage} sizes="140px" />
          </span>
          <span className="x">
            <span className="meta">{r.toyType}</span>
            <strong>{r.title}</strong>
            <span style={{ color: "var(--muted)" }}>{value.note || r.verdict}</span>
          </span>
          <span className="acts">
            <ScoreRing score={s} />
            <Link className="btn sm" href={`/reviews/${r.slug}`}>
              Read review
            </Link>
            {r.buyUrl && (
              <a className="btn sm ghost" href={r.buyUrl} rel="sponsored nofollow noopener" target="_blank">
                Check price
              </a>
            )}
          </span>
        </aside>
      );
    },
    youtube: ({ value }: { value: { url: string; title?: string } }) => {
      const id = youtubeId(value.url ?? "");
      if (!id) return null;
      return (
        <div className="video">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}`}
            title={value.title || "YouTube video"}
            loading="lazy"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    },
  },
};

export function Body({ value }: { value?: PortableTextBlock[] }) {
  if (!value?.length) return null;
  return <PortableText value={value} components={components} />;
}
