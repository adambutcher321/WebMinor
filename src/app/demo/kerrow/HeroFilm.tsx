'use client';

import { useEffect, useRef } from 'react';
import { useMediaQuery } from '../useClientEnv';
import { openFramePack } from './framePack';
import s from './kerrow.module.css';

const CHAPTERS = [
  {
    from: 0.17, to: 0.42,
    title: 'First, the case.',
    body: 'The strap slides off its bars, the crown and both pushers draw out, and the sapphire lifts clear. The case is one solid piece of rose gold.',
  },
  {
    from: 0.47, to: 0.7,
    title: 'Then the movement.',
    body: 'Four bridges hold eight wheels. Every one is cut away until only the metal doing the work is left, so you can watch the time being made.',
  },
  {
    from: 0.76, to: 2,
    title: 'Last, the hands.',
    body: 'Three counters, twelve applied markers and one dial ring. Scroll back up and it all goes home again, in the order a watchmaker would fit it.',
  },
];

const clamp = (x: number) => Math.min(1, Math.max(0, x));
const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };
/** 1 while t is inside the window, easing in and out over `edge`. */
const during = (t: number, from: number, to: number, edge = 0.045) =>
  Math.min(smooth((t - from) / edge), smooth((to - t) / edge));

/** How long the film takes when it is played rather than scrolled. */
const PLAY_SECONDS = 11;

export default function HeroFilm() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const tall = useMediaQuery('(max-aspect-ratio: 4/5)');
  const still = useMediaQuery('(prefers-reduced-motion: reduce)');

  useEffect(() => {
    const el = section.current;
    const cv = canvas.current;
    if (!el || !cv || still) return;

    const frames = tall ? 110 : 132;
    // The wide film comes in two sizes. The larger is for screens that can show it.
    const across = ((window.innerHeight * 16) / 9) * window.devicePixelRatio;
    const file = tall ? 'film-tall' : across > 1900 ? 'film-wide-large' : 'film-wide';
    const pack = openFramePack(`/demo/kerrow/${file}.bin`, cv, () => { el.dataset.film = 'ready'; });
    let goal = 0;
    let at = -1;
    let last = 0;
    let raf = 0;

    const measure = () => {
      const travel = el.offsetHeight - window.innerHeight;
      // The last few per cent of the scroll hold the finished picture still.
      goal = travel > 0 ? clamp(-el.getBoundingClientRect().top / travel / 0.95) : 0;
      if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Arriving part-way down the page should not play the film to get there.
      at = at < 0 ? goal : at + (goal - at) * (1 - Math.exp(-dt * 10));
      if (Math.abs(goal - at) < 0.0004) at = goal;
      const frame = Math.round(at * (frames - 1));
      pack.show(frame);
      el.dataset.moving = String(frame > 0);
      const set = (k: string, v: number) => el.style.setProperty(k, v.toFixed(3));
      set('--intro', 1 - smooth((at - 0.03) / 0.08));
      set('--name', 1 - smooth((at - 0.06) / 0.2));
      set('--aside', smooth(at / 0.6));
      CHAPTERS.forEach((c, i) => set(`--c${i}`, during(at, c.from, c.to)));
      raf = at === goal ? 0 : requestAnimationFrame(tick);
    };

    window.addEventListener('scroll', measure, { passive: true });
    window.addEventListener('resize', measure);
    measure();
    return () => {
      window.removeEventListener('scroll', measure);
      window.removeEventListener('resize', measure);
      if (raf) cancelAnimationFrame(raf);
      pack.destroy();
      delete el.dataset.film;
    };
  }, [tall, still]);

  /* Scrolls the page through the film at a steady pace. It is still the visitor's
     page: the first touch, wheel or key press hands it straight back. */
  const play = () => {
    const el = section.current;
    if (!el) return;
    if (still) { document.getElementById('kerrow-parts')?.scrollIntoView(); return; }
    const from = window.scrollY;
    const to = el.offsetTop + (el.offsetHeight - window.innerHeight) * 0.97;
    const began = performance.now();
    let raf = 0;
    const events = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;
    const stop = () => { cancelAnimationFrame(raf); events.forEach((e) => window.removeEventListener(e, stop)); };
    const step = (now: number) => {
      const t = clamp((now - began) / 1000 / PLAY_SECONDS);
      // Gentle at both ends, level in between.
      const eased = t < 0.1 ? (t * t) / 0.18 : t > 0.9 ? 1 - ((1 - t) * (1 - t)) / 0.18 : (t - 0.05) / 0.9;
      window.scrollTo({ top: from + (to - from) * eased, behavior: 'instant' });
      if (t < 1) raf = requestAnimationFrame(step); else stop();
    };
    events.forEach((e) => window.addEventListener(e, stop, { passive: true }));
    raf = requestAnimationFrame(step);
  };

  return (
    <>
      <section className={s.film} ref={section} id="calibre" data-section>
        <div className={s.stage}>
          <picture>
            <source media="(max-aspect-ratio: 4/5)" srcSet="/demo/kerrow/smoke-tall.webp" />
            <img className={s.layer} src="/demo/kerrow/smoke-wide.webp" alt="" />
          </picture>
          {/* In two halves, either side of the watch, so no letter is ever behind it. */}
          <h1 className={s.name} aria-label="Kerrow"><span aria-hidden="true">Ker</span><span aria-hidden="true">row</span></h1>
          <div className={s.watch}>
            <canvas ref={canvas} className={s.layer} aria-hidden="true" />
            <picture>
              <source media="(max-aspect-ratio: 4/5)" srcSet="/demo/kerrow/hero-tall.webp" />
              <img
                className={`${s.layer} ${s.heroStill}`}
                src="/demo/kerrow/hero-wide.webp"
                alt="The Kerrow Tamar, a rose gold skeleton chronograph on a dark brown leather strap"
                fetchPriority="high"
              />
            </picture>
          </div>

          <div className={s.intro}>
            <p className={s.sayLeft}>A chronograph with nothing left to hide.</p>
            <p className={s.sayRight}>Built by hand, and happy to be taken apart.</p>
            <ul className={s.specs}>
              <li><b>8</b><span>wheels in the train</span></li>
              <li><b>60 h</b><span>power reserve</span></li>
            </ul>
            <button type="button" className={s.enter} onClick={play}>Watch it come apart</button>
          </div>

          {CHAPTERS.map((c, i) => (
            <div key={c.title} className={s.chapter} style={{ '--on': `var(--c${i}, 0)` } as React.CSSProperties}>
              <h2>{c.title}</h2>
              <p>{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Shown in place of the film when a visitor has asked for less movement. */}
      <section className={s.partsStill} id="kerrow-parts" aria-label="The Tamar taken apart">
        <img src="/demo/kerrow/apart.webp" alt="The Tamar taken apart into its strap, case, movement, dial, hands and crystal" loading="lazy" />
        <div>
          {CHAPTERS.map((c) => (
            <div key={c.title}><h2>{c.title}</h2><p>{c.body}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}
