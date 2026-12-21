// One image component for the whole site: an image from Sanity that fills its
// (position: relative) parent, resized by Sanity's image CDN.
import NextImage from "next/image";
import { Image } from "next-sanity/image";

import { dataset, projectId } from "@/sanity/env";
import type { SanityImage } from "@/sanity/types";

export function Img({ image, sizes, priority, alt }: { image?: SanityImage; sizes: string; priority?: boolean; alt?: string }) {
  if (!image?.asset) return null;
  const altText = alt ?? image.alt ?? "";
  const url = image.asset.url;
  // Real Sanity assets always live on cdn.sanity.io. Anything else (only the
  // local sample-data server) is shown as-is, without CDN resizing.
  if (url && !url.startsWith("https://cdn.sanity.io/")) {
    return <NextImage src={url} alt={altText} fill sizes={sizes} className="ph" priority={priority} unoptimized />;
  }
  return <Image projectId={projectId} dataset={dataset} src={image} alt={altText} fill sizes={sizes} className="ph" priority={priority} />;
}
