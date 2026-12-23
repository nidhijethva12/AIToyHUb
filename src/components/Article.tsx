// Building blocks of the single-column article template used by blog posts,
// reviews, comparisons and best-picks lists. Block order on every article:
// breadcrumb, category label, H1, deck, byline, banner image, Quick answer,
// contents, body, FAQ, Sources, Image credits, author box, Read next.
import Link from "next/link";
import type { ReactNode } from "react";

import { PILLARS, SCORE_NOTE, overallScore, type Scores } from "@/lib/constants";
import type { AuthorRef, Faq, ImageCredit, Source } from "@/sanity/types";

import { AuthorBox, Byline } from "./chrome";
import { Crumbs, formatDate } from "./ui";

export function ArticleHead({ crumbs, label, title, deck, author, updated, published, readTime, note }: { crumbs: [string, string?][]; label: string; title: string; deck?: string; author?: AuthorRef; updated?: string; published?: string; readTime?: number; note?: string }) {
  return (
    <header className="a-head">
      <Crumbs items={crumbs} />
      <p className="a-label">{label}</p>
      <h1>{title}</h1>
      {deck && <p className="deck">{deck}</p>}
      <Byline author={author ?? null}>
        {updated ? (
          <>
            Updated <time dateTime={updated}>{formatDate(updated)}</time>
          </>
        ) : published ? (
          <time dateTime={published}>{formatDate(published)}</time>
        ) : null}
        {readTime ? (
          <>
            <i />
            {readTime} min read
          </>
        ) : null}
        {note ? (
          <>
            <i />
            {note}
          </>
        ) : null}
      </Byline>
    </header>
  );
}

export function QuickAnswer({ children }: { children: ReactNode }) {
  return (
    <aside className="quick" aria-label="Quick answer">
      <h2>Quick answer</h2>
      {children}
    </aside>
  );
}

export function Contents({ items }: { items: { id: string; text: string }[] }) {
  if (items.length < 2) return null;
  return (
    <nav className="contents" aria-label="Contents">
      <h2>Contents</h2>
      <ol>
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`}>{it.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// The research score: one overall number, five plain rows and the fixed note.
// Only used inside review, comparison and best-list articles.
export function ResearchScore({ scores, title = "Research score", id = "score" }: { scores?: Scores; title?: string; id?: string }) {
  if (!scores) return null;
  return (
    <section className="rscore" id={id} aria-label={title}>
      <h2>{title}</h2>
      <p className="rs-total">
        <b>{overallScore(scores).toFixed(1)}</b> out of 10
      </p>
      <dl>
        {PILLARS.map((p) => (
          <div key={p.key}>
            <dt>{p.label}</dt>
            <dd>{(scores[p.key] ?? 0).toFixed(1)}</dd>
          </div>
        ))}
      </dl>
      <ScoreNote />
    </section>
  );
}

export function ScoreNote() {
  return <p className="score-note">{SCORE_NOTE}</p>;
}

export function FaqSection({ faqs }: { faqs?: Faq[] }) {
  if (!faqs?.length) return null;
  return (
    <section className="a-faq" id="faq">
      <h2>Frequently asked questions</h2>
      {faqs.map((f) => (
        <div key={f._key}>
          <h3>{f.question}</h3>
          <p>{f.answer}</p>
        </div>
      ))}
    </section>
  );
}

export function SourcesList({ sources, credits }: { sources?: Source[]; credits?: ImageCredit[] }) {
  return (
    <>
      {sources?.length ? (
        <section className="a-list" id="sources">
          <h2>Sources</h2>
          <ol>
            {sources.map((s) => (
              <li key={s._key}>
                {s.url ? (
                  <a href={s.url} rel="noopener" target="_blank">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
                {s.publisher && <span className="pub">, {s.publisher}</span>}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {credits?.length ? (
        <section className="a-list" id="image-credits">
          <h2>Image credits</h2>
          <ul>
            {credits.map((c) => (
              <li key={c._key}>
                {c.label}:{" "}
                {c.url ? (
                  <a href={c.url} rel="noopener" target="_blank">
                    {c.creditText}
                  </a>
                ) : (
                  c.creditText
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}

export function ArticleFoot({ author, readNext }: { author?: AuthorRef; readNext: { href: string; title: string }[] }) {
  return (
    <>
      <AuthorBox author={author ?? null} />
      {readNext.length > 0 && (
        <nav className="read-next" aria-label="Read next">
          <h2>Read next</h2>
          <ul>
            {readNext.slice(0, 3).map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </>
  );
}

// Reading time from plain text, at about 220 words a minute.
export function readTimeOf(...texts: (string | undefined | null)[]): number {
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}
