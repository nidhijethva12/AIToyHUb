import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap notfound">
      <span className="kicker">Error 404</span>
      <h1>We couldn’t find that page</h1>
      <p style={{ color: "var(--muted)", maxWidth: "52ch" }}>It may have moved, or the address may be mistyped. Try the latest reviews or articles instead.</p>
      <div className="cta">
        <Link className="btn" href="/reviews">
          Browse reviews
        </Link>
        <Link className="btn ghost" href="/">
          Go to the home page
        </Link>
      </div>
    </div>
  );
}
