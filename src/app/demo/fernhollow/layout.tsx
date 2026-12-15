import type { Metadata } from "next";
import localFont from "next/font/local";

const fraunces = localFont({
  variable: "--font-fraunces",
  src: [
    { path: "../../../fonts/Fraunces.woff2", weight: "400", style: "normal" },
    { path: "../../../fonts/Fraunces.woff2", weight: "500", style: "normal" },
    { path: "../../../fonts/Fraunces.woff2", weight: "600", style: "normal" },
    { path: "../../../fonts/Fraunces-Italic.woff2", weight: "400", style: "italic" },
    { path: "../../../fonts/Fraunces-Italic.woff2", weight: "500", style: "italic" },
    { path: "../../../fonts/Fraunces-Italic.woff2", weight: "600", style: "italic" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const inter = localFont({
  variable: "--font-inter-fh",
  src: [
    { path: "../../../fonts/Inter.woff2", weight: "100 900", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function FernhollowLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${fraunces.variable} ${inter.variable}`}>{children}</div>
  );
}
