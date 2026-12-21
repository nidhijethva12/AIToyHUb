"use client";

// Small interactive pieces: page effects, newsletter form and photo gallery.
import { useEffect, useRef, useState, type FormEvent } from "react";


import type { SanityImage } from "@/sanity/types";

import { Img } from "../Img";

// Header shadow on scroll and the back-to-top button. Mounted once in the
// site layout. It only touches <body> classes, never page content, so it
// can't disagree with React while a page is still loading.
export function SiteEffects() {
  useEffect(() => {
    const body = document.body;
    let raf = 0;
    const update = () => {
      raf = 0;
      body.classList.toggle("scrolled", window.scrollY > 8);
      body.classList.toggle("far", window.scrollY > 900);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <button className="totop" type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
      <svg className="ic" aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}

// Thin bar at the top of the screen showing how far through the article you are.
// Place it inside the <article> it measures.
export function ReadingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const bar = ref.current;
    const article = bar?.parentElement;
    if (!bar || !article) return;
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = article.getBoundingClientRect();
      bar.style.transform = `scaleX(${Math.max(0, Math.min(1, -r.top / (r.height - innerHeight * 0.6)))})`;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div ref={ref} className="progress" aria-hidden="true" />;
}

// "In this article" menu that highlights the section you are reading.
export function Toc({ title, items }: { title: string; items: { id: string; text: string }[] }) {
  const [active, setActive] = useState(items[0]?.id);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      let cur = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top < 140) cur = it.id;
      }
      setActive(cur);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);
  return (
    <nav className="s-card toc" aria-label={title}>
      <h4>{title}</h4>
      {items.map((it) => (
        <a key={it.id} href={`#${it.id}`} className={it.id === active ? "on" : undefined} aria-current={it.id === active ? "location" : undefined}>
          {it.text}
        </a>
      ))}
    </nav>
  );
}

// Newsletter sign-up. Not connected to an email service yet: it validates the
// address and shows a message. Wire `submit` to the chosen provider later.
export function NewsletterForm({ id, dark }: { id: string; dark?: boolean }) {
  const [msg, setMsg] = useState<{ text: string; bad?: boolean } | null>(null);
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const input = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
    if (!input.checkValidity()) {
      setMsg({ text: "Enter a valid email address, like name@example.com.", bad: true });
      input.focus();
      return;
    }
    setMsg({ text: "Thanks! The newsletter launches soon, and we will email you when it does." });
    input.value = "";
  }
  return (
    <form onSubmit={submit} noValidate>
      <label className="sr" htmlFor={id}>
        Email address
      </label>
      <div className="frow">
        <input className="field" id={id} name="email" type="email" required autoComplete="email" placeholder="you@example.com" />
        <button className={`btn${dark ? " hl" : ""}`} type="submit">
          Subscribe
        </button>
      </div>
      <span data-out="" role="status" style={msg?.bad ? { color: "var(--bad)" } : undefined}>
        {msg?.text}
      </span>
    </form>
  );
}

export function Gallery({ images, title }: { images: SanityImage[]; title: string }) {
  const list = images.filter((i) => i?.asset);
  const [cur, setCur] = useState(0);
  if (!list.length) return null;
  return (
    <div className="gallery">
      <div className="g-main">
        <Img image={list[cur]} alt={list[cur]?.alt || title} sizes="(max-width:1020px) 100vw, 760px" priority={cur === 0} />
      </div>
      {list.length > 1 && (
        <div className="g-thumbs">
          {list.map((img, i) => (
            <button key={i} type="button" className={i === cur ? "on" : ""} aria-pressed={i === cur} aria-label={`Show photo ${i + 1}`} onClick={() => setCur(i)} style={{ position: "relative" }}>
              <Img image={img!} alt="" sizes="88px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
