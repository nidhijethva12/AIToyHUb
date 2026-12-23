// Footer, newsletter banner and author box.
import Link from "next/link";
import { cacheLife } from "next/cache";

import { AGE_GROUPS, BRAND_LINE, DISCLOSURE } from "@/lib/constants";
import type { AuthorRef, Settings } from "@/sanity/types";

import { Logo } from "./client/Header";
import { NewsletterForm } from "./client/widgets";
import { Avatar } from "./ui";

export function Footer({ settings }: { settings: Settings }) {
  const s = settings?.social ?? {};
  const socials = [["X", s.x], ["Instagram", s.instagram], ["YouTube", s.youtube], ["Facebook", s.facebook]].filter(([, u]) => u) as [string, string][];
  const col = (title: string, links: [string, string][]) => (
    <div className="fcol">
      <h3>{title}</h3>
      <ul>
        {links.map(([href, label]) => (
          <li key={href}>{href.endsWith(".xml") ? <a href={href}>{label}</a> : <Link href={href}>{label}</Link>}</li>
        ))}
      </ul>
    </div>
  );
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="fcols">
          <div className="fbrand">
            <Logo />
            <p>{BRAND_LINE}</p>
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
          {col("Explore", [["/reviews", "Reviews"], ["/best", "Best picks"], ["/compare", "Compare toys"], ["/blog", "All articles"]])}
          {col("Topics", [["/category/safety", "Safety Hub"], ["/category/guides", "Buying guides"], ["/category/news", "News"]])}
          {col("By age", AGE_GROUPS.map((g) => [`/ages/${g.value}`, `${g.title} (${g.range})`] as [string, string]))}
          {col("Company", [["/about", "About us"], ["/about#team", "Our team"], ["/about#affiliate", "Affiliate policy"], ["/rss.xml", "RSS feed"]])}
        </div>
        <div className="fine">
          <p>{DISCLOSURE}</p>
          <span>
            © <Year /> {settings?.siteName || "AIToyHub"}
          </span>
        </div>
      </div>
    </footer>
  );
}

// The one newsletter block on a page.
export function CtaBand() {
  return (
    <section className="wrap nl-block">
      <div className="nl-inner">
        <div>
          <h2>New reviews and safety alerts, every Friday.</h2>
          <p>One short email with the week’s new articles and any recall or privacy issue you should know about.</p>
        </div>
        <div className="nl-form">
          <NewsletterForm id="nl-band" />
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
