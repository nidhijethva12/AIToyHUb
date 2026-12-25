import { draftMode } from "next/headers";
import { VisualEditing } from "next-sanity/visual-editing";

import { ExitPreview } from "./client/ExitPreview";

// Shown only while an editor is previewing drafts: a bar saying so, and
// Sanity's live-update helper, which refreshes the page as the draft changes.
export async function Preview() {
  "use cache";
  const { isEnabled } = await draftMode();
  if (!isEnabled) return null;
  return (
    <>
      <ExitPreview />
      <VisualEditing />
    </>
  );
}
