// Shapes of the query results in queries.ts.
import type { PortableTextBlock } from "next-sanity";

import type { AgeGroup, Scores } from "@/lib/constants";

export type SanityImage = {
  _type?: string;
  asset?: { _id: string; url: string; metadata?: { lqip?: string; dimensions?: { width: number; height: number } } };
  alt?: string;
  caption?: string;
  credit?: string;
  creditUrl?: string;
  placement?: "full" | "side" | "wide";
  hotspot?: { x: number; y: number; height: number; width: number } | null;
  crop?: { top: number; bottom: number; left: number; right: number } | null;
} | null;

export type Seo = { title?: string; description?: string; canonical?: string; noIndex?: boolean; ogImage?: SanityImage } | null;
export type Source = { _key: string; title: string; url?: string; publisher?: string };
export type ImageCredit = { _key: string; label: string; creditText: string; url?: string };
export type Sourced = { sources?: Source[]; imageCredits?: ImageCredit[] };
export type Faq = { _key: string; question: string; answer: string };
export type AuthorRef = { name: string; slug: string; role?: string; bio?: string; image?: SanityImage; links?: { x?: string; linkedin?: string; website?: string } } | null;

export type PostCard = {
  _id: string;
  _type: "post";
  title: string;
  slug: string;
  excerpt?: string;
  label?: string;
  ageGroup?: AgeGroup;
  publishedAt?: string;
  _updatedAt: string;
  featured?: boolean;
  category?: { title: string; slug: string } | null;
  mainImage?: SanityImage;
  author?: AuthorRef;
  readTime?: number;
};

export type ReviewCard = {
  _id: string;
  _type: "review";
  title: string;
  slug: string;
  brand?: string;
  ageGroup?: AgeGroup;
  ageRange?: string;
  toyType?: string;
  price?: number;
  verdict?: string;
  bestFor?: string;
  scores?: Scores;
  publishedAt?: string;
  _updatedAt: string;
  featured?: boolean;
  mainImage?: SanityImage;
  author?: AuthorRef;
  buyUrl?: string;
};

export type PostDetail = PostCard & Sourced & {
  quickAnswer?: string;
  takeaways?: string[];
  faqs?: Faq[];
  seo?: Seo;
  categories?: { title: string; slug: string }[];
  body?: PortableTextBlock[];
  related?: PostCard[];
};

export type ReviewDetail = ReviewCard & Sourced & {
  skipIf?: string;
  pros?: string[];
  cons?: string[];
  specs?: { _key: string; label: string; value: string }[];
  usingAtHome?: string;
  safetyPrivacy?: string;
  learningValue?: string;
  faqs?: Faq[];
  seo?: Seo;
  gallery?: SanityImage[];
  body?: PortableTextBlock[];
  similar?: ReviewCard[];
  others?: ReviewCard[];
  versus?: { slug: string; a: string; b: string } | null;
};

export type BestCard = { _id: string; title: string; slug: string; description?: string; publishedAt?: string; mainImage?: SanityImage; picks: ReviewCard[] };
export type BestDetail = BestCard & Sourced & { _updatedAt: string; seo?: Seo };

export type VsCard = { _id: string; slug: string; verdict?: string; publishedAt?: string; a: ReviewCard & { specs?: { label: string; value: string }[] }; b: ReviewCard & { specs?: { label: string; value: string }[] } };
export type VsDetail = VsCard & Sourced & { chooseA?: string; chooseB?: string; _updatedAt: string; seo?: Seo };

export type Settings = {
  siteName?: string;
  tagline?: string;
  description?: string;
  disclosure?: string;
  social?: { x?: string; instagram?: string; youtube?: string; facebook?: string };
  defaultOgImage?: SanityImage;
} | null;

export type SearchIndex = {
  posts: { title: string; slug: string; label?: string; category?: string; mainImage?: SanityImage }[];
  reviews: { title: string; slug: string; toyType?: string; ageRange?: string; price?: number; mainImage?: SanityImage }[];
};
