import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { sanityFetch } from "@/sanity/lib/fetch";
import { RSS_QUERY } from "@/sanity/lib/queries";

type Item = { _type: "post" | "review"; title: string; slug: string; summary?: string; publishedAt?: string; _updatedAt: string; author?: string };

const x = (s = "") => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// /rss.xml: the latest 30 posts and reviews.
export async function GET() {
  const items = await sanityFetch<Item[]>(RSS_QUERY);
  const body = items
    .map((i) => {
      const url = `${SITE_URL}/${i._type === "review" ? "reviews" : "blog"}/${i.slug}`;
      const title = i._type === "review" ? `${i.title} review` : i.title;
      return `<item><title>${x(title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid><description>${x(i.summary)}</description>${i.author ? `<dc:creator>${x(i.author)}</dc:creator>` : ""}<pubDate>${new Date(i.publishedAt || i._updatedAt).toUTCString()}</pubDate></item>`;
    })
    .join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>${x(SITE_NAME)}</title><link>${SITE_URL}</link><description>AI toy reviews, news and buying guides for parents.</description><language>en</language><atom:link href="${SITE_URL}/rss.xml" rel="self" type="application/rss+xml"/>${body}</channel></rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
