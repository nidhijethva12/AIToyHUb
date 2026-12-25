import { defineArrayMember, defineField, defineType } from "sanity";

import { AGE_GROUPS, PILLARS, overallScore, type Scores } from "../../lib/constants";

const ageOptions = AGE_GROUPS.map((a) => ({ title: `${a.title} (${a.range})`, value: a.value }));

const slugField = (source = "title") =>
  defineField({
    name: "slug",
    title: "Slug",
    type: "slug",
    description: "The page address. Click Generate to create it from the title. Changing it on a live page breaks old links.",
    options: { source, maxLength: 90 },
    validation: (r) => r.required(),
  });

const publishedAt = defineField({
  name: "publishedAt",
  title: "Publish date",
  type: "datetime",
  group: "publishing",
  description: "Filled in with today’s date when you create it. Change it to the day the page goes live, or set a future date to schedule: the page stays hidden on the site until then.",
  initialValue: () => new Date().toISOString(),
});

const seoField = defineField({ name: "seo", title: "SEO", type: "seo", group: "seo" });

const sourcesFields = [
  defineField({
    name: "sources",
    title: "Sources",
    type: "array",
    group: "sources",
    description: "Where the facts in this article come from. Listed at the end of the page.",
    of: [defineArrayMember({ type: "source" })],
  }),
  defineField({
    name: "imageCredits",
    title: "Image credits",
    type: "array",
    group: "sources",
    description: "Listed at the end of the page, under Sources.",
    of: [defineArrayMember({ type: "imageCredit" })],
  }),
];
const sourcesGroup = { name: "sources", title: "Sources" };

const faqsField = defineField({
  name: "faqs",
  title: "Frequently asked questions",
  type: "array",
  group: "faq",
  description: "Shown at the end of the page and added as FAQ structured data for Google.",
  of: [defineArrayMember({ type: "faqItem" })],
});

export const post = defineType({
  name: "post",
  title: "Blog post",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
    { name: "publishing", title: "Publishing" },
    { name: "faq", title: "FAQ" },
    sourcesGroup,
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required().max(110) }),
    { ...slugField(), group: "content" },
    defineField({
      name: "author",
      type: "reference",
      to: [{ type: "author" }],
      group: "content",
      description: "Shown in the byline. The post also appears on this author’s page.",
      validation: (r) => r.required(),
    }),
    defineField({
      name: "categories",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "reference", to: [{ type: "category" }] })],
      validation: (r) => r.min(1).error("Choose at least one category."),
    }),
    defineField({
      name: "label",
      title: "Label",
      type: "string",
      group: "content",
      description: "Optional short tag shown on cards, such as “Safety Report”. Defaults to the first category.",
    }),
    defineField({ name: "ageGroup", title: "Age group", type: "string", group: "content", options: { list: ageOptions }, description: "Optional. Lists the post on that age group’s page." }),
    defineField({ name: "mainImage", title: "Main image", type: "mainImage", group: "content", validation: (r) => r.required() }),
    defineField({
      name: "excerpt",
      type: "text",
      rows: 3,
      group: "content",
      description: "One or two sentences shown on cards, and used in Google when the meta description is empty.",
      validation: (r) => r.required().max(220),
    }),
    defineField({
      name: "quickAnswer",
      title: "Quick answer",
      type: "text",
      rows: 3,
      group: "content",
      description: "Two or three sentences that answer the headline. Shown in a box at the top of the article.",
    }),
    defineField({
      name: "takeaways",
      title: "Key takeaways",
      type: "array",
      group: "content",
      of: [defineArrayMember({ type: "string" })],
      description: "Optional. Three short points shown in a box at the top of the article.",
    }),
    defineField({ name: "body", type: "blockContent", group: "content" }),
    defineField({ name: "featured", title: "Feature on the home page", type: "boolean", group: "publishing", initialValue: false }),
    publishedAt,
    seoField,
    faqsField,
    ...sourcesFields,
  ],
  orderings: [{ title: "Publish date, newest first", name: "publishedDesc", by: [{ field: "publishedAt", direction: "desc" }] }],
  preview: {
    select: { title: "title", author: "author.name", media: "mainImage", date: "publishedAt" },
    prepare: ({ title, author, media, date }) => {
      const when = date ? new Date(date) : null;
      const scheduled = when && when.getTime() > Date.now();
      return {
        title,
        media,
        subtitle: [author, when ? (scheduled ? `Scheduled for ${when.toLocaleString()}` : when.toLocaleDateString()) : "No date"].filter(Boolean).join(" · "),
      };
    },
  },
});

