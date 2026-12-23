// Fixed lists shared by the Sanity schemas and the website.

export const SITE_NAME = "AIToyHub";

// Search engines are blocked unless this is "true". Keeps preview and demo
// deployments (sample content, *.vercel.app) out of Google until launch.
export const ALLOW_INDEXING = process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true";

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

// Age groups a review or post can belong to. The value is stored in Sanity;
// the rest is display text.
export const AGE_GROUPS = [
  { value: "toddlers", title: "Toddlers", range: "2–4", note: "Gentle, screen-light toys built for the earliest years." },
  { value: "kids", title: "Kids", range: "5–7", note: "Adaptive learning toys that grow with curious minds." },
  { value: "tweens", title: "Tweens", range: "8–12", note: "Coding robots and kits that respect older kids." },
  { value: "teens", title: "Teens", range: "13+", note: "Advanced robots and real programming." },
] as const;

export type AgeGroup = (typeof AGE_GROUPS)[number]["value"];

// The five research-score rows, in display order. Weights add up to 100 and
// decide the overall number; they are not shown on the site.
export const PILLARS = [
  { key: "privacy", label: "Privacy and data", weight: 20 },
  { key: "safety", label: "Safety and build", weight: 30 },
  { key: "education", label: "Learning value", weight: 20 },
  { key: "ageFit", label: "Age fit", weight: 15 },
  { key: "value", label: "Value for money", weight: 15 },
] as const;

export type PillarKey = (typeof PILLARS)[number]["key"];
export type Scores = Partial<Record<PillarKey, number>>;

// Weighted average of the pillar scores, rounded to one decimal place.
export function overallScore(scores: Scores | null | undefined): number {
  if (!scores) return 0;
  const total = PILLARS.reduce((sum, p) => sum + (scores[p.key] ?? 0) * p.weight, 0);
  return Math.round(total / 10) / 10;
}

// Site-wide copy. AIToyHub does not buy or test toys: reviews are research-based.
export const BRAND_LINE = "Independent, research-based reviews of AI toys for kids.";
export const META_DESCRIPTION = "Independent, research-based reviews, comparisons and buying guides for AI toys and kids’ tech.";
export const DISCLOSURE = "Some links are affiliate links. If you buy through them we may earn a commission, at no cost to you.";
export const SCORE_NOTE =
  "How we score: the research score is out of 10 and sums up published information only: the maker’s specifications and privacy policy, safety certifications, regulator and consumer-group reports, and verified owner reviews. We do not test toys ourselves.";
