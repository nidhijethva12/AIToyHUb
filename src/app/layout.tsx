import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";

import { ALLOW_INDEXING, META_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/constants";

// Root layout, shared by the website and the admin panel at /studio.
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME}: AI toy reviews for parents`, template: `%s | ${SITE_NAME}` },
  description: META_DESCRIPTION,
  applicationName: SITE_NAME,
  alternates: { types: { "application/rss+xml": `${SITE_URL}/rss.xml` } },
  // Before launch every page carries noindex; see ALLOW_INDEXING.
  ...(ALLOW_INDEXING ? {} : { robots: { index: false, follow: false } }),
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
