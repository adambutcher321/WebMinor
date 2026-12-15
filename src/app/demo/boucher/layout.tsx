import type { Metadata } from "next";
import localFont from "next/font/local";
import { CartProvider } from "./CartProvider";

const montserrat = localFont({
  variable: "--font-montserrat",
  src: [
    { path: "../../../fonts/Montserrat.woff2", weight: "500", style: "normal" },
    { path: "../../../fonts/Montserrat.woff2", weight: "600", style: "normal" },
    { path: "../../../fonts/Montserrat.woff2", weight: "700", style: "normal" },
  ],
  display: "swap",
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

/* The basket lives here so it survives navigation between the four pages. */
export default function BoucherLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${montserrat.variable} ${manrope.variable}`}>
      <CartProvider>{children}</CartProvider>
    </div>
  );
}
