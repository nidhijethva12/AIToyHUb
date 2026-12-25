import { defineDocuments, defineLocations, type PresentationPluginOptions } from "sanity/presentation";

// Tells the admin panel's Preview tab which site page shows each document,
// so an editor can open a draft and see it exactly as it will look.
const page = (type: string, label: string, base: string) =>
  defineLocations({
    select: { title: type === "author" ? "name" : "title", slug: "slug.current" },
    resolve: (doc) => ({
      locations: doc?.slug ? [{ title: doc.title || "Untitled", href: `${base}/${doc.slug}` }, { title: label, href: base || "/" }] : [],
    }),
  });

export const resolve: PresentationPluginOptions["resolve"] = {
  mainDocuments: defineDocuments([
    { route: "/blog/:slug", filter: `_type == "post" && slug.current == $slug` },
    { route: "/reviews/:slug", filter: `_type == "review" && slug.current == $slug` },
    { route: "/best/:slug", filter: `_type == "bestList" && slug.current == $slug` },
    { route: "/compare/:slug", filter: `_type == "comparison" && slug.current == $slug` },
    { route: "/author/:slug", filter: `_type == "author" && slug.current == $slug` },
    { route: "/category/:slug", filter: `_type == "category" && slug.current == $slug` },
  ]),
  locations: {
    post: page("post", "All articles", "/blog"),
    review: page("review", "All reviews", "/reviews"),
    bestList: page("bestList", "Best picks", "/best"),
    author: page("author", "Home", "/author"),
    category: page("category", "Home", "/category"),
    comparison: defineLocations({
      select: { a: "reviewA.title", b: "reviewB.title", slug: "slug.current" },
      resolve: (doc) => ({
        locations: doc?.slug ? [{ title: `${doc.a || "?"} vs ${doc.b || "?"}`, href: `/compare/${doc.slug}` }, { title: "All comparisons", href: "/compare" }] : [],
      }),
    }),
    siteSettings: defineLocations({ message: "Used on every page (header and footer).", tone: "positive", locations: [{ title: "Home", href: "/" }] }),
  },
};
