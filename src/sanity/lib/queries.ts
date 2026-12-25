import { defineQuery } from "next-sanity";

// GROQ queries for the website. Dates fall back to when the document was
// created if its Publish date was left empty, so lists and pages always have one.
// `$now` is passed by sanityFetch: anything with
// a publish date in the future is treated as scheduled and left out.

const LIVE = `defined(slug.current) && (!defined(publishedAt) || publishedAt <= $now) && seo.noIndex != true`;
const LIVE_ANY = `defined(slug.current) && (!defined(publishedAt) || publishedAt <= $now)`;

const IMG = `{..., asset->{_id, url, metadata{lqip, dimensions{width, height}}}}`;
const AUTHOR_REF = `author->{name, "slug": slug.current, role, image${IMG}}`;
const READ_TIME = `"readTime": round(length(pt::text(body)) / 1100) + 1`;

const POST_FIELDS = `_id, _type, title, "slug": slug.current, excerpt, label, ageGroup, "publishedAt": coalesce(publishedAt, _createdAt), _updatedAt, featured,
  "category": categories[0]->{title, "slug": slug.current}, mainImage${IMG}, ${READ_TIME}`;
export const POST_CARD = `${POST_FIELDS}, ${AUTHOR_REF}`;

const REVIEW_FIELDS = `_id, _type, title, "slug": slug.current, brand, ageGroup, ageRange, toyType, price, verdict, bestFor,
  "publishedAt": coalesce(publishedAt, _createdAt), _updatedAt, featured, mainImage${IMG}`;
export const REVIEW_CARD = `${REVIEW_FIELDS}, ${AUTHOR_REF}`;

const VS_BASE = `_id, "slug": slug.current, verdict, "publishedAt": coalesce(publishedAt, _createdAt)`;
const VS_CARD = `${VS_BASE}, "a": reviewA->{${REVIEW_CARD}}, "b": reviewB->{${REVIEW_CARD}}`;
const SOURCES = `sources[]{_key, title, url, publisher}, imageCredits[]{_key, label, creditText, url}`;
const BEST_BASE = `_id, title, "slug": slug.current, description, "publishedAt": coalesce(publishedAt, _createdAt), mainImage${IMG}`;
const BEST_CARD = `${BEST_BASE}, "picks": picks[]->{${REVIEW_CARD}}`;

export const SETTINGS_QUERY = defineQuery(`*[_id == "siteSettings"][0]{
  siteName, tagline, description, disclosure, social, defaultOgImage${IMG}
}`);

// Small index for the header search.
export const LAYOUT_QUERY = defineQuery(`{
  "settings": *[_id == "siteSettings"][0]{siteName, tagline, description, disclosure, social},
  "search": {
    "posts": *[_type == "post" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...200]{title, "slug": slug.current, label, "category": categories[0]->title, mainImage${IMG}},
    "reviews": *[_type == "review" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){title, "slug": slug.current, toyType, ageRange, price, mainImage${IMG}}
  }
}`);

export const HOME_QUERY = defineQuery(`{
  "posts": *[_type == "post" && ${LIVE}] | order(featured desc, coalesce(publishedAt, _createdAt) desc)[0...40]{${POST_CARD}},
  "latest": *[_type == "post" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...40]{${POST_CARD}},
  "reviews": *[_type == "review" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...4]{${REVIEW_CARD}},
  "bests": *[_type == "bestList" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...6]{title, "slug": slug.current},
  "versus": *[_type == "comparison" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...6]{"slug": slug.current, "a": reviewA->title, "b": reviewB->title}
}`);

export const POSTS_PAGE_QUERY = defineQuery(`{
  "items": *[_type == "post" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[$from...$to]{${POST_CARD}},
  "total": count(*[_type == "post" && ${LIVE}])
}`);

export const POST_QUERY = defineQuery(`*[_type == "post" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${POST_FIELDS}, quickAnswer, takeaways, faqs, ${SOURCES}, seo{..., ogImage${IMG}},
  "categories": categories[]->{title, "slug": slug.current},
  author->{name, "slug": slug.current, role, bio, links, image${IMG}},
  body[]{..., _type in ["mainImage", "bodyImage"] => ${IMG}, _type == "productBox" => {..., review->{${REVIEW_CARD}, buyUrl}}},
  "related": *[_type == "post" && _id != ^._id && ${LIVE} && references(^.categories[]._ref)] | order(coalesce(publishedAt, _createdAt) desc)[0...3]{${POST_CARD}}
}`);

