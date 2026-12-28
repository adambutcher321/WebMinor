import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DIRECT_DEBIT_ON } from '@/lib/directDebit/plans';
import { recordSignUp } from '@/lib/directDebit/signUp';
import { getStripe } from '@/lib/directDebit/stripe';
import styles from '../start.module.css';

export const metadata: Metadata = { title: 'Your Direct Debit is set up', robots: { index: false, follow: false } };

type Props = { searchParams: Promise<{ session_id?: string | string[] }> };

export default async function DonePage({ searchParams }: Props) {
  const { session_id } = await searchParams;
  const stripe = getStripe();
  if (!DIRECT_DEBIT_ON || !stripe || typeof session_id !== 'string') notFound();

  const h = await headers();
  const host = h.get('host') ?? 'www.webminor.co.uk';
  const origin = `${h.get('x-forwarded-proto') ?? 'http'}://${host}`;

  let signed: Awaited<ReturnType<typeof recordSignUp>> = null;
  try {
    signed = await recordSignUp(stripe, session_id, origin);
  } catch (err) {
    // The webhook tries again, so the visitor only needs to know who to ring.
    console.error('Recording a Direct Debit failed:', err);
  }

  if (!signed) {
    return (
      <main className={styles.page}>
        <div className={styles.single}>
          <h1 className={styles.title}>I can&rsquo;t confirm your Direct Debit yet</h1>
          <p className={styles.lead}>
            If you finished the bank details page, you&rsquo;ll get an email shortly. If not, nothing has been set up. Either way, ring me on{' '}
            <a href="tel:01752845258">01752 845258</a> and I&rsquo;ll check.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.page}>
      <div className={styles.single}>
        <h1 className={styles.title}>Your Direct Debit is set up</h1>
        <p className={styles.lead}>
          You&rsquo;re on the {signed.planName}{' '}plan, and nothing has been taken.{' '}
          I&rsquo;ve emailed the details to <strong>{signed.email}</strong>.
        </p>
        <a href={`/api/direct-debit/confirmation?session_id=${encodeURIComponent(session_id)}`} download className={`${styles.go} ${styles.download}`}>
          Download your confirmation (PDF)
        </a>
        <ol className={styles.next}>
          <li><strong>Send me your words and photos.</strong> I&rsquo;ll be in touch to ask for them.</li>
          <li><strong>See your home page.</strong> It comes to you as a private link.</li>
          <li><strong>Say yes, and your payments start.</strong> You get an email before each one, and it shows as Stripe on your bank statement.</li>
        </ol>
        <Link href="/" className={styles.textLink}>Back to the website</Link>
      </div>
    </main>
  );
}
