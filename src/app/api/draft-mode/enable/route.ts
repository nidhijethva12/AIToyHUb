import { defineEnableDraftMode } from "next-sanity/draft-mode";

import { client } from "@/sanity/lib/client";
import { readToken } from "@/sanity/env";

// Turns on preview (Next.js draft mode) for the editor's browser. The admin
// panel's Preview tab calls this with a one-time secret, which is checked
// against Sanity using the read token, so nobody else can switch it on.
export const { GET } = defineEnableDraftMode({
  client: client.withConfig({ token: readToken, useCdn: false }),
});
