// Sanity Studio, embedded in the Next.js app at /studio.
// The [[...tool]] folder name makes this one page handle every URL under
// /studio, because the Studio does its own routing in the browser.

import { connection } from "next/server";
import { Suspense } from "react";
import { NextStudio } from "next-sanity/studio";

import config from "../../../../sanity.config";

import { metadata as studioMetadata } from "next-sanity/studio";

export { viewport } from "next-sanity/studio";

// Name the browser tab after the admin panel, not the public site.
export const metadata = { ...studioMetadata, title: { absolute: "AIToyHub admin" } };

// The admin panel is never prerendered: this marker makes the route render on
// request, which Next.js needs for the catch-all /studio/... addresses.
async function RenderOnRequest() {
  await connection();
  return null;
}

export default function StudioPage() {
  return (
    <>
      <Suspense>
        <RenderOnRequest />
      </Suspense>
      <NextStudio config={config} />
    </>
  );
}
