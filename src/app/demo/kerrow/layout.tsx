import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';

/* One family throughout. Jost is drawn from the 1920s German geometrics, the
   same lettering that ended up on so many watch dials. */
const jost = localFont({
  variable: '--font-kerrow',
  src: [
    { path: '../../../fonts/Jost-300.woff2', weight: '300', style: 'normal' },
    { path: '../../../fonts/Jost-400.woff2', weight: '400', style: 'normal' },
    { path: '../../../fonts/Jost-500.woff2', weight: '500', style: 'normal' },
    { path: '../../../fonts/Jost-600.woff2', weight: '600', style: 'normal' },
  ],
  display: 'swap',
});

export const metadata: Metadata = {
  title: { absolute: 'Kerrow — Concept Demo | WebMinor' },
  description:
    'A concept watchmaker site designed and built by WebMinor: a skeleton chronograph that comes apart, piece by piece, as you scroll.',
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: '#080604' };

export default function KerrowLayout({ children }: { children: React.ReactNode }) {
  return <div className={jost.variable}>{children}</div>;
}
