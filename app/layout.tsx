import type { Metadata, Viewport } from "next";
import { site } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.title} — ${site.positioning}`,
    template: `%s — ${site.title}`,
  },
  description: site.description,
  applicationName: site.title,
  authors: [{ name: site.name, url: site.github }],
  creator: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    title: `${site.title} — ${site.positioning}`,
    description: site.description,
    url: "/",
    siteName: site.title,
    locale: "zh_CN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.title} — ${site.positioning}`,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#EDF0F3",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}