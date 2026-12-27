'use client';

import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../useClientEnv';
import { openFramePack, type FramePack } from './framePack';
import { frameAt, SWAY } from './turning';
import s from './kerrow.module.css';

/** There and back again. */
const SECONDS_PER_SWAY = 11;

/** A watch that turns gently from side to side while it is on screen, until the visitor takes hold of it. */
export default function Turntable({ id, label, still }: { id: string; label: string; still: string }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const pack = useRef<FramePack | null>(null);
  const held = useRef(false);
  const [angle, setAngle] = useState(0);
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const el = box.current;
    const cv = canvas.current;
    if (!el || !cv) return;
    let raf = 0;
    let last = 0;
    let clock = 0;
    const spin = (now: number) => {
      clock += Math.min(0.05, (now - last) / 1000);
      last = now;
      if (held.current) { raf = 0; return; }
      const a = Math.round(SWAY * Math.sin((clock / SECONDS_PER_SWAY) * Math.PI * 2));
      pack.current?.show(frameAt(a));
      setAngle(a);
      raf = requestAnimationFrame(spin);
    };
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !pack.current) {
        pack.current = openFramePack(`/demo/kerrow/${id}.bin`, cv, () => { el.dataset.film = 'ready'; });
        pack.current.show(frameAt(0));
      }
    }, { rootMargin: '60% 0px' });
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (e.isIntersecting && !calm && !held.current) { last = performance.now(); raf = requestAnimationFrame(spin); }
    }, { threshold: 0.35 });
    near.observe(el);
    seen.observe(el);
    return () => {
      near.disconnect();
      seen.disconnect();
      cancelAnimationFrame(raf);
      pack.current?.destroy();
      pack.current = null;
      delete el.dataset.film;
    };
  }, [id, calm]);

  return (
    <div className={s.turntable} ref={box}>
      <img src={still} alt={`${label}, seen from the front`} loading="lazy" />
      <canvas ref={canvas} aria-hidden="true" />
      <input
        type="range"
        min={-180}
        max={180}
        value={angle}
        aria-label={`Turn the ${label}`}
        aria-valuetext={`${angle} degrees`}
        onPointerDown={() => { held.current = true; }}
        onChange={(e) => {
          held.current = true;
          const a = Number(e.target.value);
          setAngle(a);
          pack.current?.show(frameAt(a));
        }}
      />
    </div>
  );
}
