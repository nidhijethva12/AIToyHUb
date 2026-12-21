import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { parseBody } from "next-sanity/webhook";

// Called by a Sanity webhook every time content is published, unpublished or
// deleted. It checks the webhook's signature, then clears the "sanity" cache
// tag so the next visit to any page shows the change.
//
// Set up in sanity.io/manage -> API -> Webhooks:
//   URL:      https://<your-domain>/api/revalidate
//   Dataset:  production
//   Trigger:  Create, Update, Delete
//   Filter:   _type in ["post", "review", "author", "category", "bestList", "comparison", "siteSettings"]
//   Projection: {_type, "slug": slug.current}
//   Secret:   the same value as SANITY_REVALIDATE_SECRET
export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) return Response.json({ message: "SANITY_REVALIDATE_SECRET is not set" }, { status: 500 });

  try {
    const { isValidSignature, body } = await parseBody<{ _type?: string; slug?: string }>(req, secret, true);
    if (!isValidSignature) return Response.json({ message: "Invalid signature" }, { status: 401 });
    if (!body?._type) return Response.json({ message: "Missing _type" }, { status: 400 });

    // expire: 0 drops the old content straight away instead of serving it
    // once more while the new version renders.
    revalidateTag("sanity", { expire: 0 });
    return Response.json({ revalidated: true, type: body._type, slug: body.slug ?? null });
  } catch (err) {
    return Response.json({ message: err instanceof Error ? err.message : "Error" }, { status: 500 });
  }
}
