'use client';

import { useEffect } from 'react';
import { useMediaQuery } from '../useClientEnv';

const near = (v: number, most: number) => Math.max(-most, Math.min(most, v));

/**
 * The page's small movements, kept in one place. It only ever sets attributes and
 * custom properties; kerrow.module.css decides what they do. Nothing is hidden
 * until this has run, and it never runs for visitors who ask for less movement.
 *
 *   data-reveal   gets data-seen the first time it comes into view
 *   data-drift    gets --p, 0 to 1, as it crosses the screen
 *   data-lamp     gets --lx and --ly, where the cursor is, eased
 *   data-press    leans towards the cursor and is lit from it (buttons)
 */
export default function Movement() {
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('[data-kerrow]');
    if (!root || calm) return;
    const all = (q: string) => [...root.querySelectorAll<HTMLElement>(q)];

    // Anything already on screen, or above it, is left alone rather than hidden and shown again.
    const reveals = all('[data-reveal]');
    reveals.forEach((el) => { if (el.getBoundingClientRect().top < window.innerHeight * 0.9) el.dataset.seen = 'true'; });
    root.dataset.motion = 'on';
    const seen = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      (e.target as HTMLElement).dataset.seen = 'true';
      seen.unobserve(e.target);
    }), { rootMargin: '0px 0px -5% 0px' });
    reveals.forEach((el) => seen.observe(el));

    const drifting = all('[data-drift]');
    let raf = 0;
    const drift = () => {
      raf = 0;
      drifting.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        el.style.setProperty('--p', ((window.innerHeight - r.top) / (window.innerHeight + r.height)).toFixed(4));
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(drift); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    drift();

    // Lamps and buttons follow a mouse. A finger has nothing to follow.
    let lamp: HTMLElement | null = null;
    let to = { x: 0.5, y: 0.5 };
    let at = { x: 0.5, y: 0.5 };
    let glow = 0;
    const follow = () => {
      glow = 0;
      if (!lamp) return;
      at = { x: at.x + (to.x - at.x) * 0.09, y: at.y + (to.y - at.y) * 0.09 };
      lamp.style.setProperty('--lx', at.x.toFixed(4));
      lamp.style.setProperty('--ly', at.y.toFixed(4));
      if (Math.abs(to.x - at.x) + Math.abs(to.y - at.y) > 0.002) glow = requestAnimationFrame(follow);
    };
    let button: HTMLElement | null = null;
    const letGo = () => { button?.style.removeProperty('--tx'); button?.style.removeProperty('--ty'); button = null; };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as Element;
      const pressed = target.closest<HTMLElement>('[data-press]');
      if (pressed !== button) letGo();
      if (pressed) {
        button = pressed;
        const r = pressed.getBoundingClientRect();
        const x = e.clientX - r.left;
        const y = e.clientY - r.top;
        pressed.style.setProperty('--mx', `${x.toFixed(1)}px`);
        pressed.style.setProperty('--my', `${y.toFixed(1)}px`);
        pressed.style.setProperty('--tx', `${near((x - r.width / 2) * 0.12, 9).toFixed(1)}px`);
        pressed.style.setProperty('--ty', `${near((y - r.height / 2) * 0.22, 6).toFixed(1)}px`);
      }
      const lit = target.closest<HTMLElement>('[data-lamp]');
      if (lit) {
        if (lit !== lamp) { lamp = lit; lit.dataset.lit = 'true'; }
        const r = lit.getBoundingClientRect();
        to = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
        if (!glow) glow = requestAnimationFrame(follow);
      }
    };
    root.addEventListener('pointermove', onMove, { passive: true });
    root.addEventListener('pointerleave', letGo);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(raf);
      cancelAnimationFrame(glow);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerleave', letGo);
      delete root.dataset.motion;
    };
  }, [calm]);

  return null;
}
