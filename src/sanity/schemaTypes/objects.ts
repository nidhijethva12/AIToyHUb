import { defineArrayMember, defineField, defineType } from "sanity";

// Reusable field groups used inside posts and reviews.

export const seo = defineType({
  name: "seo",
  title: "SEO",
  type: "object",
  options: { collapsible: false },
  fields: [
    defineField({
      name: "title",
      title: "SEO title",
      type: "string",
      description: "The blue headline in Google. Leave empty to use the page title. Aim for 60 characters or fewer.",
      validation: (r) => r.max(70).warning("Google usually cuts titles after about 60 characters."),
    }),
    defineField({
      name: "description",
      title: "Meta description",
      type: "text",
      rows: 3,
      description: "The grey text under the headline in Google. Leave empty to use the excerpt. Aim for 120 to 160 characters.",
      validation: (r) => r.max(170).warning("Aim for 120 to 160 characters."),
    }),
    defineField({
      name: "canonical",
      title: "Canonical URL",
      type: "url",
      description: "Leave empty to use this page’s own address. Only set it if this content first appeared somewhere else.",
    }),
    defineField({
      name: "noIndex",
      title: "Hide from search engines",
      type: "boolean",
      initialValue: false,
      description: "Adds a noindex tag and leaves the page out of the sitemap.",
    }),
    defineField({
      name: "ogImage",
      title: "Social share image",
      type: "image",
      description: "Shown when the page is shared on social media. Leave empty to use the main image. Best size: 1200 × 630.",
    }),
  ],
});

export const faqItem = defineType({
  name: "faqItem",
  title: "Question",
  type: "object",
  fields: [
    defineField({ name: "question", type: "string", validation: (r) => r.required() }),
    defineField({ name: "answer", type: "text", rows: 4, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "question", subtitle: "answer" } },
});

// A main image with required alt text and a focus point (hotspot).
export const mainImage = defineType({
  name: "mainImage",
  title: "Image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Alt text",
      type: "string",
      description: "Describe what the image shows. Used by screen readers and Google Images.",
      validation: (r) =>
        r.custom((alt, ctx) => {
          const parent = ctx.parent as { asset?: unknown } | undefined;
          return parent?.asset && !alt ? "Alt text is required." : true;
        }),
    }),
    defineField({ name: "caption", title: "Caption", type: "string" }),
    defineField({ name: "credit", title: "Credit", type: "string", description: "Who made the photo, for example “Maker press image” or the photographer’s name." }),
    defineField({ name: "creditUrl", title: "Credit link", type: "url" }),
  ],
});

// An image inside the body text, with a placement and no forced crop.
export const bodyImage = defineType({
  name: "bodyImage",
  title: "Image",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({ name: "alt", title: "Alt text", type: "string", description: "Describe what the image shows.", validation: (r) => r.required() }),
    defineField({ name: "caption", title: "Caption", type: "string", validation: (r) => r.required().warning("Add a caption.") }),
    defineField({ name: "credit", title: "Credit", type: "string", validation: (r) => r.required().warning("Add who made the image.") }),
    defineField({ name: "creditUrl", title: "Credit link", type: "url" }),
    defineField({
      name: "placement",
      title: "Placement",
      type: "string",
      initialValue: "full",
      options: {
        list: [
          { title: "Full: column width", value: "full" },
          { title: "Side: floats right next to the text (full width on phones)", value: "side" },
          { title: "Wide: wider than the text column", value: "wide" },
        ],
        layout: "radio",
      },
    }),
  ],
  preview: { select: { title: "caption", subtitle: "placement", media: "asset" } },
});

export const source = defineType({
  name: "source",
  title: "Source",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", validation: (r) => r.required() }),
    defineField({ name: "url", title: "Link", type: "url" }),
    defineField({ name: "publisher", type: "string", description: "For example FTC, the maker, or Consumer Reports." }),
  ],
  preview: { select: { title: "title", subtitle: "publisher" } },
});

export const imageCredit = defineType({
  name: "imageCredit",
  title: "Image credit",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", description: "Which image, for example “Main image”.", validation: (r) => r.required() }),
    defineField({ name: "creditText", title: "Credit", type: "string", validation: (r) => r.required() }),
    defineField({ name: "url", title: "Link", type: "url" }),
  ],
  preview: { select: { title: "label", subtitle: "creditText" } },
});

export const spec = defineType({
  name: "spec",
  title: "Specification",
  type: "object",
  fields: [
    defineField({ name: "label", type: "string", validation: (r) => r.required() }),
    defineField({ name: "value", type: "string", validation: (r) => r.required() }),
  ],
  preview: { select: { title: "label", subtitle: "value" } },
});

// Custom blocks a writer can drop into the body text.
export const tipBlock = defineType({
  name: "tip",
  title: "Parent tip",
  type: "object",
  fields: [
    defineField({ name: "title", type: "string", initialValue: "Parent tip" }),
    defineField({ name: "text", type: "text", rows: 3, validation: (r) => r.required() }),
  ],
  preview: { select: { title: "title", subtitle: "text" }, prepare: (v) => ({ title: v.title || "Parent tip", subtitle: v.subtitle }) },
});

export const productBox = defineType({
  name: "productBox",
  title: "Product box",
  type: "object",
  fields: [
    defineField({ name: "review", title: "Toy review", type: "reference", to: [{ type: "review" }], validation: (r) => r.required() }),
    defineField({ name: "note", title: "Short note (optional)", type: "string" }),
  ],
  preview: { select: { title: "review.title", subtitle: "note" }, prepare: (v) => ({ title: `Product box: ${v.title || "choose a review"}`, subtitle: v.subtitle }) },
});

export const youtube = defineType({
  name: "youtube",
  title: "YouTube video",
  type: "object",
  fields: [
    defineField({ name: "url", title: "YouTube link", type: "url", validation: (r) => r.required().uri({ scheme: ["https"] }) }),
    defineField({ name: "title", title: "Video title", type: "string", description: "Read by screen readers." }),
  ],
  preview: { select: { title: "title", subtitle: "url" }, prepare: (v) => ({ title: v.title || "YouTube video", subtitle: v.subtitle }) },
});

export const blockContent = defineType({
  name: "blockContent",
  title: "Body",
  type: "array",
  of: [
    defineArrayMember({
      type: "block",
      styles: [
        { title: "Normal", value: "normal" },
        { title: "Heading", value: "h2" },
        { title: "Subheading", value: "h3" },
        { title: "Quote", value: "blockquote" },
      ],
      lists: [
        { title: "Bullets", value: "bullet" },
        { title: "Numbered", value: "number" },
      ],
      marks: {
        decorators: [
          { title: "Bold", value: "strong" },
          { title: "Italic", value: "em" },
        ],
        annotations: [
          defineArrayMember({
            name: "link",
            type: "object",
            title: "Link",
            fields: [
              defineField({ name: "href", type: "url", title: "URL", validation: (r) => r.uri({ allowRelative: true, scheme: ["http", "https", "mailto"] }) }),
              defineField({ name: "sponsored", type: "boolean", title: "Affiliate or sponsored link", initialValue: false }),
            ],
          }),
        ],
      },
    }),
    defineArrayMember({ type: "bodyImage" }),
    defineArrayMember({ type: "tip" }),
    defineArrayMember({ type: "productBox" }),
    defineArrayMember({ type: "youtube" }),
  ],
});
