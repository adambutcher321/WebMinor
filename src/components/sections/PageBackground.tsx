'use client';

import { usePathname } from 'next/navigation';
import styles from './page-background.module.css';

/* The tunnel behind the work, trade, town and comparison pages.

   This was a 240-frame scrubbed sequence: 109MB of 4K JPEGs, all requested on
   arrival, drawn under two dark washes that hid most of it. It is one still now
   (about 100KB, less on a phone). The still grows slowly as the page is
   scrolled, so the page still flies down the tunnel. That movement is pure CSS
   and simply doesn't run where scroll timelines aren't supported. */

const OWN_GROUND = ['/pricing', '/contact', '/about', '/services', '/cookies', '/privacy', '/terms', '/blog', '/start', '/pay', '/admin'];

export function hasOwnGround(pathname: string | null): boolean {
  return (
    pathname?.startsWith('/launch') === true ||
    pathname?.startsWith('/demo') === true ||
    pathname === '/' ||
    // The health check is a tool: results read better on plain ground.
    pathname === '/free-website-review' ||
    OWN_GROUND.some((p) => pathname === p || pathname?.startsWith(p + '/'))
  );
}

export default function PageBackground() {
  const pathname = usePathname();
  if (hasOwnGround(pathname)) return null;

  return (
    <div className={styles.ground} aria-hidden="true">
      <picture>
        <source media="(max-width: 700px)" srcSet="/world/tunnel-m.webp" />
        {/* A plain img: it sits behind a dark wash, so one size per screen
            class is enough and the optimiser would only add a round trip. */}
        <img src="/world/tunnel.webp" alt="" decoding="async" fetchPriority="low" className={styles.still} />
      </picture>
      <div className={styles.wash} />
    </div>
  );
}
