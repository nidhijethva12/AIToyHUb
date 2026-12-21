import type { ReactNode } from "react";

import { Crumbs } from "./ui";

// Grey title band at the top of listing pages.
export function PageHead({ crumbs, kicker, title, description, children }: { crumbs: [string, string?][]; kicker?: string; title: string; description?: string; children?: ReactNode }) {
  return (
    <div className="phead">
      <div className="wrap">
        <Crumbs items={crumbs} />
        {kicker && <span className="kicker">{kicker}</span>}
        <h1>{title}</h1>
        {description && <p className="d">{description}</p>}
        {children}
      </div>
    </div>
  );
}
