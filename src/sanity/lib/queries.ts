import { defineQuery } from "next-sanity";

// GROQ queries for the website. `$now` is passed by sanityFetch: anything with
// a publish date in the future is treated as scheduled and left out.

const LIVE = `defined(slug.current) && (!defined(publishedAt) || publishedAt <= $now) && seo.noIndex != true`;
const LIVE_ANY = `defined(slug.current) && (!defined(publishedAt) || publishedAt <= $now)`;

const IMG = `{..., asset->{_id, url, metadata{lqip, dimensions{width, height}}}}`;
const AUTHOR_REF = `author->{name, "slug": slug.current, role, image${IMG}}`;
const READ_TIME = `"readTime": round(length(pt::text(body)) / 1100) + 1`;

const POST_FIELDS = `_id, _type, title, "slug": slug.current, excerpt, label, ageGroup, publishedAt, _updatedAt, featured,
  "category": categories[0]->{title, "slug": slug.current}, mainImage${IMG}, ${READ_TIME}`;
export const POST_CARD = `${POST_FIELDS}, ${AUTHOR_REF}`;

const REVIEW_FIELDS = `_id, _type, title, "slug": slug.current, brand, ageGroup, ageRange, toyType, price, verdict, bestFor,
  scores, publishedAt, _updatedAt, featured, mainImage${IMG}`;
export const REVIEW_CARD = `${REVIEW_FIELDS}, ${AUTHOR_REF}`;

const VS_BASE = `_id, "slug": slug.current, verdict, publishedAt`;
const VS_CARD = `${VS_BASE}, "a": reviewA->{${REVIEW_CARD}}, "b": reviewB->{${REVIEW_CARD}}`;
const BEST_BASE = `_id, title, "slug": slug.current, description, publishedAt, mainImage${IMG}`;
const BEST_CARD = `${BEST_BASE}, "picks": picks[]->{${REVIEW_CARD}}`;

export const SETTINGS_QUERY = defineQuery(`*[_id == "siteSettings"][0]{
  siteName, tagline, description, announcement, announcementLink, disclosure, social, defaultOgImage${IMG}
}`);

