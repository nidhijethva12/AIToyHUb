import type { SchemaTypeDefinition } from "sanity";

import { author, bestList, category, comparison, post, review, siteSettings } from "./documents";
import { blockContent, faqItem, mainImage, productBox, seo, spec, tipBlock, youtube } from "./objects";

// Every content type the Studio knows about.
export const schemaTypes: SchemaTypeDefinition[] = [
  post,
  review,
  bestList,
  comparison,
  author,
  category,
  siteSettings,
  seo,
  faqItem,
  mainImage,
  spec,
  tipBlock,
  productBox,
  youtube,
  blockContent,
];

// Types that exist once, edited from a fixed sidebar item rather than a list.
export const singletonTypes = new Set(["siteSettings"]);
