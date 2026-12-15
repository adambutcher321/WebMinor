import type { Metadata } from 'next';
import localFont from 'next/font/local';

/*
  One geometric grotesque doing display, headline and interface, with a mono
  reserved for the technical voice: the callouts, the specification strip and
  the eyebrow. That split is the brand — the product is quiet and the only
  thing that speaks in a technical register is the engineering.

  The wordmark alone is set in Technopollas, a wide techno face with sliced
  strokes, supplied by Adam. It is loaded only for the five letters of LUCID:
  the rest of the page stays in the grotesque so the logo is the one place
  the brand raises its voice.
*/
const wordmark = localFont({
  src: './fonts/Technopollas.otf',
  variable: '--font-lucid-wordmark',
  display: 'swap',
  preload: true,
});

const manrope = localFont({
  variable: '--font-lucid-ui',
  src: [
    { path: '../../../fonts/Manrope.woff2', weight: '400', style: 'normal' },
    { path: '../../../fonts/Manrope.woff2', weight: '500', style: 'normal' },
    { path: '../../../fonts/Manrope.woff2', weight: '600', style: 'normal' },
    { path: '../../../fonts/Manrope.woff2', weight: '800', style: 'normal' },
  ],
  display: 'swap',
});

const plexMono = localFont({
  variable: '--font-lucid-mono',
  src: [
    { path: '../../../fonts/IBMPlexMono-400.woff2', weight: '400', style: 'normal' },
    { path: '../../../fonts/IBMPlexMono-500.woff2', weight: '500', style: 'normal' },
    { path: '../../../fonts/IBMPlexMono-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
});

export const metadata: Metadata = {
  title: { absolute: 'Lucid — Concept Demo | WebMinor' },
  description:
    'A concept spatial-computing product site designed and built by WebMinor, showing the kind of premium product launch page we can build.',
  robots: { index: false, follow: false },
};

export default function LucidLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${manrope.variable} ${plexMono.variable} ${wordmark.variable}`}>{children}</div>;
}
