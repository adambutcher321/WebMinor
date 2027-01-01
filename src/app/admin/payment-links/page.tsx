import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { requireAdmin } from '@/lib/directDebit/admin';
import { ukDate } from '@/lib/directDebit/dates';
import { siteOrigin } from '@/lib/directDebit/security';
import { money, sumOf, summary } from '@/lib/pay/basket';
import { listLinks } from '@/lib/pay/store';
import styles from '../admin.module.css';
import AdminNav from '../AdminNav';
import CopyLink from '../CopyLink';
import LinkForm from './LinkForm';

export const metadata: Metadata = { title: 'Payment links', robots: { index: false, follow: false } };

export default async function PaymentLinksPage() {
  const stripe = await requireAdmin();
  const h = await headers();
  const origin = siteOrigin(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`);
  const links = await listLinks(stripe).catch((err) => {
    console.error('Listing payment links failed:', (err as Error).name);
    return null;
  });
  return (
    <main className={styles.page}>
      <AdminNav current="/admin/payment-links" />
      <h1 className={styles.title}>Payment links</h1>
      <p className={styles.lead}>For anything that isn&rsquo;t a monthly plan. Say what it is and what it costs, send the link, and they pay by card. Each link can be paid once.</p>
      <section aria-labelledby="new">
        <h2 id="new">New link</h2>
        <LinkForm />
      </section>
      <section aria-labelledby="links">
        <h2 id="links">Your links</h2>
        {links === null ? (
          <p role="alert" className={styles.bad}>Stripe didn&rsquo;t answer. Reload the page to try again.</p>
        ) : links.length === 0 ? (
          <p className={styles.quiet}>No links yet. The ones you make appear here, newest first.</p>
        ) : (
          <ul className={`${styles.list} ${styles.plainList}`}>
            {links.map((l) => (
              <li key={l.id}>
                <Link href={`/admin/payment-links/${l.id}`} prefetch={false} className={styles.who}>
                  <strong>{summary(l.items)}</strong>
                  <span>{l.payment ? l.payment.payer.business || l.payment.payer.name : l.name || 'No name added'}, {l.reference}</span>
                </Link>
                <span className={styles.badge} data-status={l.payment ? 'active' : l.active ? 'pending' : 'off'}>{l.payment ? 'Paid' : l.active ? 'Waiting' : 'Switched off'}</span>
                <span className={styles.what}>
                  <strong>{money(l.payment ? l.payment.total : sumOf(l.items))}</strong>
                  <span>{l.payment ? `Paid ${ukDate(l.payment.at)}` : `Made ${ukDate(new Date(l.createdAt * 1000))}`}</span>
                </span>
                {!l.payment && l.active ? <CopyLink url={`${origin}/pay/${l.id}`} className={styles.secondary} /> : <span />}
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
