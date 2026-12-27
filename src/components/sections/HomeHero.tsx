'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { HOME_PAGE_OFFER, ENQUIRY_PATH } from '@/data/offers';
import styles from './home-hero.module.css';

/* The opening screen: the promise, the price, two buttons and three real client
   sites, hung in Mission Control in front of the scroll-world's first scene.

   Scrolling hands over to the flight rather than cutting to it. HomeHero writes
   two numbers on itself, --p (0 to 1 over the first 0.9 screens of scroll) and
   --e (the same, eased in): the words clear first, the lights come up on the
   scene behind, and the sites accelerate past the camera on either side while
   the engine's own camera starts its dive. It is real server-rendered HTML, so
   the page's h1, price and links don't wait for the engine. */

const TRAVEL = 0.9; // screens of scroll over which the sites fly past

const SITES = [
  {
    key: 'back',
    href: '/case-studies/eye-love-frames',
    name: 'Eye Love Frames, Saltash',
    src: '/work/eye-love-frames/home-desktop.webp',
    sizes: '(max-width: 860px) 60vw, 34vw',
  },
  {
    key: 'low',
    href: '/case-studies/artisan-seamstress',
    name: 'The Artisan Seamstress, Wembury',
    src: '/work/artisan-seamstress/home-desktop.webp',
    sizes: '(max-width: 860px) 60vw, 34vw',
  },
  {
    key: 'front',
    href: '/case-studies/sw-food-waste',
    name: 'SW Food Waste Collection, Plymouth',
    src: '/work/sw-food-waste/home-desktop.webp',
    sizes: '(max-width: 860px) 84vw, 42vw',
  },
] as const;

export default function HomeHero() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let frame = 0;
    let last = 0;
    let shown = -1;
    let px = 0;
    let py = 0;
    let tx = 0;
    let ty = 0;

    const target = () => Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * TRAVEL)));

    const tick = (now?: number) => {
      frame = 0;
      // Timed, so the glide is the same on a 60Hz screen and a 120Hz one.
      const dt = now && last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      const ease = (seconds: number) => 1 - Math.exp(-dt / seconds);
      const want = target();
      // Ease towards the scroll position, as the engine does with its video, so
      // a wheel's steps read as one movement. First write lands directly.
      const next = shown < 0 || reduce ? want : shown + (want - shown) * ease(0.067);
      shown = Math.abs(want - next) < 0.0008 ? want : next;
      px += (tx - px) * ease(0.2);
      py += (ty - py) * ease(0.2);
      const moving = Math.abs(tx - px) > 0.002 || Math.abs(ty - py) > 0.002;

      root.style.setProperty('--p', shown.toFixed(4));
      root.style.setProperty('--e', Math.pow(shown, 1.9).toFixed(4));
      root.style.setProperty('--px', px.toFixed(3));
      root.style.setProperty('--py', py.toFixed(3));
      root.toggleAttribute('data-leaving', shown > 0.3);
      root.toggleAttribute('data-gone', shown >= 1);
      const again = shown !== want || (moving && shown < 1);
      last = again && now ? now : 0;
      if (again) frame = requestAnimationFrame(tick);
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    // The sites lean very slightly with the pointer, as if they have depth.
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || shown >= 1) return;
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
      queue();
    };

    tick();
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    if (!reduce) window.addEventListener('pointermove', onPointer, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      window.removeEventListener('pointermove', onPointer);
    };
  }, []);

  return (
    <section ref={rootRef} className={styles.hero} data-home-hero="" aria-labelledby="home-hero-title">
      <div className={styles.dim} aria-hidden="true" />

      <div className={styles.copy}>
        <p className={styles.eyebrow}>Web design in Saltash, Cornwall</p>
        <h1 id="home-hero-title" className={styles.title}>
          See your new website before you pay for it.
        </h1>
        <p className={styles.lede}>
          I design your home page first and send you a private link. If it isn&rsquo;t for you,
          you&rsquo;ve paid nothing. If it is, it&rsquo;s <strong>£50 a month + VAT</strong>, with no
          design fee and no long contract.
        </p>
        <div className={styles.actions}>
          <Link href={ENQUIRY_PATH} className={styles.primary}>
            {HOME_PAGE_OFFER.cta}
          </Link>
          <Link href="/case-studies" className={styles.ghost}>
            See sites I&rsquo;ve built
          </Link>
        </div>
        <Link href="/about" className={styles.who}>
          <Image
            src="/about/adam-portrait-poster.webp"
            alt=""
            width={56}
            height={56}
            className={styles.face}
          />
          <span>
            <strong>Adam Butcher</strong>
            <span>I design it, build it and answer the phone.</span>
          </span>
        </Link>
      </div>

      <div className={styles.stage}>
        <div className={styles.rig}>
          {SITES.map((site) => (
            <Link
              key={site.key}
              href={site.href}
              className={`${styles.site} ${styles[site.key]}`}
              aria-label={`${site.name}: read the case study`}
            >
              <span className={styles.glass}>
                <Image src={site.src} alt="" fill loading="eager" sizes={site.sizes} />
              </span>
            </Link>
          ))}
          <span className={`${styles.site} ${styles.phone}`} aria-hidden="true">
            <span className={styles.glass}>
              <Image
                src="/work/sw-food-waste/home-mobile.webp"
                alt=""
                fill
                loading="eager"
                sizes="(max-width: 860px) 26vw, 12vw"
              />
            </span>
          </span>
        </div>
      </div>

      <p className={styles.hint} aria-hidden="true">
        <i />
        Scroll to fly in
      </p>
    </section>
  );
}
