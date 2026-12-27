'use client';

import { useEffect, useRef, useState } from 'react';
import { useMediaQuery } from '../useClientEnv';
import { chooseMetal, METALS } from './choice';
import { openFramePack, type FramePack } from './framePack';
import { frameAt, SWAY } from './turning';
import s from './kerrow.module.css';

/** There and back again. */
const SECONDS_PER_SWAY = 11;
/** How each watch arrives: from its back, round to the front. */
const ARRIVE_FROM = -170;
const ARRIVE_SECONDS = 2.1;
/** Past this the film is not going to be here in time, so the still picture is shown instead. */
const PATIENCE_MS = 1200;

/** Keeps an angle between -180 and 180. */
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

/** The same watch in three metals, turning together. Take hold of one and all three follow it. */
export default function Collection() {
  const list = useRef<HTMLUListElement>(null);
  const packs = useRef(new Map<string, FramePack>());
  const seen = useRef(new Set<string>());
  const held = useRef(false);
  const arrivals = useRef(new Map<string, { seen: number; began: number }>());
  const grip = useRef<{ x: number; angle: number; width: number } | null>(null);
  const [angle, setAngle] = useState(0);
  const calm = useMediaQuery('(prefers-reduced-motion: reduce)');

  const turnTo = (a: number) => {
    const to = Math.round(wrap(a));
    list.current?.querySelectorAll<HTMLElement>('[data-watch]').forEach((li) => {
      const pack = packs.current.get(li.dataset.watch!);
      if (!pack || !seen.current.has(li.dataset.watch!)) return;
      pack.show(frameAt(to));
      li.dataset.arrived = 'true';
      if (pack.has(frameAt(to))) li.dataset.film = 'ready';
    });
    setAngle(to);
  };

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const open = packs.current;
    const visible = seen.current;
    const arrived = arrivals.current;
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
      items.forEach((li, i) => {
        const id = li.dataset.watch!;
        const pack = open.get(id);
        if (!visible.has(id) || !pack) return;
        const here = arrived.get(id) ?? { seen: now, began: 0 };
        arrived.set(id, here);
        if (!here.began) {
          const wait = now - here.seen - i * 160;
          if (wait < 0) return;
          const loaded = pack.has(frameAt(0));
          if (!loaded && wait < PATIENCE_MS) return;
          here.began = loaded ? now : -1;
          li.dataset.arrived = 'true';
        }
        const t = here.began < 0 ? 1 : Math.min(1, (now - here.began) / 1000 / ARRIVE_SECONDS);
        pack.show(frameAt(wrap(a + ARRIVE_FROM * (1 - t) ** 3)));
        if (pack.has(frameAt(0))) li.dataset.film = 'ready';
      });
      setAngle(a);
      raf = requestAnimationFrame(sway);
    };
    const near = new IntersectionObserver((es) => es.forEach((e) => {
      const li = e.target as HTMLElement;
      const id = li.dataset.watch!;
      const canvas = li.querySelector('canvas');
      if (!e.isIntersecting || open.has(id) || !canvas) return;
      const pack = openFramePack(`/demo/kerrow/turn-${id}.bin`, canvas, undefined, true);
      pack.show(frameAt(0));
      open.set(id, pack);
    }), { rootMargin: '60% 0px' });
    const watching = new IntersectionObserver((es) => {
      es.forEach((e) => {
        const id = (e.target as HTMLElement).dataset.watch!;
        if (e.isIntersecting) visible.add(id); else visible.delete(id);
      });
      if (calm) items.forEach((li) => { li.dataset.arrived = 'true'; });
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
      arrived.clear();
      items.forEach((li) => { delete li.dataset.film; delete li.dataset.arrived; });
    };
  }, [calm]);

  return (
    <ul ref={list}>
      {METALS.map((w) => (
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
          <div className={s.priced}>
            <p className={s.price}>{w.price}</p>
            <a href="#contact" className={s.ghost} data-press onClick={() => chooseMetal(w.id)} aria-label={`See the ${w.name}: book a viewing`}><span>See this one</span></a>
          </div>
        </li>
      ))}
    </ul>
  );
}
