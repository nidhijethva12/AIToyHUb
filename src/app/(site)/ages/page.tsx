import Link from "next/link";

import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { Icon } from "@/components/ui";
import { AGE_GROUPS } from "@/lib/constants";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "AI toys by age",
  description: "Find the right AI toy for your child’s age, from toddlers to teens.",
  path: "/ages",
});

export default function AgesPage() {
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["By age"]]} kicker="Shop by age" title="Find the right AI toy by age" description="Every toy is matched to an age group, so you can start with what fits your child." />
      <div className="wrap page">
        <div className="g4">
          {AGE_GROUPS.map((a) => (
            <Link key={a.value} className="agec" href={`/ages/${a.value}`}>
              <b>{a.range}</b>
              <strong>{a.title}</strong>
              <span>{a.note}</span>
              <em>
                See toys <Icon name="arrow" size={14} />
              </em>
            </Link>
          ))}
        </div>
      </div>
      <CtaBand />
    </>
  );
}
