import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import PageBackground from "@/components/sections/PageBackground";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppButton from "@/components/layout/WhatsAppButton";
import ScrollAnimations from "@/components/sections/ScrollAnimations";
import { OrganizationSchema, WebSiteSchema } from "@/components/seo/JsonLd";
import FirstTouch from "@/components/analytics/FirstTouch";
import { Analytics } from "@vercel/analytics/next";

/*
  One family, doing every job (webminor-bar.md §1). Adam ruled on 2026-08-23 that
  the bar wins over the three-family system, so Sora, Inter and Space Mono are
  gone and Space Grotesk does display, body, nav and micro-labels alike,
  differentiated by size, weight and tracking only.

  Space Grotesk rather than a neutral grotesque because it is the proportional
  sibling of the Space Mono the site already spoke in: the wide-tracked
  micro-label voice survives the collapse, and it has enough character at 56px to
  carry a display statement without a second face propping it up.

  The three old variable names are kept as aliases so ~350 existing utility
  usages across 13 routes keep resolving. They all point at the one font now — a
  font-family census reads a single family, which is what the mechanism checks.
*/
const spaceGrotesk = localFont({
  variable: "--font-display",
  src: [
    { path: "../fonts/SpaceGrotesk.woff2", weight: "400", style: "normal" },
    { path: "../fonts/SpaceGrotesk.woff2", weight: "500", style: "normal" },
    { path: "../fonts/SpaceGrotesk.woff2", weight: "600", style: "normal" },
    { path: "../fonts/SpaceGrotesk.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Free Website Design in Cornwall & Devon | WebMinor",
    template: "%s | WebMinor",
  },
  description:
    "See your new website before you pay for it. Then it's £50 a month plus VAT, with no design fee. Web design for Cornwall and Devon from a one-person studio in Saltash.",
  metadataBase: new URL("https://www.webminor.co.uk"),
  // "./" resolves against each route's own path, so every page inherits a
  // self-referencing canonical without having to declare one.
  alternates: {
    canonical: "./",
    // The blog's RSS feed, announced on every page so readers find it anywhere.
    types: { "application/rss+xml": [{ url: "/feed.xml", title: "WebMinor blog" }] },
  },
  openGraph: {
    type: "website",
    locale: "en_GB",
    url: "https://www.webminor.co.uk",
    siteName: "WebMinor",
    title: "WebMinor: see your new website before you pay for it",
    description:
      "Your home page designed first and sent as a private link. Then it's £50 a month plus VAT, with no design fee. A one-person studio in Saltash, Cornwall.",
    images: [
      {
        url: "/images/og-default.jpg",
        width: 1200,
        height: 630,
        alt: "WebMinor: see your new website before you pay for it",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "WebMinor: see your new website before you pay for it",
    description:
      "Your home page designed first and sent as a private link. Then it's £50 a month plus VAT, with no design fee. A one-person studio in Saltash, Cornwall.",
    images: ["/images/og-default.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} dark h-full antialiased bg-[#0B0D10]`}
    >
      <body className="min-h-full flex flex-col bg-[#0B0D10] text-[#F5F7FA] font-[family-name:var(--font-display)] overflow-x-hidden">
        <OrganizationSchema />
        <WebSiteSchema />
        <FirstTouch />
        <PageBackground />
        <Header />
        <div className="relative z-10 flex flex-col min-h-full">
          {children}
          <Footer />
        </div>
        <WhatsAppButton />
        <ScrollAnimations />
        {/* Cookieless page views, including visits referred by ChatGPT, Perplexity and Gemini */}
        <Analytics />
      </body>
    </html>
  );
}
