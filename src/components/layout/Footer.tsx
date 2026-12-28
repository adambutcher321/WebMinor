'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import FooterReveal from './FooterReveal';
import PreferredSourceButton from '@/components/ui/PreferredSourceButton';
import PrintMinorCard from './PrintMinorCard';
import { towns } from '@/data/towns';
import styles from './footer.module.css';
import { tradeLinks, COMPARE_PATH } from '@/data/tradeLinks';

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  { label: 'Facebook', href: 'https://www.facebook.com/profile.php?id=61594867971057', icon: FacebookIcon },
  { label: 'Instagram', href: 'https://www.instagram.com/webminor/', icon: InstagramIcon },
];

const SERVICES_LINKS = [
  { label: 'Website Design', href: '/services/web-design' },
  { label: 'Local SEO', href: '/services/local-seo' },
  { label: 'Google Ads', href: '/services/lead-generation' },
  { label: 'Google Business Profile', href: '/services/google-business-profile' },
  { label: 'Compare your options', href: COMPARE_PATH },
];

const COMPANY_LINKS = [
  { label: 'About', href: '/about' },
  { label: 'Work', href: '/case-studies' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

const LEGAL_LINKS = [
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
  { label: 'Cookie Policy', href: '/cookies' },
];

type FooterLink = { label: string; href: string };

function LinkList({ links }: { links: FooterLink[] }) {
  return (
    <ul>
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className={styles.link}>{link.label}</Link>
        </li>
      ))}
    </ul>
  );
}

export default function Footer({ force = false }: { force?: boolean }) {
  const pathname = usePathname();

  if (!force && (pathname?.startsWith('/launch') || pathname?.startsWith('/demo') || pathname === '/')) {
    return null;
  }

  return (
    <footer className={styles.footer}>
      <div className={styles.sheet}>
        <div className={styles.columns}>
          <div className={styles.contact}>
            <div>
              <a href="tel:01752845258" className={styles.phone}>01752 845258</a>
              <a href="mailto:hello@webminor.co.uk" className={`${styles.link} ${styles.email}`}>
                hello@webminor.co.uk
              </a>
              <address className={styles.address}>
                Unit 3, Gwel Avon Business Park,
                <br />
                Gilston Road, Saltash,
                <br />
                Cornwall PL12 6TW
              </address>
            </div>
            <PrintMinorCard />
          </div>

          <div className={styles.group}>
            <h3>Services</h3>
            <LinkList links={SERVICES_LINKS} />
          </div>

          <div className={styles.group}>
            <h3>Company</h3>
            <LinkList links={COMPANY_LINKS} />
          </div>

          {/* Kinds of business, each with its own page. */}
          <nav aria-label="Websites for" className={`${styles.group} ${styles.trades}`}>
            <h3><Link href="/web-design-for">Websites for</Link></h3>
            <LinkList links={tradeLinks.map((t) => ({ label: t.name, href: `/web-design-for/${t.slug}` }))} />
          </nav>

          {/* Areas — the only links into the town pages, so they are not orphans. */}
          <nav aria-label="Areas covered" className={`${styles.group} ${styles.pair}`}>
            <h3>Areas</h3>
            <LinkList links={towns.map((t) => ({ label: t.displayName, href: `/web-design/${t.slug}` }))} />
          </nav>
        </div>

        <div className={styles.base}>
          <p className={styles.company}>
            &copy; 2026 WebMinor. All rights reserved. WebMinor is a trading
            name of Able Print Limited, registered in England and Wales under
            company number 05143261. Registered office: Unit 3, Gwel Avon
            Business Park, Gilston Road, Saltash, Cornwall, PL12 6TW. VAT
            number 432542811.
          </p>
          <div className={styles.baseLinks}>
            <div className={styles.social}>
              <PreferredSourceButton />
              {SOCIAL_LINKS.map(({ label, href, icon: Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`WebMinor on ${label}`}
                  className={styles.icon}
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
            <ul className={styles.legal}>
              {LEGAL_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={styles.link}>{link.label}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <FooterReveal />
    </footer>
  );
}
