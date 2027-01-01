import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/directDebit/admin';
import { listCodes } from '@/lib/pay/store';
import styles from '../admin.module.css';
import AdminNav from '../AdminNav';
import CodeForm from './CodeForm';
import CodeList from './CodeList';

export const metadata: Metadata = { title: 'Discount codes', robots: { index: false, follow: false } };

export default async function DiscountCodesPage() {
  const stripe = await requireAdmin();
  const codes = await listCodes(stripe).catch((err) => {
    console.error('Listing discount codes failed:', (err as Error).name);
    return null;
  });
  const now = new Date().getTime() / 1000;
  return (
    <main className={styles.page}>
      <AdminNav current="/admin/discount-codes" />
      <h1 className={styles.title}>Discount codes</h1>
      <p className={styles.lead}>Customers type these into their basket, above the total.</p>
      <section aria-labelledby="new">
        <h2 id="new">New code</h2>
        <CodeForm />
      </section>
      <section aria-labelledby="codes">
        <h2 id="codes">Your codes</h2>
        {codes === null ? (
          <p role="alert" className={styles.bad}>Stripe didn&rsquo;t answer. Reload the page to try again.</p>
        ) : codes.length === 0 ? (
          <p className={styles.quiet}>No codes yet. The ones you make appear here, newest first.</p>
        ) : (
          <CodeList codes={codes} now={now} />
        )}
      </section>
    </main>
  );
}
