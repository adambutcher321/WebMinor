import type { Metadata } from "next";
import localFont from "next/font/local";

const cormorant = localFont({
  variable: "--font-cormorant",
  src: [
    { path: "../../../fonts/CormorantGaramond.woff2", weight: "400", style: "normal" },
    { path: "../../../fonts/CormorantGaramond.woff2", weight: "500", style: "normal" },
    { path: "../../../fonts/CormorantGaramond.woff2", weight: "600", style: "normal" },
    { path: "../../../fonts/CormorantGaramond-Italic.woff2", weight: "400", style: "italic" },
    { path: "../../../fonts/CormorantGaramond-Italic.woff2", weight: "500", style: "italic" },
    { path: "../../../fonts/CormorantGaramond-Italic.woff2", weight: "600", style: "italic" },
  ],
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const manrope = localFont({
  variable: "--font-manrope",
  src: [
    { path: "../../../fonts/Manrope.woff2", weight: "200 800", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function MindfulLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${cormorant.variable} ${manrope.variable}`}>
      {children}
    </div>
  );
}
