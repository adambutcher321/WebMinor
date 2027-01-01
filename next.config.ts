import type { NextConfig } from "next";

// news.google.com and its gstatic assets serve Google's Preferred Sources
// button (src/components/ui/PreferredSourceButton.tsx).
const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://news.google.com",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://*.gstatic.com https://*.googleusercontent.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "media-src 'self' blob:",
  "connect-src 'self' https://news.google.com",
  "frame-src https://www.google.com https://news.google.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');

// Location pages were cut from 60 to 8 on 2026-09-20; on 2026-09-24 Exeter
// was dropped and Looe, Newquay and Wadebridge added (Adam's areas list). Every retired address
// still resolves: a trade page for a kept town lands on that town, anything
// under a dropped town lands on the web design page.
const KEPT_TOWNS = 'saltash|plymouth|torpoint|callington|liskeard|tavistock|truro|looe|newquay|wadebridge';
const DROPPED_TOWNS = 'bristol|bath|taunton|torquay|bournemouth|poole|gloucester|swindon|cheltenham|exeter';

const nextConfig: NextConfig = {
  // The health-report PDF reads its fonts from disk at render time; tracing
  // can't see a path built with path.join, so ship the folder explicitly.
  outputFileTracingIncludes: {
    '/api/audit/report': ['./src/lib/pdf/fonts/**/*', './src/lib/pdf/assets/**/*'],
    // Everywhere the Direct Debit confirmation is made. The last line covers the
    // admin PDF button and the "email it again" action on the same page.
    ...Object.fromEntries(
      ['/api/direct-debit/confirmation', '/api/direct-debit/webhook', '/api/direct-debit/return', '/admin/direct-debits/**'].map((route) => [
        route,
        ['./src/lib/pdf/fonts/**/*', './src/lib/pdf/assets/w-mark.png', './src/lib/pdf/assets/direct-debit-logo.png'],
      ]),
    ),
  },
  // The Direct Debit pages open on every preview, so changes can be seen before
  // they go live. Without a Stripe key there, the last button sets nothing up.
  env: process.env.VERCEL_ENV === 'preview' ? { NEXT_PUBLIC_DIRECT_DEBIT: process.env.NEXT_PUBLIC_DIRECT_DEBIT || 'on' } : {},
  async redirects() {
    return [
      // The scroll-world homepage was built at /world before it became /.
      // A config redirect answers 308 at the edge; the old page.tsx that
      // called redirect() answered 307, which tells Google the move is temporary.
      { source: '/world', destination: '/', permanent: true },
      // The town pages' own share images live at /web-design/<town>/opengraph-image
      // (and twitter-image), so those two names are not old trade slugs.
      { source: `/web-design/:town(${KEPT_TOWNS})/:trade((?!opengraph-image|twitter-image).*)`, destination: '/web-design/:town', permanent: true },
      { source: `/web-design/:town(${DROPPED_TOWNS})`, destination: '/services/web-design', permanent: true },
      { source: `/web-design/:town(${DROPPED_TOWNS})/:trade`, destination: '/services/web-design', permanent: true },
    ];
  },
  async headers() {
    // Media under these paths never changes in place: a new version gets a new
    // filename. Without this Vercel serves /public with max-age=0.
    // /world/scrub-engine.js is deliberately left out — it is code and is edited in place.
    const immutable = [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }];
    return [
      { source: '/world/vid/:path*', headers: immutable },
      { source: '/world/:file(.*\\.webp)', headers: immutable },
      { source: '/images/:path*', headers: immutable },
      { source: '/pay/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }, { key: 'Cache-Control', value: 'private, no-store' }] },
      { source: '/admin/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex' }, { key: 'Cache-Control', value: 'private, no-store' }] },
      {
        source: '/(.*)',
        headers: [
          { key: 'Content-Security-Policy', value: csp },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
    ];
  },
};

export default nextConfig;
