'use client';

import { useEffect, useRef } from 'react';
import { METALS, type Metal } from './choice';
import { handsAt, secondsRound } from './clock';
import SHAPE from './hands.json';
import s from './kerrow.module.css';

const HANDS = ['hour', 'minute', 'second'] as const;
/** Ten past ten, as watches are always photographed. */
const POSED = 10 * 60 + 8;

/**
 * The watch from the front with working hands. The case and each hand are separate
 * pictures of the same model (scripts/kerrow-watch/hands.py), so the hands can turn.
 * Without `at` it keeps the visitor's own time; with it, the hands wind to that
 * many minutes past midnight.
 */
export default function LiveWatch({ metal, at, alt, every = false }: {
  metal: Metal;
  at?: number;
  alt: string;
  /** Hold all three metals ready, so that changing between them is instant. */
  every?: boolean;
}) {
  const root = useRef<HTMLDivElement>(null);
  const live = at === undefined;

  useEffect(() => {
    const el = root.current;
    if (!el || !live) return;
    const now = secondsRound(new Date());
    // CSS turns the hands from here (see .keeping); these say how far round to begin.
    el.style.setProperty('--since', `${-now}s`);
    el.style.setProperty('--hour', String(now / 120));
    el.style.setProperty('--minute', String(now / 10));
    el.style.setProperty('--second', String((now % 60) * 6));
    el.dataset.keeping = 'true';
    return () => { delete el.dataset.keeping; };
  }, [live]);

  const set = handsAt(at ?? POSED);
  return (
    <div
      ref={root}
      className={s.live}
      role="img"
      aria-label={alt}
      style={{ aspectRatio: `${SHAPE.width} / ${SHAPE.height}`, ...(live ? {} : { '--hour': set.hour, '--minute': set.minute, '--second': set.second }) } as React.CSSProperties}
    >
      {METALS.filter((m) => every || m.id === metal).map((m) => (
        <div key={m.id} className={s.metal} data-on={m.id === metal}>
          <img src={`/demo/kerrow/face-${m.id}.webp`} alt="" loading="lazy" draggable={false} />
          {!live && <span className={s.veil} />}
          {HANDS.map((h) => {
            const p = SHAPE.hands[h];
            return (
              <img
                key={h}
                className={s.hand}
                data-hand={h}
                src={`/demo/kerrow/${h}-${m.id}.webp`}
                alt=""
                loading="lazy"
                draggable={false}
                style={{ left: `${p.left}%`, top: `${p.top}%`, width: `${p.width}%`, height: `${p.height}%`, transformOrigin: `${p.pinX}% ${p.pinY}%` }}
              />
            );
          })}
        </div>
      ))}
    </div>
  );
}
