'use client';

import type { CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowRight, Phone, MessageCircle } from 'lucide-react';
import { ENQUIRY_PATH, HOME_PAGE_OFFER } from '@/data/offers';
import styles from './mobile-nav.module.css';

// Same order as the desktop nav, so the two never disagree.
const NAV_LINKS = [
  { label: 'Services', href: '/services' },
  { label: 'See our work', href: '/case-studies' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
];

// Every service gets one tap from the menu instead of a scroll through /services.
const SERVICE_LINKS = [
  { label: 'Web design', href: '/services/web-design' },
  { label: 'Local SEO', href: '/services/local-seo' },
  { label: 'Google Business Profile', href: '/services/google-business-profile' },
  { label: 'Google Ads', href: '/services/lead-generation' },
];

interface MobileNavProps {
  id: string;
  pathname: string | null;
  onNavigate: () => void;
}

/**
 * The phone menu: a panel that drops from under the header rather than a
 * full-screen sheet, so the header's own toggle stays in reach to close it.
 * Rendered only while open, which is what replays the drop on every open.
 */
export default function MobileNav({ id, pathname, onNavigate }: MobileNavProps) {
  const row = (i: number) => ({ '--i': i }) as CSSProperties;

  return (
    <nav id={id} aria-label="Menu" className={styles.panel}>
      <ul className={styles.list}>
        {NAV_LINKS.map((link, i) => {
          const current = pathname === link.href;
          return (
            <li key={link.href} className={styles.item} style={row(i)}>
              <Link
                href={link.href}
                onClick={onNavigate}
                aria-current={current ? 'page' : undefined}
                className={styles.link}
              >
                <span className={styles.label}>
                  {link.href === '/case-studies' && <span className={styles.dot} aria-hidden="true" />}
                  {link.label}
                </span>
                <ArrowRight className={styles.arrow} aria-hidden="true" />
              </Link>

              {link.href === '/services' && (
                <ul className={styles.sub}>
                  {SERVICE_LINKS.map((service) => (
                    <li key={service.href}>
                      <Link
                        href={service.href}
                        onClick={onNavigate}
                        aria-current={pathname === service.href ? 'page' : undefined}
                        className={styles.subLink}
                      >
                        {service.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ul>

      <div className={styles.actions} style={row(NAV_LINKS.length)}>
        <a href="tel:01752845258" className={styles.action}>
          <Phone className={styles.actionIcon} aria-hidden="true" />
          01752 845258
        </a>
        <a
          href="https://wa.me/447894331253"
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.action} ${styles.whatsapp}`}
        >
          <MessageCircle className={styles.actionIcon} aria-hidden="true" />
          WhatsApp
        </a>
        <Link href={ENQUIRY_PATH} onClick={onNavigate} className={`${styles.action} ${styles.cta}`}>
          {HOME_PAGE_OFFER.cta}
          <ArrowRight className={styles.actionIcon} aria-hidden="true" />
        </Link>
      </div>
    </nav>
  );
}
