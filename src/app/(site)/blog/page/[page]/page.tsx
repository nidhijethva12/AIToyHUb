import { notFound, permanentRedirect } from "next/navigation";

import { BlogList, PER_PAGE, getPostsPage } from "@/components/BlogList";
import { pageMeta } from "@/lib/seo";

// Wait for the full page (instead of streaming) so a missing slug returns a real 404.
export const instant = false;

export async function generateStaticParams() {
  const { total } = await getPostsPage(1);
  const pages = Math.ceil(total / PER_PAGE);
  // At least one entry is required; page 2 renders as a 404 while there is only one page.
  return Array.from({ length: Math.max(1, pages - 1) }, (_, i) => ({ page: String(i + 2) }));
}

export async function generateMetadata({ params }: PageProps<"/blog/page/[page]">) {
  const { page } = await params;
  return pageMeta({ title: `Latest articles, page ${page}`, description: "News, safety advice and buying guides for parents choosing AI toys.", path: `/blog/page/${page}` });
}

export default async function BlogPagedPage({ params }: PageProps<"/blog/page/[page]">) {
  const { page } = await params;
  const n = Number(page);
  if (!Number.isInteger(n) || n < 1) notFound();
  if (n === 1) permanentRedirect("/blog");
  return <BlogList page={n} />;
}