export const review = defineType({
  name: "review",
  title: "Toy review",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "scores", title: "Research score and details" },
    { name: "text", title: "Review text" },
    { name: "seo", title: "SEO" },
    { name: "publishing", title: "Publishing" },
    { name: "faq", title: "FAQ" },
    sourcesGroup,
  ],
  fields: [
    defineField({ name: "title", title: "Toy name", type: "string", group: "content", validation: (r) => r.required() }),
    { ...slugField(), group: "content" },
    defineField({ name: "brand", type: "string", group: "content" }),
    defineField({ name: "author", type: "reference", to: [{ type: "author" }], group: "content", validation: (r) => r.required() }),
    defineField({ name: "ageGroup", title: "Age group", type: "string", group: "content", options: { list: ageOptions, layout: "radio", direction: "horizontal" }, validation: (r) => r.required() }),
    defineField({ name: "ageRange", title: "Age range shown", type: "string", group: "content", description: "For example “Ages 4–8”.", validation: (r) => r.required() }),
    defineField({ name: "toyType", title: "Toy type", type: "string", group: "content", description: "For example “Coding robot”." }),
    defineField({ name: "price", title: "Price (USD)", type: "number", group: "content", validation: (r) => r.required().positive() }),
    defineField({ name: "buyUrl", title: "Retailer link", type: "url", group: "content", description: "Where the Check price button goes. Affiliate links are labelled on the page automatically." }),
    defineField({ name: "mainImage", title: "Main image", type: "mainImage", group: "content", validation: (r) => r.required() }),
    defineField({ name: "gallery", type: "array", group: "content", of: [defineArrayMember({ type: "mainImage" })], options: { layout: "grid" } }),
    defineField({ name: "verdict", type: "text", rows: 3, group: "content", title: "Verdict (quick answer)", description: "One or two sentences. Shown in the Quick answer box and on cards. Research-based: never say we tested or used the toy.", validation: (r) => r.required().max(240) }),
    defineField({ name: "bestFor", title: "Best for", type: "text", rows: 2, group: "content" }),
    defineField({ name: "skipIf", title: "Skip it if", type: "text", rows: 2, group: "content" }),
    defineField({
      name: "scores",
      title: "Research score",
      type: "object",
      group: "scores",
      description: "Each out of 10, based on published information (specs, privacy policy, certifications, owner reviews). Shown only inside the review.",
      fields: PILLARS.map((p) =>
        defineField({ name: p.key, title: p.label, type: "number", validation: (r) => r.required().min(0).max(10).precision(1) }),
      ),
      validation: (r) => r.required(),
    }),
    defineField({ name: "pros", title: "What owners like", type: "array", group: "scores", of: [defineArrayMember({ type: "string" })] }),
    defineField({ name: "cons", title: "What owners complain about", type: "array", group: "scores", of: [defineArrayMember({ type: "string" })] }),
    defineField({ name: "specs", title: "Specifications", type: "array", group: "scores", of: [defineArrayMember({ type: "spec" })] }),
    defineField({ name: "usingAtHome", title: "What it does", type: "text", rows: 6, group: "text", description: "What the toy does and how it is meant to be used. Do not describe our own use: we do not test toys." }),
    defineField({ name: "safetyPrivacy", title: "Safety and privacy", type: "text", rows: 6, group: "text" }),
    defineField({ name: "learningValue", title: "Learning value", type: "text", rows: 6, group: "text" }),
    defineField({ name: "body", title: "Extra sections (optional)", type: "blockContent", group: "text" }),
    defineField({ name: "featured", title: "Feature on the home page", type: "boolean", group: "publishing", initialValue: false }),
    publishedAt,
    seoField,
    faqsField,
    ...sourcesFields,
  ],
  preview: {
    select: { title: "title", type: "toyType", price: "price", media: "mainImage", scores: "scores" },
    prepare: ({ title, type, price, media, scores }) => ({
      title,
      media,
      subtitle: [`${overallScore(scores as Scores).toFixed(1)} / 10`, type, price ? `$${price}` : ""].filter(Boolean).join(" · "),
    }),
  },
});

export const author = defineType({
  name: "author",
  title: "Author",
  type: "document",
  fields: [
    defineField({ name: "name", type: "string", validation: (r) => r.required() }),
    slugField("name"),
    defineField({ name: "role", type: "string", description: "Shown under the name, for example “Senior Reviewer”." }),
    defineField({ name: "image", title: "Photo", type: "image", options: { hotspot: true } }),
    defineField({ name: "bio", type: "text", rows: 4, description: "Two or three sentences on why readers can trust this person.", validation: (r) => r.max(400) }),
    defineField({
      name: "links",
      title: "Profile links",
      type: "object",
      fields: [
        defineField({ name: "x", title: "X (Twitter)", type: "url" }),
        defineField({ name: "linkedin", title: "LinkedIn", type: "url" }),
        defineField({ name: "website", title: "Website", type: "url" }),
      ],
    }),
  ],
  preview: { select: { title: "name", subtitle: "role", media: "image" } },
});

export const category = defineType({
  name: "category",
  title: "Category",
  type: "document",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    slugField(),
    defineField({ name: "description", type: "text", rows: 3, description: "Shown at the top of the category page and used as its meta description." }),
  ],
});

