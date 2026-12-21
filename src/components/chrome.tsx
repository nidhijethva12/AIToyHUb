// Footer, newsletter banner and author box.
import Link from "next/link";
import { cacheLife } from "next/cache";

import { AGE_GROUPS } from "@/lib/constants";
import type { AuthorRef, Settings } from "@/sanity/types";

import { Logo } from "./client/Header";
import { NewsletterForm } from "./client/widgets";
import { Avatar } from "./ui";

const SOCIAL_ICONS: Record<string, React.ReactNode> = {
  x: <path d="M17.8 3h3.1l-6.8 7.8L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" fill="currentColor" />,
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="17.5" cy="6.5" r="1.2" fill="currentColor" />
    </>
  ),
  youtube: (
    <>
      <rect x="2" y="5" width="20" height="14" rx="4" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M10 9l5 3-5 3z" fill="currentColor" />
    </>
  ),
  facebook: <path d="M14 8.5V7c0-.8.5-1 1-1h2.5V2.5H14c-3 0-4 2-4 4.5v1.5H7.5V12H10v9.5h4V12h3l.5-3.5z" fill="currentColor" />,
};
const SOCIAL_NAMES: Record<string, string> = { x: "X", instagram: "Instagram", youtube: "YouTube", facebook: "Facebook" };

export function Footer({ settings, reviews }: { settings: Settings; reviews: { title: string; slug: string }[] }) {
  const socials = Object.entries(settings?.social ?? {}).filter(([k, u]) => u && SOCIAL_ICONS[k]) as [string, string][];
  const col = (title: string, links: [string, string][]) => (
    <div className="ft-col">
      <h3>{title}</h3>
      <ul>
        {links.map(([href, label]) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer className="ftr">
      <div className="wrap ft-top">
        <div className="ft-brand">
          <Logo />
          <p>{settings?.description || "Independent, hands-on reviews of AI toys for kids, scored on safety, privacy, learning, age fit and value."}</p>
          <ul className="ft-trust">
            {["Bought at retail", "Tested at home for weeks", "Never sponsored"].map((t) => (
              <li key={t}>
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <div className="ft-nl">
          <h3>The weekly brief</h3>
          <p>New reviews, safety alerts and the best picks of the week, every Friday. Free, one click to unsubscribe.</p>
          <NewsletterForm id="nl-footer" dark />
        </div>
      </div>
      <div className="wrap ft-cols">
        {col("Popular reviews", [...reviews.slice(0, 4).map((r) => [`/reviews/${r.slug}`, r.title] as [string, string]), ["/reviews", "All reviews"]])}
        {col("Explore", [["/best", "Best picks"], ["/compare", "Compare toys"], ["/blog", "All articles"], ["/category/safety", "Safety Hub"], ["/category/guides", "Buying guides"], ["/category/news", "News"]])}
        {col("Toys by age", AGE_GROUPS.map((a) => [`/ages/${a.value}`, `${a.title} (${a.range})`] as [string, string]))}
        {col("About", [["/about", "How we test"], ["/about#team", "Our team"], ["/about#affiliate", "Affiliate policy"], ["/rss.xml", "RSS feed"]])}
      </div>
      <div className="wrap ft-bottom">
        <p>{settings?.disclosure || "Some links are affiliate links: if you buy through them we may earn a commission, at no cost to you. It never affects a score."}</p>
        <div className="ft-meta">
          <span>
            © <Year /> {settings?.siteName || "AIToyHub"}. All rights reserved.
          </span>
          {socials.length > 0 && (
            <span className="ft-social">
              {socials.map(([k, u]) => (
                <a key={k} href={u} rel="noopener me" target="_blank" aria-label={SOCIAL_NAMES[k]}>
                  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24">
                    {SOCIAL_ICONS[k]}
                  </svg>
                </a>
              ))}
            </span>
          )}
        </div>
      </div>
    </footer>
  );
}

export function CtaBand() {
  return (
    <section className="wrap" style={{ marginTop: "clamp(56px,8vw,96px)" }}>
      <div className="cta-band">
        <div>
          <span className="kicker" style={{ color: "var(--on-deep)" }}>
            The weekly brief
          </span>
          <h2 style={{ marginTop: 12 }}>New reviews and safety alerts, every Friday.</h2>
          <p>One short email with what we tested this week and any recall or privacy issue you should know about.</p>
        </div>
        <div style={{ flex: "1 1 340px", maxWidth: 460, display: "flex", flexDirection: "column", gap: 8 }}>
          <NewsletterForm id="nl-band" dark />
          <small>Free. Unsubscribe in one click. We never share your address.</small>
        </div>
      </div>
    </section>
  );
}

export function AuthorBox({ author }: { author: AuthorRef }) {
  if (!author) return null;
  return (
    <div className="authbox">
      <Avatar name={author.name} image={author.image} />
      <div>
        <strong>
          <Link href={`/author/${author.slug}`}>{author.name}</Link>
        </strong>
        <span>{author.role}</span>
        {author.bio && <p>{author.bio}</p>}
        <Link className="link" href={`/author/${author.slug}`} style={{ marginTop: 8 }}>
          More from {author.name.split(" ")[0]}
        </Link>
      </div>
    </div>
  );
}

export function Byline({ author, children }: { author: AuthorRef; children: React.ReactNode }) {
  return (
    <div className="byline">
      {author && <Avatar name={author.name} image={author.image} />}
      {author && (
        <span>
          <strong>
            <Link href={`/author/${author.slug}`}>{author.name}</Link>
          </strong>
          {author.role}
        </span>
      )}
      <span className="meta">{children}</span>
    </div>
  );
}

// The current year, cached for a day (reading the clock directly would make every page dynamic).
async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
