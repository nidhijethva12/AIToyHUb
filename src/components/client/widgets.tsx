"use client";

// Small interactive pieces: page effects, newsletter form and photo gallery.
import { usePathname } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";


import type { SanityImage } from "@/sanity/types";

import { Img } from "../Img";

// Header shadow on scroll, back-to-top button, reading progress bar and the
// "On this page" highlight. Mounted once in the site layout.
export function SiteEffects() {
  const path = usePathname();
  useEffect(() => {
    const body = document.body;
    const bar = document.querySelector<HTMLElement>(".progress");
    const main = () => document.querySelector<HTMLElement>("[data-progress]");
    const toc = () => Array.from(document.querySelectorAll<HTMLAnchorElement>(".toc a[href^='#']"));
    body.classList.toggle("has-progress", !!main());
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      body.classList.toggle("scrolled", y > 8);
      body.classList.toggle("far", y > 900);
      const m = main();
      if (m && bar) {
        const r = m.getBoundingClientRect();
        bar.style.transform = `scaleX(${Math.max(0, Math.min(1, -r.top / (r.height - innerHeight * 0.6)))})`;
      }
      const links = toc();
      if (links.length) {
        let cur = links[0];
        for (const l of links) {
          const t = document.getElementById(decodeURIComponent(l.hash.slice(1)));
          if (t && t.getBoundingClientRect().top < 140) cur = l;
        }
        links.forEach((l) => l.classList.toggle("on", l === cur));
      }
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
  }, [path]);

  return (
    <>
      <div className="progress" aria-hidden="true" />
      <button className="totop" type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
        <svg className="ic" aria-hidden="true" width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5M6 11l6-6 6 6" />
        </svg>
      </button>
    </>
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
