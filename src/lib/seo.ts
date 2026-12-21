// Page metadata and structured data (JSON-LD) helpers.
import type { Metadata } from "next";

import { urlFor } from "@/sanity/lib/image";
import type { AuthorRef, Faq, SanityImage, Seo } from "@/sanity/types";

import { ALLOW_INDEXING, SITE_NAME, SITE_URL } from "./constants";

export const abs = (path: string) => (path.startsWith("http") ? path : `${SITE_URL}${path}`);

export function ogImageUrl(img?: SanityImage): string | undefined {
  return img?.asset ? urlFor(img).width(1200).height(630).fit("crop").auto("format").url() : undefined;
}

type MetaInput = {
  title: string;
  description?: string;
  path: string;
  seo?: Seo;
  image?: SanityImage;
  type?: "website" | "article";
  publishedAt?: string;
  updatedAt?: string;
  author?: string;
};

// Builds <title>, description, canonical, Open Graph and Twitter tags.
// SEO fields from the admin panel win; the page title and excerpt are the fallback.
export function pageMeta(m: MetaInput): Metadata {
  const title = m.seo?.title || m.title;
  const description = m.seo?.description || m.description;
  const canonical = m.seo?.canonical || abs(m.path);
  const image = ogImageUrl(m.seo?.ogImage) || ogImageUrl(m.image);
  return {
    title: { absolute: title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}` },
    description,
    alternates: { canonical },
    robots: !ALLOW_INDEXING ? { index: false, follow: false } : m.seo?.noIndex ? { index: false, follow: true } : undefined,
    openGraph: {
      title,
      description,
      url: abs(m.path),
      siteName: SITE_NAME,
      type: m.type ?? "website",
      images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
      ...(m.type === "article" ? { publishedTime: m.publishedAt, modifiedTime: m.updatedAt, authors: m.author ? [m.author] : undefined } : {}),
    },
    twitter: { card: image ? "summary_large_image" : "summary", title, description, images: image ? [image] : undefined },
  };
}

export const breadcrumbLd = (items: [string, string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: abs(path) })),
});

export const faqLd = (faqs?: Faq[]) =>
  faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.question, acceptedAnswer: { "@type": "Answer", text: f.answer } })),
      }
    : null;

export const personLd = (a: AuthorRef) =>
  a
    ? {
        "@type": "Person",
        name: a.name,
        url: abs(`/author/${a.slug}`),
        jobTitle: a.role,
        sameAs: [a.links?.x, a.links?.linkedin, a.links?.website].filter(Boolean),
      }
    : undefined;

export const publisherLd = () => ({ "@type": "Organization", name: SITE_NAME, url: SITE_URL });

export const articleLd = (p: { title: string; description?: string; path: string; image?: SanityImage; publishedAt?: string; updatedAt?: string; author?: AuthorRef }) => ({
  "@context": "https://schema.org",
  "@type": "Article",
  headline: p.title,
  description: p.description,
  image: ogImageUrl(p.image),
  datePublished: p.publishedAt,
  dateModified: p.updatedAt,
  author: personLd(p.author ?? null),
  publisher: publisherLd(),
  mainEntityOfPage: abs(p.path),
});
