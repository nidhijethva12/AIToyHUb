"use client";

// Interactive lists: the review browser (age filter, search, sort, load more)
// and the compare tool. Both work on data the server already sent.
import Link from "next/link";
import { useMemo, useState } from "react";

import { AGE_GROUPS, PILLARS, overallScore } from "@/lib/constants";
import type { ReviewCard as Review } from "@/sanity/types";

import { ReviewCard } from "../cards";

export function ReviewsBrowser({ reviews, initialAge = "" }: { reviews: Review[]; initialAge?: string }) {
  const [age, setAge] = useState(initialAge);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("score");
  const [n, setN] = useState(12);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const l = reviews.filter((r) => (!age || r.ageGroup === age) && (!t || `${r.title} ${r.brand ?? ""} ${r.toyType ?? ""} ${r.verdict ?? ""}`.toLowerCase().includes(t)));
    const by = {
      score: (a: Review, b: Review) => overallScore(b.scores) - overallScore(a.scores),
      low: (a: Review, b: Review) => (a.price ?? 0) - (b.price ?? 0),
      high: (a: Review, b: Review) => (b.price ?? 0) - (a.price ?? 0),
      new: (a: Review, b: Review) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
    }[sort as "score"];
    return l.sort(by);
  }, [reviews, age, q, sort]);
  const shown = list.slice(0, n);
  return (
    <>
      <div className="tools">
        <div className="chips" role="group" aria-label="Filter by age">
          <button type="button" className={`chip${!age ? " on" : ""}`} aria-pressed={!age} onClick={() => setAge("")}>
            All ages
          </button>
          {AGE_GROUPS.map((a) => (
            <button key={a.value} type="button" className={`chip${age === a.value ? " on" : ""}`} aria-pressed={age === a.value} onClick={() => setAge(a.value)}>
              {a.title} {a.range}
            </button>
          ))}
        </div>
        <div className="tool-r">
          <label className="sr" htmlFor="rq">
            Search reviews
          </label>
          <input className="field" id="rq" type="search" placeholder="Search…" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
          <label className="sr" htmlFor="rs">
            Sort
          </label>
          <select className="field" id="rs" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="score">Highest rated</option>
            <option value="new">Newest</option>
            <option value="low">Price: low to high</option>
            <option value="high">Price: high to low</option>
          </select>
        </div>
      </div>
      <div style={{ marginTop: 28 }}>
        {!list.length ? (
          <div className="empty">
            <strong>No matches</strong>Try a different age group or search word.
          </div>
        ) : (
          <>
            <p className="count">
              Showing {shown.length} of {list.length} reviews
            </p>
            <div className="g4n">
              {shown.map((r) => (
                <ReviewCard key={r._id} r={r} />
              ))}
            </div>
            {list.length > shown.length && (
              <div className="more">
                <button className="btn ghost lg" type="button" onClick={() => setN((x) => x + 12)}>
                  Load more
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export function CompareTool({ reviews, pairs }: { reviews: Review[]; pairs: { slug: string; a: string; b: string }[] }) {
  const sorted = useMemo(() => [...reviews].sort((x, y) => x.title.localeCompare(y.title)), [reviews]);
  const [a, setA] = useState(sorted[0]?._id ?? "");
  const [b, setB] = useState(sorted[1]?._id ?? "");
  const ra = reviews.find((r) => r._id === a), rb = reviews.find((r) => r._id === b);
  if (reviews.length < 2) return <p className="empty-note">Add at least two reviews to compare toys.</p>;
  const written = pairs.find((p) => (p.a === a && p.b === b) || (p.a === b && p.b === a));
  const opts = sorted.map((r) => (
    <option key={r._id} value={r._id}>
      {r.title} ({overallScore(r.scores).toFixed(1)})
    </option>
  ));
  return (
    <>
      <div className="sticker cmp-tool">
        <label>
          First toy
          <select className="field" value={a} onChange={(e) => setA(e.target.value)}>
            {opts}
          </select>
        </label>
        <button className="swap" type="button" aria-label="Swap toys" onClick={() => { setA(b); setB(a); }}>
          <svg className="ic" aria-hidden="true" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
          </svg>
        </button>
        <label>
          Second toy
          <select className="field" value={b} onChange={(e) => setB(e.target.value)}>
            {opts}
          </select>
        </label>
      </div>
      {ra && rb && ra !== rb ? (
        <div aria-live="polite">
          {(() => {
            const sa = overallScore(ra.scores), sb = overallScore(rb.scores), w = sa >= sb ? ra : rb;
            return (
              <div className="banner">
                <span>
                  <b>{w.title}</b> scores higher overall, {Math.max(sa, sb).toFixed(1)} to {Math.min(sa, sb).toFixed(1)}.{" "}
                  {written && (
                    <Link className="link" href={`/compare/${written.slug}`}>
                      Read the full comparison
                    </Link>
                  )}
                </span>
              </div>
            );
          })()}
          <div className="duels">
            {PILLARS.map((p) => {
              const x = ra.scores?.[p.key] ?? 0, y = rb.scores?.[p.key] ?? 0;
              return (
                <div className="duel" key={p.key}>
                  <h3>
                    {p.name} <em>{p.weight}% of score</em>
                  </h3>
                  {[[ra, x, x > y], [rb, y, y > x]].map(([r, v, win]) => (
                    <div key={(r as Review)._id} className={`d-row${win ? " w" : ""}`}>
                      <span>{(r as Review).title}</span>
                      <i>
                        <u style={{ "--w": (v as number) * 10 } as React.CSSProperties} />
                      </i>
                      <b>{(v as number).toFixed(1)}</b>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <p className="empty-note">Choose two different toys.</p>
      )}
    </>
  );
}
