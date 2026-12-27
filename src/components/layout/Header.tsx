'use client';

import { useState, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Phone } from 'lucide-react';
import MobileNav from './MobileNav';
import Logo from './Logo';
import { ENQUIRY_PATH, HOME_PAGE_OFFER } from '@/data/offers';
import styles from './header.module.css';

// webminor-bar.md §5 — the header is plain text links and a wordmark, with no
// filled button. The one ask it does make (fix brief 7.1: the homepage runs
// nine screens with no route to an offer) is a cyan text link that arrives once
// the visitor is past the first scene, so the opening frame stays clean.
const NAV_LINKS = [
  { label: 'Services', href: '/services' },
  { label: 'See our work', href: '/case-studies' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [pastFirstScene, setPastFirstScene] = useState(false);
  // The menu is open for the page it was opened on, so following any link
  // closes it without an effect watching the route.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const mobileOpen = openOn !== null && openOn === pathname;
  const menuButton = useRef<HTMLButtonElement>(null);
  const closeMenu = () => setOpenOn(null);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 60);
      setPastFirstScene(window.scrollY > window.innerHeight * 0.75);
    }
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile nav is open
  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key !== 'Escape') return;
      setOpenOn(null);
      menuButton.current?.focus();
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [mobileOpen]);

  // The demo sites are other brands and the launch film is a full-bleed piece;
  // both supply their own chrome. The homepage no longer opts out — it rendered
  // its own copy of this header until 2026-08-23.
  if (pathname?.startsWith('/launch') || pathname?.startsWith('/demo')) {
    return null;
  }

  // The homepage's diorama is its own ground, so the header stays transparent
  // over it for the whole scroll rather than plating itself below the fold.
  const isHome = pathname === '/';
  const showCta = pastFirstScene && pathname !== '/contact';

  return (
    <>
      {mobileOpen && <div className={styles.backdrop} onClick={closeMenu} aria-hidden="true" />}

      <header
        className={`${styles.header} ${scrolled && !isHome ? styles.scrolled : ''} ${isHome ? styles.home : ''} ${mobileOpen ? styles.open : ''}`}
      >
        <Logo />

        <div className={styles.right}>
          <nav className={styles.nav}>
            {NAV_LINKS.map((link) => {
              // The work link is the one we most want found early, and most
              // visitors land somewhere other than the homepage, so on every
              // page it carries a live dot that beats three times on arrival
              // and then holds. The header persists across page changes, so
              // the dot is keyed to the path: a new page remounts it and the
              // beats run again. Still a text link: no pill, no button.
              const live = link.href === '/case-studies';
              return (
                <Link key={link.href} href={link.href} className={`${styles.navLink} ${live ? styles.navLive : ''}`}>
                  {live && <span key={pathname} className={styles.dot} aria-hidden="true" />}
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <Link
            href={ENQUIRY_PATH}
            className={`${styles.cta} ${showCta ? styles.ctaShown : ''}`}
            aria-hidden={!showCta}
            tabIndex={showCta ? undefined : -1}
          >
            {HOME_PAGE_OFFER.cta} <span aria-hidden="true">&rarr;</span>
          </Link>

          <a href="tel:01752845258" className={styles.phone} aria-label="Call 01752 845258">
            <Phone className={styles.phoneIcon} aria-hidden="true" />
            <span className={styles.phoneNumber}>01752 845258</span>
          </a>

          <button
            ref={menuButton}
            onClick={() => setOpenOn(mobileOpen ? null : pathname)}
            aria-expanded={mobileOpen}
            aria-controls="site-menu"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className={styles.menuButton}
          >
            <span className={styles.menuLabel} aria-hidden="true">{mobileOpen ? 'Close' : 'Menu'}</span>
            <span className={styles.burger} data-open={mobileOpen} aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
          </button>
        </div>

        {mobileOpen && <MobileNav id="site-menu" pathname={pathname} onNavigate={closeMenu} />}
      </header>
    </>
  );
}