export const REVIEW_QUERY = defineQuery(`*[_type == "review" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${REVIEW_FIELDS}, scores, buyUrl, skipIf, pros, cons, specs, usingAtHome, safetyPrivacy, learningValue, faqs, ${SOURCES},
  seo{..., ogImage${IMG}}, gallery[]${IMG},
  author->{name, "slug": slug.current, role, bio, links, image${IMG}},
  body[]{..., _type in ["mainImage", "bodyImage"] => ${IMG}},
  "similar": *[_type == "review" && _id != ^._id && ageGroup == ^.ageGroup && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...3]{${REVIEW_CARD}},
  "others": *[_type == "review" && _id != ^._id && ageGroup != ^.ageGroup && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...3]{${REVIEW_CARD}},
  "versus": *[_type == "comparison" && ${LIVE} && ^._id in [reviewA._ref, reviewB._ref]][0]{"slug": slug.current, "a": reviewA->title, "b": reviewB->title}
}`);

export const REVIEWS_QUERY = defineQuery(`*[_type == "review" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){${REVIEW_CARD}}`);

export const CATEGORY_QUERY = defineQuery(`*[_type == "category" && slug.current == $slug][0]{
  title, "slug": slug.current, description,
  "posts": *[_type == "post" && ^._id in categories[]._ref && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){${POST_CARD}}
}`);

export const AUTHOR_QUERY = defineQuery(`*[_type == "author" && slug.current == $slug][0]{
  name, "slug": slug.current, role, bio, links, image${IMG},
  "posts": *[_type == "post" && author._ref == ^._id && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){${POST_CARD}},
  "reviews": *[_type == "review" && author._ref == ^._id && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){${REVIEW_CARD}}
}`);

export const AUTHORS_QUERY = defineQuery(`*[_type == "author" && defined(slug.current)] | order(name asc){name, "slug": slug.current, role, bio, image${IMG}}`);

export const BESTS_QUERY = defineQuery(`*[_type == "bestList" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){${BEST_CARD}}`);

export const BEST_QUERY = defineQuery(`*[_type == "bestList" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${BEST_BASE}, _updatedAt, seo{..., ogImage${IMG}}, ${SOURCES}, "picks": picks[]->{${REVIEW_CARD}, scores, buyUrl}
}`);

export const COMPARISONS_QUERY = defineQuery(`*[_type == "comparison" && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){${VS_CARD}}`);

export const COMPARISON_QUERY = defineQuery(`*[_type == "comparison" && slug.current == $slug && ${LIVE_ANY}][0]{
  ${VS_BASE}, _updatedAt, chooseA, chooseB, seo{..., ogImage${IMG}}, ${SOURCES},
  "a": reviewA->{${REVIEW_CARD}, scores, specs, buyUrl}, "b": reviewB->{${REVIEW_CARD}, scores, specs, buyUrl}
}`);

export const AGE_QUERY = defineQuery(`{
  "reviews": *[_type == "review" && ageGroup == $age && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc){${REVIEW_CARD}},
  "posts": *[_type == "post" && ageGroup == $age && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...6]{${POST_CARD}}
}`);

// Slugs for generateStaticParams. Kept small: other pages render on first visit.
export const SLUGS_QUERY = defineQuery(`*[_type == $type && ${LIVE_ANY}] | order(coalesce(publishedAt, _createdAt) desc)[0...50]{"slug": slug.current}`);

export const SITEMAP_QUERY = defineQuery(`{
  "posts": *[_type == "post" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "reviews": *[_type == "review" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "bests": *[_type == "bestList" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "versus": *[_type == "comparison" && ${LIVE}]{"slug": slug.current, _updatedAt},
  "categories": *[_type == "category" && defined(slug.current)]{"slug": slug.current, _updatedAt},
  "authors": *[_type == "author" && defined(slug.current)]{"slug": slug.current, _updatedAt},
  "latest": *[_type in ["post", "review", "bestList", "comparison"] && ${LIVE}] | order(_updatedAt desc)[0]._updatedAt
}`);

export const RSS_QUERY = defineQuery(`*[_type in ["post", "review"] && ${LIVE}] | order(coalesce(publishedAt, _createdAt) desc)[0...30]{
  _type, title, "slug": slug.current, "summary": coalesce(excerpt, verdict), "publishedAt": coalesce(publishedAt, _createdAt), _updatedAt, "author": author->name
}`);
