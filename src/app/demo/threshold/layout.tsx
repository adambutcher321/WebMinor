import type { Metadata } from "next";
import localFont from "next/font/local";
import { BookingProvider } from "./BookingProvider";
import Rail from "./Rail";
import Nav from "./Nav";
import Footer from "./Footer";
import BookDrawer from "./BookDrawer";
import JoinFlow from "./JoinFlow";
import s from "./threshold.module.css";

const archivoWide = localFont({
  variable: "--font-archivo",
  src: [
    { path: "../../../fonts/Archivo-wdth.woff2", weight: "100 900", style: "normal" },
  ],
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const instrument = localFont({
  variable: "--font-instrument",
  src: [
    { path: "../../../fonts/InstrumentSans.woff2", weight: "400 700", style: "normal" },
  ],
  display: "swap",
});

export const metadata: Metadata = {
  title: { absolute: "Threshold — Strength and conditioning, coached | WebMinor Concept" },
  description:
    "A concept strength studio by WebMinor: cold dual-lit photography, a live timetable you can book into, and a membership slider that prices as you move it.",
  robots: { index: false, follow: false },
};

/* Booking state lives here so it survives navigation between the five pages.
   Rail, Nav and Footer wrap every page. */
export default function ThresholdLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${archivoWide.variable} ${instrument.variable} ${s.site}`}>
      <BookingProvider>
        <Rail />
        <Nav />
        {children}
        <Footer />
        <BookDrawer />
        <JoinFlow />
      </BookingProvider>
    </div>
  );
}
