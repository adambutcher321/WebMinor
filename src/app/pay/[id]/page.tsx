import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ukDateTime } from '@/lib/directDebit/dates';
import { COMPANY } from '@/lib/directDebit/official';
import { getStripe, isLiveKey } from '@/lib/directDebit/stripe';
import { greetingName } from '@/lib/email/sendConfirmation';
import { money } from '@/lib/pay/basket';
import { receiptTotals } from '@/lib/pay/emails';
import { type PayLink, getLink } from '@/lib/pay/store';
import styles from '../pay.module.css';
import Basket from './Basket';

export const metadata: Metadata = { title: 'Your basket', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const Phone = () => <a href="tel:01752845258">{COMPANY.phone}</a>;

function Message({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className={styles.page}>
      <div className={styles.single}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.lead}>{children}</p>
      </div>
    </main>
  );
}

function Paid({ link, payment }: { link: PayLink; payment: NonNullable<PayLink['payment']> }) {
  const first = greetingName(payment.payer.name);
  return (
    <main className={styles.page}>
      <div className={styles.single}>
        <svg viewBox="0 0 64 64" className={styles.success} aria-hidden="true">
          <circle cx="32" cy="32" r="30" />
          <path d="M19 33.5l9 9 18-20" />
        </svg>
        <h1 className={styles.title}>{first ? `Thank you, ${first}. ` : 'Thank you. '}That&rsquo;s paid</h1>
        {/* Anyone with the link can open this page, so it doesn't show the email address. */}
        <p className={styles.lead}>
          {link.receiptMail === 'refused' ? (
            <>Your receipt couldn&rsquo;t be sent to the email address you gave. Ring me on <Phone /> and I&rsquo;ll send you a copy.</>
          ) : (
            <>Your receipt is on its way to the email address you gave. If it isn&rsquo;t there in a few minutes, check your junk folder or ring me on <Phone />.</>
          )}
        </p>
        <dl className={styles.sums}>
          {payment.items.map((i, n) => (
            <div key={n}>
              <dt>{i.name}</dt>
              <dd>{money(i.price)}</dd>
            </div>
          ))}
          {receiptTotals(payment).map((l) => (
            <div key={l.label} data-total={l.strong}>
              <dt>{l.label}</dt>
              <dd>{l.value}</dd>
            </div>
          ))}
        </dl>
        <p className={styles.quiet}>Receipt {link.reference}, paid by card on {ukDateTime(payment.at)}.</p>
        <p className={styles.after}><Link href="/">Go to the WebMinor website</Link></p>
      </div>
    </main>
  );
}

export default async function PayPage({ params, searchParams }: PageProps<'/pay/[id]'>) {
  const [{ id }, { from }] = await Promise.all([params, searchParams]);
  const stripe = getStripe();
  if (!stripe) notFound();
  const link = await getLink(stripe, id);
  if (!link) notFound();
  if (link.payment) return <Paid link={link} payment={link.payment} />;
  if (from === 'stripe') {
    return (
      <Message title="I can’t confirm your payment yet">
        Please don&rsquo;t pay again. If it went through, your receipt will arrive by email shortly. You can reload this page in a minute, or ring me on <Phone /> and I&rsquo;ll check.
      </Message>
    );
  }
  if (!link.active) {
    return <Message title="This payment link is switched off">Nothing has been taken. Ring me on <Phone /> or email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> and I&rsquo;ll sort it out.</Message>;
  }
  return (
    <main className={styles.page}>
      {!isLiveKey() && <p className={styles.test}>Test mode. No money moves.</p>}
      <Basket id={link.id} reference={link.reference} items={link.items} name={link.name} email={link.email} />
    </main>
  );
}
