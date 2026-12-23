"use client";

// The review browser: age filter, search, sort and load more, on data the
// server already sent. No score-based sorting.
import { useMemo, useState } from "react";

import { AGE_GROUPS } from "@/lib/constants";
import type { ReviewCard as Review } from "@/sanity/types";

import { ReviewCard } from "../cards";

export function ReviewsBrowser({ reviews, initialAge = "" }: { reviews: Review[]; initialAge?: string }) {
  const [age, setAge] = useState(initialAge);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("new");
  const [n, setN] = useState(12);
  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    const l = reviews.filter((r) => (!age || r.ageGroup === age) && (!t || `${r.title} ${r.brand ?? ""} ${r.toyType ?? ""} ${r.verdict ?? ""}`.toLowerCase().includes(t)));
    const by = {
      low: (a: Review, b: Review) => (a.price ?? 0) - (b.price ?? 0),
      high: (a: Review, b: Review) => (b.price ?? 0) - (a.price ?? 0),
      new: (a: Review, b: Review) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""),
    }[sort as "new"];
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
            <div className="grid">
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
