import type { StructureResolver } from "sanity/structure";

// The sidebar of the admin panel. Lists here are just saved filters over the
// same documents, so a post shows up in "All posts" and in "Scheduled" etc.
export const structure: StructureResolver = (S) =>
  S.list()
    .title("Content")
    .items([
      S.listItem()
        .title("Blog posts")
        .schemaType("post")
        .child(
          S.list()
            .title("Blog posts")
            .items([
              S.listItem().title("All posts").child(S.documentTypeList("post").title("All posts").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
              S.listItem()
                .title("Drafts (never published)")
                .child(S.documentList().title("Drafts").schemaType("post").filter('_type == "post" && _id in path("drafts.**") && !defined(*[_id == string::split(^._id, "drafts.")[1]][0])')),
              S.listItem()
                .title("Scheduled")
                .child(
                  S.documentList()
                    .title("Scheduled (goes live on its publish date)")
                    .schemaType("post")
                    .filter('_type == "post" && !(_id in path("drafts.**")) && publishedAt > now()')
                    .defaultOrdering([{ field: "publishedAt", direction: "asc" }]),
                ),
              S.listItem()
                .title("Live on the site")
                .child(
                  S.documentList()
                    .title("Live on the site")
                    .schemaType("post")
                    .filter('_type == "post" && !(_id in path("drafts.**")) && (!defined(publishedAt) || publishedAt <= now())')
                    .defaultOrdering([{ field: "publishedAt", direction: "desc" }]),
                ),
              S.divider(),
              S.listItem()
                .title("By category")
                .child(
                  S.documentTypeList("category")
                    .title("Posts by category")
                    .child((id) => S.documentList().title("Posts").schemaType("post").filter('_type == "post" && $id in categories[]._ref').params({ id })),
                ),
            ]),
        ),
      S.listItem()
        .title("Toy reviews")
        .schemaType("review")
        .child(S.documentTypeList("review").title("Toy reviews").defaultOrdering([{ field: "publishedAt", direction: "desc" }])),
      S.documentTypeListItem("bestList").title("Best-picks lists"),
      S.documentTypeListItem("comparison").title("Comparisons"),
      S.divider(),
      S.documentTypeListItem("author").title("Authors"),
      S.listItem()
        .title("Posts by author")
        .child(
          S.documentTypeList("author")
            .title("Posts by author")
            .child((id) =>
              S.documentList()
                .title("Posts and reviews")
                .filter('_type in ["post", "review"] && author._ref == $id')
                .params({ id })
                .defaultOrdering([{ field: "publishedAt", direction: "desc" }]),
            ),
        ),
      S.documentTypeListItem("category").title("Categories"),
      S.divider(),
      S.listItem().title("Site settings").id("siteSettings").child(S.document().schemaType("siteSettings").documentId("siteSettings").title("Site settings")),
    ]);
