import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";

import { ALLOW_INDEXING, SITE_NAME, SITE_URL } from "@/lib/constants";

// Root layout, shared by the website and the admin panel at /studio.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
// Headings: a slightly rounder, more confident sans that pairs with Inter.
const display = Plus_Jakarta_Sans({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--font-display", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: AI toy reviews for parents`, template: `%s | ${SITE_NAME}` },
  description: "Independent, hands-on reviews of AI toys for kids, scored on safety, privacy, learning, age fit and value.",
  applicationName: SITE_NAME,
  alternates: { types: { "application/rss+xml": `${SITE_URL}/rss.xml` } },
  // Before launch every page carries noindex; see ALLOW_INDEXING.
  ...(ALLOW_INDEXING ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${display.variable}`}>
      <body>{children}</body>
    </html>
  );
}
