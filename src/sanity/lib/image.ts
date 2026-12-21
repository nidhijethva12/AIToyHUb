import { createImageUrlBuilder } from "@sanity/image-url";

import { dataset, projectId } from "../env";

const builder = createImageUrlBuilder({ projectId, dataset });

// Turns a Sanity image field into a CDN URL builder, e.g.
// urlFor(post.mainImage).width(1200).height(630).url()
export function urlFor(source: Parameters<typeof builder.image>[0]) {
  return builder.image(source);
}
