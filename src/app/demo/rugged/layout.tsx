import type { Metadata } from "next";
import localFont from "next/font/local";

const inter = localFont({
  variable: "--font-inter-rugged",
  src: [
    { path: "../../../fonts/Inter.woff2", weight: "400", style: "normal" },
    { path: "../../../fonts/Inter.woff2", weight: "600", style: "normal" },
    { path: "../../../fonts/Inter.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rugged — Concept Demo | WebMinor",
  description:
    "A concept product site design by WebMinor for a rugged outdoor watch brand, showing the kind of premium, cinematic web design we can build for hardware and lifestyle brands.",
  robots: { index: false, follow: false },
};

export default function RuggedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className={inter.variable}>{children}</div>;
}
