import Link from 'next/link';
import { isLiveKey } from '@/lib/directDebit/stripe';
import styles from './admin.module.css';
import { signOut } from './sign-in/actions';

const PAGES = [
  ['/admin/direct-debits', 'Direct Debits'],
  ['/admin/payment-links', 'Payment links'],
  ['/admin/discount-codes', 'Discount codes'],
] as const;

/** The row at the top of every page in the private area. */
export default function AdminNav({ current }: { current: (typeof PAGES)[number][0] }) {
  return (
    <>
      <div className={styles.bar}>
        <nav aria-label="Private area" className={styles.tabs}>
          {PAGES.map(([href, label]) => (
            <Link key={href} href={href} prefetch={false} aria-current={href === current ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <form action={signOut}><button className={styles.plain}>Sign out</button></form>
      </div>
      {!isLiveKey() && <p className={styles.test}>Test mode. Everything here is practice, and no money moves.</p>}
    </>
  );
}
