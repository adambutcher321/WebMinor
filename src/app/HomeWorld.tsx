'use client';

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Script from 'next/script';
import LogoTicker from '@/components/sections/LogoTicker';
import HomeHero from '@/components/sections/HomeHero';
import HomeClients from '@/components/sections/HomeClients';
import HomeHowItWorks from '@/components/sections/HomeHowItWorks';
import HomePlans from '@/components/sections/HomePlans';
import HomeWorkStrip from '@/components/sections/HomeWorkStrip';
import HomeTechStrip from '@/components/sections/HomeTechStrip';
import Footer from '@/components/layout/Footer';
import { LocalBusinessSchema } from '@/components/seo/JsonLd';
import { towns } from '@/data/towns';
import { ENQUIRY_PATH, HOME_PAGE_OFFER } from '@/data/offers';
import styles from './home.module.css';

declare global {
  interface Window {
    mountScrollWorld?: (container: HTMLElement, config: Record<string, unknown>) => void;
  }
}


/*
  Scroll budget. `scroll` is viewport-heights of scrolling per camera flight and
  `linger` remaps that scroll to time so the camera settles mid-scene, where the
  copy peaks, and moves quicker at the seams.

  These two knobs are what hold the page to its length budget
  (webminor-design-system.md §6: 10 viewports). The previous values — 1.3/1.6
  per dive and 0.9 per connector — spent 13.9 viewports on the flight alone.
  Dwell is bought with `linger` instead of with scroll distance: the camera now
  holds on each scene for about as long as it did before, inside two-thirds of
  the page height. Connectors are pure transit between scenes and carry no copy,
  so they are the cheapest thing on the page to shorten.

  The first scene is Mission Control seen through the opening screen
  (HomeHero): it carries the headline, the price and the buttons, so the scene
  itself has no copy. It runs a little longer than the others because the
  client sites spend most of its first screen flying past the camera, and the
  room deserves a moment to itself once they have gone.
*/
/*
  `range` is the first and last frame of each clip that the flight uses. They were
  picked by comparing pictures: the last frame of one clip is the closest match to
  the first frame of the next, so the camera never appears to jump at a join. Each
  `still` is the clip's own first frame, for the same reason. If a clip is ever
  replaced, both need working out again.
*/
const CONNECTOR_RANGES = [[0, 120], [0, 117], [0, 120], [0, 120], [0, 120]];

