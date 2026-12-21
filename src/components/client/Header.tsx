"use client";

// Site header with the main menu, the mobile menu and the search dialog.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";


import { AGE_GROUPS, overallScore } from "@/lib/constants";
import type { SearchIndex, Settings } from "@/sanity/types";

import { Img } from "../Img";

const NAV: [string, string][] = [
  ["/best", "Best Picks"],
  ["/compare", "Compare"],
  ["/category/safety", "Safety"],
  ["/category/guides", "Guides"],
  ["/category/news", "News"],
  ["/about", "How We Test"],
];
const BROWSE: [string, string, string][] = [
  ["/reviews", "All reviews", "Every toy we have tested"],
  ["/best", "Best picks", "Shortlists for every need"],
  ["/compare", "Compare toys", "Any two, side by side"],
];
const MOBILE: [string, string][] = [["/reviews", "Reviews"], ...NAV, ["/ages", "Toys by age"]];

const svg = (d: React.ReactNode, s = 18) => (
  <svg className="ic" aria-hidden="true" width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    {d}
  </svg>
);
const CHEV = svg(<path d="M6 9l6 6 6-6" />, 14);
const ARROW = svg(<path d="M9 6l6 6-6 6" />, 16);
const CLOSE = svg(<path d="M6 6l12 12M18 6L6 18" />, 20);
const SEARCH = svg(<><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>, 17);

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg className="mark" width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="var(--accent, #d6251c)" />
      <path d="M20 7.5v4" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="20" cy="7" r="2.4" fill="#ffd23f" />
      <rect x="6.5" y="18" width="3" height="8" rx="1.5" fill="#fff" />
      <rect x="30.5" y="18" width="3" height="8" rx="1.5" fill="#fff" />
      <rect x="9" y="12" width="22" height="20" rx="7" fill="#fff" />
      <circle cx="15.5" cy="20.5" r="2.6" fill="var(--ink, #111)" />
      <circle cx="24.5" cy="20.5" r="2.6" fill="var(--ink, #111)" />
      <circle cx="16.3" cy="19.7" r=".8" fill="#fff" />
      <circle cx="25.3" cy="19.7" r=".8" fill="#fff" />
      <path d="M16.5 26.2q3.5 2.6 7 0" fill="none" stroke="var(--accent, #d6251c)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="AIToyHub home">
      <LogoMark />
      <span className="word">
        AIToy<b>Hub</b>
      </span>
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
  const top = useMemo(() => [...search.reviews].sort((x, y) => overallScore(y.scores) - overallScore(x.scores)).find((r) => r.mainImage?.asset), [search]);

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
            <div className="has-mega">
              <Link href="/reviews" aria-current={isCurrent("/reviews") || isCurrent("/ages") ? "page" : undefined}>
                Reviews {CHEV}
              </Link>
              <div className="mega">
                <div className="mega-col">
                  <h3>Browse</h3>
                  {BROWSE.map(([href, label, sub]) => (
                    <Link key={href} href={href}>
                      <strong>{label}</strong>
                      <small>{sub}</small>
                    </Link>
                  ))}
                </div>
                <div className="mega-col">
                  <h3>By age</h3>
                  {AGE_GROUPS.map((g) => (
                    <Link key={g.value} href={`/ages/${g.value}`}>
                      <strong>{g.title}</strong>
                      <small>Ages {g.range}</small>
                    </Link>
                  ))}
                </div>
                {top && (
                  <Link className="mega-feat" href={`/reviews/${top.slug}`}>
                    <span className="th">
                      <Img image={top.mainImage} sizes="240px" alt="" />
                    </span>
                    <span className="lab">Top rated</span>
                    <strong>{top.title}</strong>
                    <small>
                      {overallScore(top.scores).toFixed(1)} / 10{top.ageRange ? ` · ${top.ageRange}` : ""}
                    </small>
                  </Link>
                )}
              </div>
            </div>
            {NAV.map(([href, label]) => (
              <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="acts">
            <button className="sbtn" type="button" onClick={openSearch} aria-label="Search">
              {SEARCH}
              <span>Search</span>
              <kbd>/</kbd>
            </button>
            <Link className="btn sm hide-s" href="/best">
              Top picks
            </Link>
            <button className="ibtn" type="button" onClick={() => setMenu(true)} aria-expanded={menu} aria-controls="drawer" aria-label="Open menu">
              {svg(<path d="M4 7h16M4 12h16M4 17h16" />, 20)}
            </button>
          </div>
        </div>
      </header>
      <div id="drawer" className={`drawer${menu ? " on" : ""}`} inert={!menu}>
        <div className="drawer-bg" onClick={() => setMenu(false)} />
        <aside className="drawer-panel" aria-label="Menu">
          <div className="drawer-head">
            <Logo />
            <button className="ibtn" type="button" onClick={() => setMenu(false)} aria-label="Close menu">
              {CLOSE}
            </button>
          </div>
          <button
            className="dsearch"
            type="button"
            onClick={() => {
              setMenu(false);
              openSearch();
            }}
          >
            {SEARCH}
            <span>Search toys, ages or topics</span>
          </button>
          <nav className="dnav" aria-label="Site">
            {MOBILE.map(([href, label]) => (
              <Link key={href} href={href} aria-current={isCurrent(href) ? "page" : undefined}>
                {label}
                {ARROW}
              </Link>
            ))}
          </nav>
          <div>
            <h3 className="dtitle">Shop by age</h3>
            <div className="dages">
              {AGE_GROUPS.map((g) => (
                <Link key={g.value} href={`/ages/${g.value}`}>
                  <b>{g.range}</b>
                  {g.title}
                </Link>
              ))}
            </div>
          </div>
          <Link className="btn block" href="/best">
            See the best AI toys
          </Link>
        </aside>
      </div>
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