export const bestList = defineType({
  name: "bestList",
  title: "Best-picks list",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
    { name: "publishing", title: "Publishing" },
    sourcesGroup,
  ],
  fields: [
    defineField({ name: "title", type: "string", group: "content", validation: (r) => r.required() }),
    { ...slugField(), group: "content" },
    defineField({ name: "description", title: "Introduction", type: "text", rows: 3, group: "content", validation: (r) => r.required() }),
    defineField({ name: "mainImage", title: "Main image", type: "mainImage", group: "content" }),
    defineField({
      name: "picks",
      title: "Ranked picks",
      type: "array",
      group: "content",
      description: "Drag to reorder. Number 1 is shown as “Best overall”.",
      of: [defineArrayMember({ type: "reference", to: [{ type: "review" }] })],
      validation: (r) => r.required().min(1).unique(),
    }),
    publishedAt,
    seoField,
    ...sourcesFields,
  ],
  preview: { select: { title: "title", count: "picks.length", media: "mainImage" }, prepare: ({ title, media }) => ({ title, media }) },
});

export const comparison = defineType({
  name: "comparison",
  title: "Comparison",
  type: "document",
  groups: [
    { name: "content", title: "Content", default: true },
    { name: "seo", title: "SEO" },
    { name: "publishing", title: "Publishing" },
    sourcesGroup,
  ],
  fields: [
    defineField({ name: "reviewA", title: "First toy", type: "reference", to: [{ type: "review" }], group: "content", validation: (r) => r.required() }),
    defineField({
      name: "reviewB",
      title: "Second toy",
      type: "reference",
      to: [{ type: "review" }],
      group: "content",
      validation: (r) =>
        r.required().custom((b, ctx) => {
          const a = (ctx.document as { reviewA?: { _ref?: string } })?.reviewA?._ref;
          return a && (b as { _ref?: string } | undefined)?._ref === a ? "Choose two different toys." : true;
        }),
    }),
    defineField({
      name: "slug",
      title: "Slug",
      type: "slug",
      group: "content",
      description: "The page address. Click Generate to create it from the two toy names, for example “leapgenius-pro-vs-miko-3”.",
      options: {
        maxLength: 90,
        // Builds “first toy vs second toy” from the two chosen reviews; Sanity turns it into a slug.
        source: async (doc, { getClient }) => {
          const d = doc as { reviewA?: { _ref?: string }; reviewB?: { _ref?: string } };
          const ids = [d.reviewA?._ref, d.reviewB?._ref].filter((id): id is string => Boolean(id));
          if (ids.length < 2) return "";
          const titles = await getClient({ apiVersion: "2026-12-01" }).fetch<{ _id: string; title: string }[]>(
            `*[_id in $ids || _id in $drafts]{"_id": string::split(_id, "drafts.")[-1], title}`,
            { ids, drafts: ids.map((id) => `drafts.${id}`) },
          );
          const name = (id: string) => (titles.find((x) => x._id === id)?.title || "").replace(/\s+review$/i, "");
          return `${name(ids[0])} vs ${name(ids[1])}`;
        },
      },
      validation: (r) => r.required(),
    }),
    defineField({ name: "verdict", title: "Quick answer", type: "text", rows: 3, group: "content", description: "Two or three sentences on how the two toys differ. Shown at the top.", validation: (r) => r.required() }),
    defineField({ name: "chooseA", title: "Choose the first toy if…", type: "text", rows: 3, group: "content", description: "Who the first toy suits. Leave empty to use its review’s “Best for”." }),
    defineField({ name: "chooseB", title: "Choose the second toy if…", type: "text", rows: 3, group: "content", description: "Who the second toy suits. Leave empty to use its review’s “Best for”." }),
    publishedAt,
    seoField,
    ...sourcesFields,
  ],
  preview: {
    select: { a: "reviewA.title", b: "reviewB.title", media: "reviewA.mainImage" },
    prepare: ({ a, b, media }) => ({ title: `${a || "?"} vs ${b || "?"}`, media }),
  },
});

export const siteSettings = defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    defineField({ name: "siteName", type: "string", initialValue: "AIToyHub", validation: (r) => r.required() }),
    defineField({ name: "tagline", type: "string" }),
    defineField({ name: "description", title: "Default meta description", type: "text", rows: 3, description: "Used on the home page and any page without its own description." }),
    defineField({ name: "disclosure", title: "Affiliate disclosure", type: "text", rows: 3, description: "Shown on reviews and best-picks lists." }),
    defineField({ name: "defaultOgImage", title: "Default social share image", type: "image", description: "1200 × 630. Used when a page has no image of its own." }),
    defineField({
      name: "social",
      title: "Social links",
      type: "object",
      fields: [
        defineField({ name: "x", title: "X (Twitter)", type: "url" }),
        defineField({ name: "instagram", type: "url" }),
        defineField({ name: "youtube", type: "url" }),
        defineField({ name: "facebook", type: "url" }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
