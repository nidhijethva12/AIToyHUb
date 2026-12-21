import Link from "next/link";
import { notFound } from "next/navigation";

import { PostCard } from "@/components/cards";
import { CtaBand } from "@/components/chrome";
import { PageHead } from "@/components/PageHead";
import { sanityFetch } from "@/sanity/lib/fetch";
import { POSTS_PAGE_QUERY } from "@/sanity/lib/queries";
import type { PostCard as Post } from "@/sanity/types";

export const PER_PAGE = 12;

export async function getPostsPage(page: number) {
  return sanityFetch<{ items: Post[]; total: number }>(POSTS_PAGE_QUERY, { from: (page - 1) * PER_PAGE, to: page * PER_PAGE });
}

const pageHref = (n: number) => (n === 1 ? "/blog" : `/blog/page/${n}`);

// The blog index, page 1 at /blog and page N at /blog/page/N.
export async function BlogList({ page }: { page: number }) {
  const { items, total } = await getPostsPage(page);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  if (page > pages) notFound();
  return (
    <>
      <PageHead
        crumbs={page === 1 ? [["Home", "/"], ["Blog"]] : [["Home", "/"], ["Blog", "/blog"], [`Page ${page}`]]}
        kicker={`${total} articles`}
        title={page === 1 ? "Latest articles" : `Latest articles, page ${page}`}
        description="News, safety advice and buying guides for parents choosing AI toys."
      />
      <div className="wrap page">
        {items.length ? (
          <div className="g3">
            {items.map((p) => (
              <PostCard key={p._id} p={p} />
            ))}
          </div>
        ) : (
          <p className="empty-note">No articles published yet.</p>
        )}
        {pages > 1 && (
          <nav className="pager" aria-label="Pages">
            {page > 1 && (
              <Link href={pageHref(page - 1)} rel="prev">
                ← Newer
              </Link>
            )}
            {Array.from({ length: pages }, (_, i) => i + 1).map((n) =>
              n === page ? (
                <span key={n} aria-current="page">
                  {n}
                </span>
              ) : (
                <Link key={n} href={pageHref(n)}>
                  {n}
                </Link>
              ),
            )}
            {page < pages && (
              <Link href={pageHref(page + 1)} rel="next">
                Older →
              </Link>
            )}
          </nav>
        )}
      </div>
      <CtaBand />
    </>
  );
}
