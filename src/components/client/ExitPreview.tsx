"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";

const noSubscribe = () => () => {};

// The bar at the bottom of the page during preview. Inside the admin panel's
// Preview tab it stays small; opened on its own it offers a way out.
export function ExitPreview() {
  const path = usePathname();
  // True when the page is shown inside the admin panel (an iframe). Always
  // false on the server, so the first render matches.
  const inFrame = useSyncExternalStore(noSubscribe, () => window.self !== window.top, () => false);
  return (
    <div className="preview-bar" role="status">
      <strong>Preview</strong>
      <span>You are seeing unpublished drafts.</span>
      {!inFrame && (
        // A plain link, not <Link>, so it is never prefetched (that would turn preview off by itself).
        <a href={`/api/draft-mode/disable?redirect=${encodeURIComponent(path)}`}>Exit preview</a>
      )}
    </div>
  );
}
