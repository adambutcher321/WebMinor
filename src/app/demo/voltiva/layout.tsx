import type { Metadata } from "next";
import localFont from "next/font/local";

/*
  Two families, exactly as the Voltiva brand sheet specifies: Montserrat Bold for
  headings, Inter Regular for body (voltiva-design-system.md §2).
*/
const montserrat = localFont({
  variable: "--font-montserrat",
  src: [
    { path: "../../../fonts/Montserrat.woff2", weight: "600", style: "normal" },
    { path: "../../../fonts/Montserrat.woff2", weight: "700", style: "normal" },
    { path: "../../../fonts/Montserrat.woff2", weight: "800", style: "normal" },
  ],
  display: "swap",
});

const inter = localFont({
  variable: "--font-inter-vt",
  src: [
    { path: "../../../fonts/Inter.woff2", weight: "100 900", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function VoltivaLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${montserrat.variable} ${inter.variable}`}>{children}</div>
  );
}
