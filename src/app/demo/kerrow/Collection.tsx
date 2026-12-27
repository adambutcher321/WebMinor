'use client';

import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../useClientEnv';
import { openFramePack, type FramePack } from './framePack';
import { frameAt, SWAY } from './turning';
import s from './kerrow.module.css';

const WATCHES = [
  { id: 'rose', name: 'Tamar Rose', made: 'Rose gold, brown alligator', price: '£24,800' },
  { id: 'steel', name: 'Tamar Steel', made: 'Polished steel, midnight alligator', price: '£14,200' },
  { id: 'noir', name: 'Tamar Noir', made: 'Black steel, rose gold hands', price: '£16,900' },
];

/** There and back again. */
const SECONDS_PER_SWAY = 11;

/** Keeps an angle between -180 and 180. */
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

/** The same watch in three metals, turning together. Take hold of one and all three follow it. */
export default function Collection() {
  const list = useRef<HTMLUListElement>(null);
  const packs = useRef(new Map<string, FramePack>());
  const seen = useRef(new Set<string>());
  const held = useRef(false);
  const grip = useRef<{ x: number; angle: number; width: number } | null>(null);
  const [angle, setAngle] = useState(0);
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');

  const turnTo = (a: number) => {
    const to = Math.round(wrap(a));
    seen.current.forEach((id) => packs.current.get(id)?.show(frameAt(to)));
    setAngle(to);
  };

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const open = packs.current;
    const visible = seen.current;
    const items = [...el.children] as HTMLElement[];
    let raf = 0;
    let last = 0;
    let clock = 0;
    const sway = (now: number) => {
      raf = 0;
      if (held.current || !visible.size) return;
      clock += Math.min(0.05, (now - last) / 1000);
      last = now;
      const a = Math.round(SWAY * Math.sin((clock / SECONDS_PER_SWAY) * Math.PI * 2));
      visible.forEach((id) => open.get(id)?.show(frameAt(a)));
      setAngle(a);
      raf = requestAnimationFrame(sway);
    };
    const near = new IntersectionObserver((es) => es.forEach((e) => {
      const li = e.target as HTMLElement;
      const id = li.dataset.watch!;
      const canvas = li.querySelector('canvas');
      if (!e.isIntersecting || open.has(id) || !canvas) return;
      const pack = openFramePack(`/demo/kerrow/turn-${id}.bin`, canvas, () => { li.dataset.film = 'ready'; }, true);
      pack.show(frameAt(0));
      open.set(id, pack);
    }), { rootMargin: '60% 0px' });
    const watching = new IntersectionObserver((es) => {
      es.forEach((e) => {
        const id = (e.target as HTMLElement).dataset.watch!;
        if (e.isIntersecting) visible.add(id); else visible.delete(id);
      });
      if (visible.size && !raf && !calm && !held.current) { last = performance.now(); raf = requestAnimationFrame(sway); }
    }, { threshold: 0.2 });
    items.forEach((li) => { near.observe(li); watching.observe(li); });
    return () => {
      near.disconnect();
      watching.disconnect();
      cancelAnimationFrame(raf);
      open.forEach((p) => p.destroy());
      open.clear();
      visible.clear();
      items.forEach((li) => { delete li.dataset.film; });
    };
  }, [calm]);

  return (
    <ul ref={list}>
      {WATCHES.map((w) => (
        <li key={w.id} data-watch={w.id}>
          <div
            className={s.turntable}
            onPointerDown={(e) => {
              if (e.button) return;
              held.current = true;
              grip.current = { x: e.clientX, angle, width: e.currentTarget.clientWidth };
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              const g = grip.current;
              // Across the watch and back is one full turn.
              if (g) turnTo(g.angle + ((e.clientX - g.x) / g.width) * 200);
            }}
            onPointerUp={() => { grip.current = null; }}
            onPointerCancel={() => { grip.current = null; }}
          >
            <img src={`/demo/kerrow/turn-${w.id}.webp`} alt={`${w.name}, seen from the front`} draggable={false} loading="lazy" />
            <canvas aria-hidden="true" />
            <input
              type="range"
              min={-180}
              max={180}
              step={2}
              value={angle}
              aria-label={`Turn the ${w.name}`}
              aria-valuetext={`${angle} degrees`}
              onChange={(e) => { held.current = true; turnTo(Number(e.target.value)); }}
            />
          </div>
          <h3>{w.name}</h3>
          <p>{w.made}</p>
          <p className={s.price}>{w.price}</p>
        </li>
      ))}
    </ul>
  );
}
