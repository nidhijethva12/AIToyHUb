import { BlogList } from "@/components/BlogList";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Latest articles",
  description: "News, safety advice and buying guides for parents choosing AI toys.",
  path: "/blog",
});

export default function BlogPage() {
  return <BlogList page={1} />;
}
