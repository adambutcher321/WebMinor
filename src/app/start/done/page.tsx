import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { greetingName } from '@/lib/email/sendConfirmation';
import { ukDateTime } from '@/lib/directDebit/dates';
import { deliveryOf } from '@/lib/directDebit/emails';
import { COMPANY, NOTICE_DAYS } from '@/lib/directDebit/official';
import { DIRECT_DEBIT_ON, paymentFacts } from '@/lib/directDebit/plans';
import { DONE_COOKIE, readToken } from '@/lib/directDebit/security';
import { type DebitRecord, getSignUp } from '@/lib/directDebit/signUp';
import { STATUS } from '@/lib/directDebit/status';
import { getStripe } from '@/lib/directDebit/stripe';
import styles from '../start.module.css';

export const metadata: Metadata = { title: 'Your Direct Debit', robots: { index: false, follow: false }, referrer: 'no-referrer' };

type Props = { searchParams: Promise<{ session_id?: string | string[] }> };

const Phone = () => <a href="tel:01752845258">{COMPANY.phone}</a>;

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={styles.single}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lead}>{children}</p>
        <p className={styles.after}><Link href="/" className={styles.textLink}>Return to website</Link></p>
      </div>
    </main>
  );
}

export default async function DonePage({ searchParams }: Props) {
  // Read before anything can return early, or a build without a Stripe key freezes this page.
  const [{ session_id }, jar] = await Promise.all([searchParams, cookies()]);
  const stripe = getStripe();
  if (!DIRECT_DEBIT_ON || !stripe) notFound();

  // Bank details pages opened before this one changed still come straight here.
  if (typeof session_id === 'string') redirect(`/api/direct-debit/return?session_id=${encodeURIComponent(session_id)}`);

  const sessionId = readToken('done', jar.get(DONE_COOKIE)?.value);
  if (!sessionId) {
    return (
      <Message title="This page has closed">
        It only stays open for an hour, to keep your details private. If you finished signing up, your confirmation is in your email. If you can&rsquo;t find it, ring me on <Phone />.
      </Message>
    );
  }

  let d: DebitRecord | null = null;
  try {
    d = await getSignUp(stripe, sessionId);
  } catch (err) {
    console.error('Reading a Direct Debit failed:', (err as Error).message);
  }
  if (!d) {
    return (
      <Message title="I can’t confirm your Direct Debit yet">
        If you finished the bank details page, you&rsquo;ll get an email shortly. If not, nothing has been set up. Either way, ring me on <Phone /> and I&rsquo;ll check.
      </Message>
    );
  }

  const first = greetingName(d.contactName);
  const working = d.status === 'pending' || d.status === 'active';
  const delivery = d.metadata.mail_customer ? await deliveryOf(d.metadata.mail_customer) : null;
  const facts = [
    { label: 'Status', value: STATUS[d.status].label },
    { label: 'Confirmation reference', value: d.reference },
    ...(d.mandateReference ? [{ label: 'Bank reference', value: d.mandateReference }] : []),
    ...(d.signedAt ? [{ label: 'Signed up', value: ukDateTime(d.signedAt) }] : []),
    ...(d.accountName ? [{ label: 'Account name', value: d.accountName }] : []),
    ...(d.sortCode ? [{ label: 'Sort code', value: d.sortCode }] : []),
    ...(d.accountLast4 ? [{ label: 'Account number', value: `****${d.accountLast4}` }] : []),
    ...paymentFacts(d.plan, d.statementName, NOTICE_DAYS, d.startedAt),
  ];

  return (
    <main className={styles.page}>
      <div className={styles.single}>
        {working && (
          <svg viewBox="0 0 64 64" className={styles.success} aria-hidden="true">
            <circle cx="32" cy="32" r="30" />
            <path d="M19 33.5l9 9 18-20" />
          </svg>
        )}
        <h1 className={styles.title}>
          {working ? `Thank you${first && `, ${first}`}. Your Direct Debit ${d.status === 'active' ? 'is active' : 'has been sent to your bank'}` : `Your Direct Debit: ${STATUS[d.status].label.toLowerCase()}`}
        </h1>
        <p className={styles.lead}>
          {STATUS[d.status].customer} {working && 'Nothing has been taken.'}
        </p>
        <p className={styles.lead}>
          {delivery === null ? (
            <>Your confirmation email hasn&rsquo;t gone yet. It will be tried again on its own, so save the PDF below to be sure.</>
          ) : delivery === 'bounced' ? (
            <>Your confirmation couldn&rsquo;t be delivered to <strong>{d.email}</strong>. Save the PDF below, and ring me on <Phone /> so I can put the address right.</>
          ) : delivery === 'delivered' ? (
            <>Your confirmation has been delivered to <strong>{d.email}</strong>.</>
          ) : (
            <>Your confirmation is on its way to <strong>{d.email}</strong>.</>
          )}
        </p>

        <div className={styles.buttons}>
          <a href="/api/direct-debit/confirmation" download className={`${styles.go} ${styles.download}`}>DOWNLOAD DIRECT DEBIT CONFIRMATION (PDF)</a>
          <a href="/api/direct-debit/confirmation?view=print" target="_blank" className={`${styles.other} ${styles.download}`}>PRINT DIRECT DEBIT CONFIRMATION</a>
          <Link href="/" className={`${styles.other} ${styles.download}`}>RETURN TO WEBSITE</Link>
        </div>
        <p className={styles.quiet}>The print button opens the PDF in a new tab. Print it from there.</p>

        <h2 className={styles.section}>Your Direct Debit</h2>
        <dl className={styles.facts}>
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>

        {working && (
          <>
            <h2 className={styles.section}>What happens next</h2>
            <ol className={styles.next}>
              <li><strong>Send me your words and photos.</strong> I&rsquo;ll be in touch to ask for them.</li>
              <li><strong>See your home page.</strong> It comes to you as a private link.</li>
              <li><strong>Say yes, and your payments start.</strong> Stripe emails you {NOTICE_DAYS} working days before each one. If it isn&rsquo;t for you, I cancel the Direct Debit and you&rsquo;ve paid nothing.</li>
            </ol>
            <p className={styles.quiet}>Stripe will also email you its own Direct Debit confirmation, normally within 3 working days. Both are about the same Direct Debit.</p>
          </>
        )}
        <p className={`${styles.quiet} ${styles.after}`}>
          Any questions, ring me on <Phone /> or email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>.
        </p>
      </div>
    </main>
  );
}
