// Renders Portable Text (the body field) with the site's custom blocks.
import NextImage from "next/image";
import Link from "next/link";
import { PortableText, type PortableTextBlock, type PortableTextComponents } from "next-sanity";

import type { ReviewCard, SanityImage } from "@/sanity/types";

import { Icon } from "./ui";
import { Img } from "./Img";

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
    mainImage: ({ value }: { value: SanityImage }) => <Figure image={value} />,
    bodyImage: ({ value }: { value: SanityImage }) => <Figure image={value} />,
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

// Caption line: caption text, then the credit (linked when a URL is set).
export function Caption({ image }: { image?: SanityImage }) {
  if (!image?.caption && !image?.credit) return null;
  return (
    <figcaption>
      {image.caption}
      {image.credit && (
        <span className="credit">
          {image.caption ? " " : ""}
          {image.creditUrl ? (
            <a href={image.creditUrl} rel="noopener" target="_blank">
              {image.credit}
            </a>
          ) : (
            image.credit
          )}
        </span>
      )}
    </figcaption>
  );
}

// An image at its natural shape (portrait or landscape, no forced crop) in one
// of three placements: full (column width), side (floats right) or wide.
export function Figure({ image, priority, placement }: { image?: SanityImage; priority?: boolean; placement?: "full" | "side" | "wide" }) {
  if (!image?.asset) return null;
  const place = placement ?? image.placement ?? "full";
  const dims = image.asset.metadata?.dimensions;
  const width = dims?.width ?? 1600;
  const height = dims?.height ?? 1000;
  const sizes = place === "side" ? "(max-width:760px) 100vw, 320px" : place === "wide" ? "(max-width:1080px) 100vw, 1040px" : "(max-width:760px) 100vw, 720px";
  const src = image.asset.url.startsWith("https://cdn.sanity.io/") ? `${image.asset.url}?w=${place === "wide" ? 2080 : 1440}&auto=format&fit=max` : image.asset.url;
  return (
    <figure className={`fig fig-${place}`}>
      <NextImage src={src} alt={image.alt ?? ""} width={width} height={height} sizes={sizes} priority={priority} unoptimized={!src.startsWith("https://cdn.sanity.io/")} />
      <Caption image={image} />
    </figure>
  );
}