const SECTIONS = [
  {
    id: 'mission', label: 'Mission Control',
    still: '/world/mission-open.webp', stillAlone: '/world/mission.webp', clip: '/world/vid/mission.mp4', clipMobile: '/world/vid/mission-m.mp4',
    clipPortrait: '/world/vid/mission-p.mp4', range: [0, 189],
    accent: '#40E0FF', scroll: 1.5, linger: 0.35,
    eyebrow: '', title: '', body: '', tags: [] as string[],
  },
  {
    id: 'design', label: 'The Design Bay',
    still: '/world/design-open.webp', stillAlone: '/world/design.webp', clip: '/world/vid/design.mp4', clipMobile: '/world/vid/design-m.mp4',
    clipPortrait: '/world/vid/design-p.mp4', range: [0, 191],
    accent: '#5B3DF0', linger: 0.4,
    eyebrow: 'Website design', title: 'Designed around your business, not a template.',
    body: 'Your colours, your photos, your words. The home page comes first, as a private link, and the contact and about pages follow. It\u2019s usually live within seven working days of getting your words and photos.',
    tags: ['Home page first', 'Private link'],
  },
  {
    id: 'cargo', label: 'The Cargo Bay',
    still: '/world/cargo-open.webp', stillAlone: '/world/cargo.webp', clip: '/world/vid/cargo.mp4', clipMobile: '/world/vid/cargo-m.mp4',
    clipPortrait: '/world/vid/cargo-p.mp4', range: [3, 190],
    accent: '#2563EB', linger: 0.4,
    eyebrow: 'Online shops', title: 'Selling online? The shop is built around your stock.',
    body: 'Shops are quoted per job, because forty products and four thousand are different builds. There are two on the work page to click through.',
    tags: ['Quoted per job'],
  },
  {
    id: 'core', label: 'The AI Core',
    still: '/world/core-open.webp', stillAlone: '/world/core.webp', clip: '/world/vid/core.mp4', clipMobile: '/world/vid/core-m.mp4',
    clipPortrait: '/world/vid/core-p.mp4', range: [0, 190],
    accent: '#5B3DF0', linger: 0.4,
    eyebrow: 'Enquiries', title: 'Every enquiry lands on your phone.',
    body: 'Your number sits at the top of every page and rings when it\u2019s tapped. The Growth plan adds WhatsApp too, so a customer standing on a driveway in Torpoint can reach you either way.',
    tags: ['Tap to call', 'WhatsApp on Growth'],
  },
  {
    id: 'signal', label: 'The Signal Tower',
    still: '/world/signal-open.webp', stillAlone: '/world/signal.webp', clip: '/world/vid/signal.mp4', clipMobile: '/world/vid/signal-m.mp4',
    clipPortrait: '/world/vid/signal-p.mp4', range: [0, 190],
    accent: '#40E0FF', linger: 0.4,
    eyebrow: 'Local SEO', title: 'Found by people in Saltash, not people in Swindon.',
    body: 'Local SEO and a properly set up Google Business Profile put you in front of people nearby who are searching for what you do.',
    tags: ['Local SEO', 'Google Business Profile'],
  },
  {
    id: 'finale', label: 'Deep Space',
    still: '/world/finale-open.webp', stillAlone: '/world/finale.webp', clip: '/world/vid/finale.mp4', clipMobile: '/world/vid/finale-m.mp4',
    clipPortrait: '/world/vid/finale-p.mp4', range: [0, 192],
    accent: '#2563EB', scroll: 1.05, linger: 0.4,
    eyebrow: 'Part of Able Print Ltd & PrintMinor · since 2004', title: 'Ready to see yours?',
    body: 'Tell me what you do and I\u2019ll design your home page first. One person designs it, builds it and picks up the phone.',
    tags: [] as string[],
    cta: {
      primary: { label: HOME_PAGE_OFFER.cta, href: ENQUIRY_PATH },
      secondary: { label: 'See pricing', href: '/pricing' },
    },
  },
];

const CONNECTORS = [
  '/world/vid/conn1.mp4',
  '/world/vid/conn2.mp4',
  '/world/vid/conn3.mp4',
  '/world/vid/conn4.mp4',
  '/world/vid/conn5.mp4',
];

const CONNECTORS_MOBILE = [
  '/world/vid/conn1-m.mp4',
  '/world/vid/conn2-m.mp4',
  '/world/vid/conn3-m.mp4',
  '/world/vid/conn4-m.mp4',
  '/world/vid/conn5-m.mp4',
];

/* The middle slice of each clip, for upright phones: the same picture on screen
   for about half the download. See scripts/encode-world-video.sh. */
const CONNECTORS_PORTRAIT = CONNECTORS.map((url) => url.replace('.mp4', '-p.mp4'));

/*
  `document.body` doesn't exist during the server render, so the tail below has
  to wait for hydration before it can be portalled into it. Reading that as an
  external store rather than as `useState(false)` + `useEffect(setState(true))`
  keeps it to a single render pass: React takes the server snapshot while
  hydrating and the client snapshot afterwards, with no cascading re-render.
  `subscribe` is a module-level constant so it never re-subscribes.
*/
const noopSubscribe = () => () => {};
const onClient = () => true;
const onServer = () => false;

