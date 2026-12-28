'use client';

import { useEffect, useId, useRef, type CSSProperties, type FocusEvent } from 'react';
import Link from 'next/link';
import { ENQUIRY_PATH, HOME_PAGE_OFFER } from '@/data/offers';
import { WORDMARK } from './footer-wordmark';
import styles from './footer.module.css';

/* The last thing on every page: a solid cyan panel pinned to the bottom of the
   screen, uncovered as the footer sheet above it scrolls away. As it is
   uncovered the name opens out: the M slides away from the W and uncovers "eb",
   the r slides away from the M and uncovers "ino", driven by --p (0 → 1).
   Without JavaScript, or with reduced motion, the name is simply whole. */

/** Space left between letters while they are closed up, in wordmark units. */
const GAP = 60;

export default function FooterReveal() {
  const panelRef = useRef<HTMLDivElement>(null);
  const clip = useId();

  useEffect(() => {
    const panel = panelRef.current;
    const sheet = panel?.previousElementSibling;
    if (!panel || !sheet) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let frame = 0;
    const write = () => {
      frame = 0;
      const shown = (window.innerHeight - sheet.getBoundingClientRect().bottom) / Math.min(panel.offsetHeight, window.innerHeight);
      const t = Math.min(1, Math.max(0, (shown - 0.15) / 0.75));
      panel.style.setProperty('--p', (t * t * (3 - 2 * t)).toFixed(4));
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(write);
    };
    write();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
    };
  }, []);

  // The panel can hold keyboard focus while the sheet still covers it, and the
  // browser counts it as on screen, so it won't scroll there by itself.
  function uncover(e: FocusEvent<HTMLDivElement>) {
    if (e.target.matches(':focus-visible')) {
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    }
  }

  return (
    <div ref={panelRef} className={styles.panel} onFocus={uncover}>
      <div className={styles.offer}>
        <p className={styles.line}>See your website before you pay for it.</p>
        <p className={styles.about}>
          Websites for local businesses in Cornwall and Devon, from a one-person studio in Saltash.
        </p>
      </div>
      <div className={styles.actions}>
        <Link href={ENQUIRY_PATH} className={styles.cta}>{HOME_PAGE_OFFER.cta}</Link>
        <a href="tel:01752845258" className={styles.call}>Call 01752 845258</a>
      </div>
      <svg
        className={styles.wordmark}
        viewBox={`0 0 ${WORDMARK.width} ${WORDMARK.height}`}
        aria-hidden="true"
        style={{
          '--m': `${WORDMARK.mLeft - WORDMARK.wRight - GAP}px`,
          '--r': `${WORDMARK.rLeft - WORDMARK.mRight - GAP}px`,
        } as CSSProperties}
      >
        <clipPath id={`${clip}m`}>
          <rect width={WORDMARK.mLeft} height={WORDMARK.height} />
        </clipPath>
        <clipPath id={`${clip}r`}>
          <rect width={WORDMARK.rLeft} height={WORDMARK.height} />
        </clipPath>
        <path className={styles.web} d={WORDMARK.w} />
        {/* Each clip travels with its letter while the letters it uncovers are
            moved back by the same amount, so they stay put. */}
        <g className={styles.withM} clipPath={`url(#${clip}m)`}>
          <path className={`${styles.web} ${styles.againstM}`} d={WORDMARK.eb} />
        </g>
        <g className={`${styles.minor} ${styles.withM}`}>
          <path d={WORDMARK.m} />
          <g className={styles.withR} clipPath={`url(#${clip}r)`}>
            <path className={styles.againstR} d={WORDMARK.ino} />
          </g>
          <path className={styles.withR} d={WORDMARK.r} />
        </g>
      </svg>
    </div>
  );
}
