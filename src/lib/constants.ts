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

// The five scoring pillars. Weights add up to 100 and decide the overall score.
export const PILLARS = [
  { key: "safety", name: "Safety & Build Quality", short: "Safety", weight: 30, how: "Drop tests, a small-parts check and battery safety." },
  { key: "privacy", name: "Privacy & Data Protection", short: "Privacy", weight: 20, how: "Data collection audit, COPPA check, microphone and camera review." },
  { key: "education", name: "Educational Value", short: "Learning", weight: 20, how: "Learning outcomes, curriculum fit and skill development." },
  { key: "ageFit", name: "Age Appropriateness", short: "Age fit", weight: 15, how: "Content filtering, complexity and attention span." },
  { key: "value", name: "Value for Money", short: "Value", weight: 15, how: "Price against features, durability and subscription costs." },
] as const;

export type PillarKey = (typeof PILLARS)[number]["key"];
export type Scores = Partial<Record<PillarKey, number>>;

// Weighted average of the pillar scores, rounded to one decimal place.
export function overallScore(scores: Scores | null | undefined): number {
  if (!scores) return 0;
  const total = PILLARS.reduce((sum, p) => sum + (scores[p.key] ?? 0) * p.weight, 0);
  return Math.round(total / 10) / 10;
}

export function scoreLabel(score: number): string {
  if (score >= 9) return "Outstanding";
  if (score >= 8.5) return "Excellent";
  if (score >= 8) return "Very good";
  if (score >= 7) return "Good";
  return "Fair";
}
