'use client';

import { useEffect, useRef } from 'react';
import { useMediaQuery } from '../useClientEnv';
import s from './kerrow.module.css';

const MOTES = 46;

/** Specks drifting through the studio light. Drawn small, and only while they are on screen. */
export default function Dust() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext('2d');
    if (!cv || !ctx || calm) return;
    let w = 0;
    let h = 0;
    const size = () => { w = cv.width = cv.clientWidth; h = cv.height = cv.clientHeight; };
    size();
    const motes = Array.from({ length: MOTES }, () => ({
      x: Math.random(), y: Math.random(), r: 0.5 + Math.random() ** 3 * 1.9,
      rise: 0.006 + Math.random() * 0.016, sway: Math.random() * 6.3, blink: 0.3 + Math.random() * 0.9,
    }));
    let raf = 0;
    let last = 0;
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fbdcae';
      for (const m of motes) {
        m.y -= m.rise * dt;
        m.sway += dt * m.blink;
        if (m.y < -0.02) { m.y = 1.02; m.x = Math.random(); }
        // Brightest in the middle of the picture, where the light is.
        const lit = Math.max(0, 1 - Math.hypot((m.x - 0.5) * 1.7, (m.y - 0.45) * 1.7));
        ctx.globalAlpha = lit * (0.35 + 0.45 * Math.sin(m.sway * 1.7) ** 2);
        ctx.beginPath();
        ctx.arc((m.x + Math.sin(m.sway) * 0.008) * w, m.y * h, m.r, 0, 6.3);
        ctx.fill();
      }
      raf = requestAnimationFrame(draw);
    };
    const on = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) { last = performance.now(); raf = requestAnimationFrame(draw); }
    });
    on.observe(cv);
    window.addEventListener('resize', size);
    return () => { on.disconnect(); cancelAnimationFrame(raf); window.removeEventListener('resize', size); };
  }, [calm]);

  return <canvas ref={canvas} className={s.dust} aria-hidden="true" />;
}
