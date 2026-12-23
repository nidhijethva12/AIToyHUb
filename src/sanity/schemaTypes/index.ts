import type { SchemaTypeDefinition } from "sanity";

import { author, bestList, category, comparison, post, review, siteSettings } from "./documents";
import { blockContent, bodyImage, faqItem, imageCredit, mainImage, productBox, seo, source, spec, tipBlock, youtube } from "./objects";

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
  bodyImage,
  source,
  imageCredit,
  spec,
  tipBlock,
  productBox,
  youtube,
  blockContent,
];

// Types that exist once, edited from a fixed sidebar item rather than a list.
export const singletonTypes = new Set(["siteSettings"]);
