"use client";

// Site header with the main menu, the mobile menu and the search dialog.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";


import { overallScore } from "@/lib/constants";
import type { SearchIndex, Settings } from "@/sanity/types";

import { Img } from "../Img";

const NAV: [string, string][] = [
  ["/reviews", "Reviews"],
  ["/compare", "Compare"],
  ["/best", "Best Picks"],
  ["/category/safety", "Safety"],
  ["/category/guides", "Guides"],
  ["/category/news", "News"],
  ["/ages", "By Age"],
];

const svg = (d: React.ReactNode, s = 18) => (
  <svg className="ic" aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const SEARCH = svg(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>, 17);

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="AIToyHub home">
      <i>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <rect x="4" y="7" width="16" height="12" rx="4" style={{ fill: "var(--logo,#eef651)" }} />
          <circle cx="9.5" cy="13" r="1.6" style={{ fill: "var(--ink)" }} />
          <circle cx="14.5" cy="13" r="1.6" style={{ fill: "var(--ink)" }} />
          <path d="M12 7V4" strokeWidth="2" strokeLinecap="round" style={{ stroke: "var(--logo,#eef651)" }} />
        </svg>
      </i>
      AIToyHub
    </Link>
  );
}

export function Header({ settings, search }: { settings: Settings; search: SearchIndex }) {
  const path = usePathname();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState("");
  const dlg = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menu);
  }, [menu]);
  // Close the menu when the page changes (adjusting state during render, not in an effect).
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setMenu(false);
  }
  useEffect(() => {
    dlg.current?.close();
  }, [path]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement as HTMLElement)?.tagName ?? "");
      if (e.key === "/" && !typing) {
        e.preventDefault();
        openSearch();
      }
      if (e.key === "Escape") setMenu(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  function openSearch() {
    setQ("");
    dlg.current?.showModal();
    setTimeout(() => input.current?.focus(), 20);
  }

  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    const reviews = search.reviews.filter((r) => !t || `${r.title} ${r.toyType ?? ""} ${r.ageRange ?? ""}`.toLowerCase().includes(t)).slice(0, t ? 6 : 4);
    const posts = t ? search.posts.filter((p) => `${p.title} ${p.label ?? ""} ${p.category ?? ""}`.toLowerCase().includes(t)).slice(0, 6) : [];
    return { reviews, posts, t };
  }, [q, search]);

  const isCurrent = (href: string) => path === href || path.startsWith(href + "/");

  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      {settings?.announcement && (
        <div className="top">
          <div className="wrap">
            <span>{settings.announcement}</span>
            {settings.announcementLink && <Link href={settings.announcementLink}>Read more</Link>}
          </div>
        </div>
      )}
      <header className="hdr">
        <div className="wrap">
          <Logo />
          <nav className="nav" aria-label="Main">
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="acts">
            <button className="sbtn" type="button" onClick={openSearch} aria-label="Search">
              {SEARCH}
              <span>Search reviews</span>
              <kbd>/</kbd>
            </button>
            <Link className="btn sm hide-s" href="/best">
              Top picks
            </Link>
            <button className="ibtn" type="button" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-label={menu ? "Close menu" : "Open menu"}>
              {svg(<path d="M4 7h16M4 12h16M4 17h16" />, 20)}
            </button>
          </div>
        </div>
      </header>
      <dialog className="search" ref={dlg} aria-label="Search" onClick={(e) => e.target === dlg.current && dlg.current?.close()}>
        <div className="s-top">
          {SEARCH}
          <label className="sr" htmlFor="sq">
            Search reviews and articles
          </label>
          <input ref={input} id="sq" type="search" placeholder="Search toys, ages or topics…" autoComplete="off" value={q} onChange={(e) => setQ(e.target.value)} />
          <button type="button" onClick={() => dlg.current?.close()}>
            Esc
          </button>
        </div>
        <div className="s-res">
          {!results.reviews.length && !results.posts.length ? (
            <p>No results for “{q}”. Try a toy name, an age or a topic like privacy.</p>
          ) : (
            <>
              {results.reviews.length > 0 && <h4>{results.t ? "Reviews" : "Popular reviews"}</h4>}
              {results.reviews.map((r) => (
                <Link key={r.slug} href={`/reviews/${r.slug}`}>
                  <span className="th">{r.mainImage?.asset && <Img image={r.mainImage} alt="" sizes="46px" />}</span>
                  <span>
                    <strong>{r.title}</strong>
                    <small>
                      {overallScore(r.scores).toFixed(1)} / 10{r.ageRange ? ` · ${r.ageRange}` : ""}
                      {r.price != null ? ` · $${r.price}` : ""}
                    </small>
                  </span>
                </Link>
              ))}
              {results.posts.length > 0 && <h4>Articles</h4>}
              {results.posts.map((p) => (
                <Link key={p.slug} href={`/blog/${p.slug}`}>
                  <span className="th">{p.mainImage?.asset && <Img image={p.mainImage} alt="" sizes="46px" />}</span>
                  <span>
                    <strong>{p.title}</strong>
                    <small>{p.label || p.category || "Article"}</small>
                  </span>
                </Link>
              ))}
            </>
          )}
        </div>
      </dialog>
    </>
  );
}
