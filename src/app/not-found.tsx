import "./(site)/site.css";

import Link from "next/link";

// 404 for addresses outside the site's routes (no header, kept minimal).
export default function NotFound() {
  return (
    <main className="wrap notfound">
      <span className="kicker">Error 404</span>
      <h1>We couldn’t find that page</h1>
      <p style={{ color: "var(--muted)" }}>The address may be mistyped, or the page may have moved.</p>
      <Link className="btn" href="/">
        Go to the home page
      </Link>
    </main>
  );
}
