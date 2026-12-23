"use client";

// Small interactive pieces: page effects and the newsletter form.
import { useEffect, useState, type FormEvent } from "react";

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
