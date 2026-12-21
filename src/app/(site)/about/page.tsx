import Link from "next/link";

import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { Avatar, Icon } from "@/components/ui";
import { PILLARS } from "@/lib/constants";
import { pageMeta } from "@/lib/seo";
import { sanityFetch } from "@/sanity/lib/fetch";
import { AUTHORS_QUERY, SETTINGS_QUERY } from "@/sanity/lib/queries";
import type { AuthorRef, Settings } from "@/sanity/types";

export const metadata = pageMeta({
  title: "How we test AI toys",
  description: "Every toy is bought at retail, used at home for weeks and scored on five weighted pillars: safety, privacy, learning, age fit and value.",
  path: "/about",
});

const STEPS: [string, string][] = [
  ["Buy it ourselves", "Every toy is bought at retail with our own money. No review units, no early access deals."],
  ["Live with it", "Families in our test group use each toy at home for three to five weeks."],
  ["Test it in the lab", "Drop tests, battery cycles, a network traffic review and a privacy policy read."],
  ["Score and publish", "Five pillars, the same weights every time. Makers see the review when you do."],
];

export default async function AboutPage() {
  const [authors, settings] = await Promise.all([sanityFetch<NonNullable<AuthorRef>[]>(AUTHORS_QUERY), sanityFetch<Settings>(SETTINGS_QUERY)]);
  return (
    <>
      <PageHead crumbs={[["Home", "/"], ["How we test"]]} kicker="Our method" title="How we test AI toys" description="Every toy goes through the same process, so a score means the same thing on every page." />
      <div className="wrap page">
        <ol className="steps">
          {STEPS.map(([t, d]) => (
            <li key={t}>
              <strong>{t}</strong>
              <span>{d}</span>
            </li>
          ))}
        </ol>
        <h2 className="sub" style={{ marginTop: 64 }}>
          The five pillars
        </h2>
        <div className="weights" aria-hidden="true">
          {PILLARS.map((p, i) => (
            <i key={p.key} style={{ flex: p.weight, ["--n" as string]: i }} />
          ))}
        </div>
        <div className="g3">
          {PILLARS.map((p) => (
            <div className="pil" key={p.key}>
              <div className="t">
                <Icon name={p.key} size={44} />
                <b>{p.weight}%</b>
              </div>
              <strong>{p.name}</strong>
              <span>{p.how}</span>
            </div>
          ))}
        </div>
        {authors.length > 0 && (
          <>
            <h2 className="sub" id="team" style={{ marginTop: 64 }}>
              The team
            </h2>
            <div className="team">
              {authors.map((a) => (
                <div key={a.slug}>
                  <Avatar name={a.name} image={a.image} />
                  <strong>
                    <Link href={`/author/${a.slug}`}>{a.name}</Link>
                  </strong>
                  <em>{a.role}</em>
                  {a.bio && <p>{a.bio}</p>}
                </div>
              ))}
            </div>
          </>
        )}
        <div className="two" style={{ marginTop: 64 }} id="affiliate">
          <div>
            <h2 className="sub">Our promises</h2>
            <ul className="facts" style={{ fontSize: 16, gap: 12 }}>
              {["No maker can pay for a review or a ranking.", "Affiliate links are labelled on every page that has them.", "We re-test after major software updates and show the date.", "If we get something wrong, we correct it and say so."].map((t) => (
                <li key={t}>
                  <Icon name="check" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="sub">Affiliate links</h2>
            <p style={{ color: "var(--muted)" }}>{settings?.disclosure || "Some links on this site are affiliate links. If you buy through them we may earn a commission, at no cost to you. It never affects a score or a ranking."}</p>
          </div>
        </div>
      </div>
      <CtaBand />
    </>
  );
}
