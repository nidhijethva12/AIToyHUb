// Footer, newsletter banner and author box.
import Link from "next/link";
import { cacheLife } from "next/cache";

import { AGE_GROUPS } from "@/lib/constants";
import type { AuthorRef, Settings } from "@/sanity/types";

import { Logo } from "./client/Header";
import { NewsletterForm } from "./client/widgets";
import { Avatar } from "./ui";

export function Footer({ settings }: { settings: Settings }) {
  const s = settings?.social ?? {};
  const socials = [["X", s.x], ["Instagram", s.instagram], ["YouTube", s.youtube], ["Facebook", s.facebook]].filter(([, u]) => u) as [string, string][];
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="cols">
          <div>
            <Logo />
            <p>{settings?.description || "Independent reviews of AI toys, scored on safety, privacy, learning, age fit and value."}</p>
            {socials.length > 0 && (
              <p className="social">
                {socials.map(([n, u]) => (
                  <a key={n} href={u} rel="noopener me" target="_blank">
                    {n}
                  </a>
                ))}
              </p>
            )}
          </div>
          <div>
            <strong>Explore</strong>
            <Link href="/reviews">Reviews</Link>
            <Link href="/best">Best picks</Link>
            <Link href="/compare">Compare toys</Link>
            <Link href="/blog">All articles</Link>
          </div>
          <div>
            <strong>Topics</strong>
            <Link href="/category/safety">Safety Hub</Link>
            <Link href="/category/guides">Buying guides</Link>
            <Link href="/category/news">News</Link>
          </div>
          <div>
            <strong>By age</strong>
            {AGE_GROUPS.map((a) => (
              <Link key={a.value} href={`/ages/${a.value}`}>
                {a.title} ({a.range})
              </Link>
            ))}
          </div>
          <div>
            <strong>Company</strong>
            <Link href="/about">How we test</Link>
            <Link href="/about#team">Our team</Link>
            <Link href="/about#affiliate">Affiliate policy</Link>
            <a href="/rss.xml">RSS feed</a>
          </div>
        </div>
        <div className="fine">
          <p>{settings?.disclosure || "Some links are affiliate links: if you buy through them we may earn a commission, at no cost to you. It never affects a score."}</p>
          <span>© <Year /> {settings?.siteName || "AIToyHub"}</span>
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
