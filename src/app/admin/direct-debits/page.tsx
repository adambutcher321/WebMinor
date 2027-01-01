import type { Metadata } from 'next';
import { listDirectDebits, requireAdmin } from '@/lib/directDebit/admin';
import styles from '../admin.module.css';
import AdminNav from '../AdminNav';
import List from './List';

export const metadata: Metadata = { title: 'Direct Debits', robots: { index: false, follow: false } };

export default async function DirectDebitsPage() {
  const stripe = await requireAdmin();
  const rows = await listDirectDebits(stripe).catch((err) => {
    console.error('Listing Direct Debits failed:', (err as Error).message);
    return null;
  });
  return (
    <main className={styles.page}>
      <AdminNav current="/admin/direct-debits" />
      <h1 className={styles.title}>Direct Debits</h1>
      {rows ? <List rows={rows} /> : <p role="alert" className={styles.bad}>Stripe didn&rsquo;t answer. Reload the page to try again.</p>}
    </main>
  );
}