// Small index for the header search and the trending ticker.
export const LAYOUT_QUERY = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{siteName, tagline, description, announcement, announcementLink, disclosure, social},
  "search": {
    "posts": *[_type == "post" && ${LIVE}] | order(publishedAt desc)[0...200]{title, "slug": slug.current, label, "category": categories[0]->title, mainImage${IMG}},
    "reviews": *[_type == "review" && ${LIVE}] | order(publishedAt desc){title, "slug": slug.current, toyType, ageRange, price, scores, mainImage${IMG}}
  }
}`);

export const HOME_QUERY = defineQuery(`{
  "posts": *[_type == "post" && ${LIVE}] | order(featured desc, publishedAt desc)[0...40]{${POST_CARD}},
  "latest": *[_type == "post" && ${LIVE}] | order(publishedAt desc)[0...40]{${POST_CARD}},
  "reviews": *[_type == "review" && ${LIVE}] | order(publishedAt desc)[0...12]{${REVIEW_CARD}},
  "bests": *[_type == "bestList" && ${LIVE}] | order(publishedAt desc)[0...6]{${BEST_CARD}},
  "versus": *[_type == "comparison" && ${LIVE}] | order(publishedAt desc)[0...3]{${VS_CARD}},
  "categories": *[_type == "category" && defined(slug.current)] | order(title asc){title, "slug": slug.current},
  "ageCounts": {
    "toddlers": count(*[_type == "review" && ageGroup == "toddlers" && ${LIVE}]),
    "kids": count(*[_type == "review" && ageGroup == "kids" && ${LIVE}]),
    "tweens": count(*[_type == "review" && ageGroup == "tweens" && ${LIVE}]),
    "teens": count(*[_type == "review" && ageGroup == "teens" && ${LIVE}])
  }
}`);

export const POSTS_PAGE_QUERY = defineQuery(`{
  "items": *[_type == "post" && ${LIVE}] | order(publishedAt desc)[$from...$to]{${POST_CARD}},
  "total": count(*[_type == "post" && ${LIVE}])
}`);

export const POST_QUERY = defineQuery(`*[_type == "post" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${POST_FIELDS}, takeaways, faqs, seo{..., ogImage${IMG}},
  "categories": categories[]->{title, "slug": slug.current},
  author->{name, "slug": slug.current, role, bio, links, image${IMG}},
  body[]{..., _type == "mainImage" => ${IMG}, _type == "productBox" => {..., review->{${REVIEW_CARD}, buyUrl}}},
  "related": *[_type == "post" && _id != ^._id && ${LIVE} && references(^.categories[]._ref)] | order(publishedAt desc)[0...3]{${POST_CARD}}
}`);

export const REVIEW_QUERY = defineQuery(`*[_type == "review" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${REVIEW_FIELDS}, buyUrl, skipIf, weeksTested, pros, cons, specs, usingAtHome, safetyPrivacy, learningValue, faqs,
  seo{..., ogImage${IMG}}, gallery[]${IMG},
  author->{name, "slug": slug.current, role, bio, links, image${IMG}},
  body[]{..., _type == "mainImage" => ${IMG}},
  "similar": *[_type == "review" && _id != ^._id && ageGroup == ^.ageGroup && ${LIVE}] | order(publishedAt desc)[0...3]{${REVIEW_CARD}},
  "others": *[_type == "review" && _id != ^._id && ageGroup != ^.ageGroup && ${LIVE}] | order(publishedAt desc)[0...3]{${REVIEW_CARD}},
  "versus": *[_type == "comparison" && ${LIVE} && ^._id in [reviewA._ref, reviewB._ref]][0]{"slug": slug.current, "a": reviewA->title, "b": reviewB->title}
}`);

export const REVIEWS_QUERY = defineQuery(`*[_type == "review" && ${LIVE}] | order(publishedAt desc){${REVIEW_CARD}}`);

export const CATEGORY_QUERY = defineQuery(`*[_type == "category" && slug.current == $slug][0]{
  title, "slug": slug.current, description,
  "posts": *[_type == "post" && ^._id in categories[]._ref && ${LIVE}] | order(publishedAt desc){${POST_CARD}}
}`);

export const AUTHOR_QUERY = defineQuery(`*[_type == "author" && slug.current == $slug][0]{
  name, "slug": slug.current, role, bio, links, image${IMG},
  "posts": *[_type == "post" && author._ref == ^._id && ${LIVE}] | order(publishedAt desc){${POST_CARD}},
  "reviews": *[_type == "review" && author._ref == ^._id && ${LIVE}] | order(publishedAt desc){${REVIEW_CARD}}
}`);

export const AUTHORS_QUERY = defineQuery(`*[_type == "author" && defined(slug.current)] | order(name asc){name, "slug": slug.current, role, bio, image${IMG}}`);

export const BESTS_QUERY = defineQuery(`*[_type == "bestList" && ${LIVE}] | order(publishedAt desc){${BEST_CARD}}`);

export const BEST_QUERY = defineQuery(`*[_type == "bestList" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${BEST_BASE}, _updatedAt, seo{..., ogImage${IMG}}, "picks": picks[]->{${REVIEW_CARD}, buyUrl}
}`);

export const COMPARISONS_QUERY = defineQuery(`*[_type == "comparison" && ${LIVE}] | order(publishedAt desc){${VS_CARD}}`);

export const COMPARISON_QUERY = defineQuery(`*[_type == "comparison" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${VS_BASE}, _updatedAt, seo{..., ogImage${IMG}},
  "a": reviewA->{${REVIEW_CARD}, specs, buyUrl}, "b": reviewB->{${REVIEW_CARD}, specs, buyUrl}
}`);

export const AGE_QUERY = defineQuery(`{
  "reviews": *[_type == "review" && ageGroup == $age && ${LIVE}] | order(publishedAt desc){${REVIEW_CARD}},
  "posts": *[_type == "post" && ageGroup == $age && ${LIVE}] | order(publishedAt desc)[0...6]{${POST_CARD}}
}`);

// Slugs for generateStaticParams. Kept small: other pages render on first visit.
export const SLUGS_QUERY = defineQuery(`*[_type == $type && ${LIVE_ANY}] | order(publishedAt desc)[0...50]{"slug": slug.current}`);

export const SITEMAP_QUERY = defineQuery(`{
  "posts": *[_type == "post" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "reviews": *[_type == "review" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "bests": *[_type == "bestList" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "versus": *[_type == "comparison" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "categories": *[_type == "category" && defined(slug.current)]{"slug": slug.current, _updatedAt},
  "authors": *[_type == "author" && defined(slug.current)]{"slug": slug.current, _updatedAt}
}`);

export const RSS_QUERY = defineQuery(`*[_type in ["post", "review"] && ${LIVE}] | order(publishedAt desc)[0...30]{
  _type, title, "slug": slug.current, "summary": coalesce(excerpt, verdict), publishedAt, _updatedAt, "author": author->name
}`);