/*
  `reviews` is a server component (it fetches from Google with a secret key), so
  it can't be imported here. The server page renders it and hands it in.
  `mirror` is likewise rendered on the server: the tail's links (footer, work,
  blog, email) as plain HTML inside the hidden block below.
*/
export default function HomeWorld({ reviews, mirror }: { reviews?: ReactNode; mirror?: ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mountedRef = useRef(false);
  const engineReadyRef = useRef(false);
  const hydrated = useSyncExternalStore(noopSubscribe, onClient, onServer);

  function mount() {
    if (mountedRef.current || !engineReadyRef.current) return;
    const container = containerRef.current;
    if (!container || !window.mountScrollWorld) return;
    mountedRef.current = true;

    window.mountScrollWorld(container, {
      // The engine's own topbar (brand / nav / filled CTA) is switched off:
      // this page renders its own header as plain text.
      nav: false,
      diveScroll: 0.9,
      connScroll: 0.4,
      sections: SECTIONS,
      connectors: CONNECTORS,
      connectorsMobile: CONNECTORS_MOBILE,
      connectorsPortrait: CONNECTORS_PORTRAIT,
      connectorRanges: CONNECTOR_RANGES,
    });
  }

  useEffect(() => {
    if (window.mountScrollWorld) {
      engineReadyRef.current = true;
      mount();
    }
    return () => {
      // The engine injects a global <style id="sw-css"> into <head> that Next's
      // client-side router won't clean up on navigation — remove it ourselves so
      // no scroll-world CSS can leak onto other pages in the same SPA session.
      document.getElementById('sw-css')?.remove();
    };
  }, []);

  return (
    <>
      <LocalBusinessSchema />
      <main>
      <HomeHero />
      {/*
        The scroll-world experience below is built entirely client-side by a
        vanilla-JS canvas/video engine, so a crawler or AI bot that doesn't
        execute JS (many don't) would otherwise see none of this page's actual
        copy. This block is the same real content, visually hidden but present
        in the server-rendered HTML and accessibility tree, so it's genuinely
        crawlable rather than a JS-only page.
      */}
      <div className="sr-only">
        {/* The first scene's copy is HomeHero's, which is real HTML already. */}
        {SECTIONS.slice(1).map((s) => (
          <section key={s.id} aria-label={s.label}>
            <h2>{s.eyebrow}: {s.title}</h2>
            <p>{s.body}</p>
            {s.tags.length > 0 && (
              <ul>
                {s.tags.map((tag) => <li key={tag}>{tag}</li>)}
              </ul>
            )}
          </section>
        ))}
        <Link href={ENQUIRY_PATH}>{HOME_PAGE_OFFER.cta}</Link>
        <Link href="/pricing">See pricing</Link>
        {/* The tail below is portalled after hydration, so its copy is
            repeated here for crawlers that read the server HTML only. */}
        <HomeHowItWorks />
        <HomePlans />
        {/* Likewise the footer's town links: without these the homepage's
            server HTML links to none of the /web-design/<town> pages. */}
        <nav aria-label="Areas covered">
          <ul>
            {towns.map((town) => (
              <li key={town.slug}>
                <Link href={`/web-design/${town.slug}`}>Web design in {town.displayName}</Link>
              </li>
            ))}
          </ul>
        </nav>
        {mirror}
      </div>
      {/* The first scene's still is the page's largest paint. The engine only
          creates it after hydration, so announce it in the HTML head. */}
      <link rel="preload" as="image" href="/world/mission.webp" fetchPriority="high" />
      <Script
        src="/world/scrub-engine.js"
        strategy="afterInteractive"
        onReady={() => { engineReadyRef.current = true; mount(); }}
        onLoad={() => { engineReadyRef.current = true; mount(); }}
      />
      <div
        id="world"
        className={styles.world}
        ref={containerRef}
        style={{
          '--sw-bg': '#0B0D10',
          '--sw-ink': '#F5F7FA',
          '--sw-ink-soft': '#9AA3AF',
          '--sw-accent': '#40E0FF',
          // The engine is framework-agnostic and defaults these to system
          // stacks (ui-rounded / -apple-system), which leaked two unintended
          // typefaces into the homepage. Point them at the site's own fonts.
          '--sw-font-display': 'var(--font-display)',
          '--sw-font-body': 'var(--font-display)',
        } as React.CSSProperties}
      />
      </main>
      {hydrated && createPortal(
        <div className={styles.tail} style={{ zIndex: 45 }}>
          {/* Real clients straight off the end of the flight, then their
              reviews, then the concept builds that show the range. */}
          <HomeClients />
          {reviews}
          <HomeWorkStrip />
          <div className={styles.strip}>
            <p className={styles.stripLabel}>The short version</p>
            <LogoTicker />
          </div>
          <HomeHowItWorks motion />
          <HomePlans />
          <HomeTechStrip />
          <Footer force />
        </div>,
        document.body
      )}
    </>
  );
}
