import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { money, withVat } from '@/lib/directDebit/plans';
import { canStart, getSignedCustomer, otherSignUps } from '@/lib/directDebit/signUp';
import { STATUS } from '@/lib/directDebit/status';
import { getStripe, validStartToken } from '@/lib/directDebit/stripe';
import styles from '../start.module.css';

/* Adam's page, reached only from the link in his "Direct Debit signed" email. */

export const metadata: Metadata = { title: 'Start payments', robots: { index: false, follow: false }, referrer: 'no-referrer' };

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function StartPaymentsPage({ searchParams }: Props) {
  const { customer: id, token, result } = await searchParams;
  const stripe = getStripe();
  if (!stripe || typeof id !== 'string' || typeof token !== 'string' || !validStartToken(id, token)) notFound();
  const customer = await getSignedCustomer(stripe, id);
  if (!customer) notFound();

  const others = customer.started ? [] : await otherSignUps(stripe, customer);
  const month = money(withVat(customer.monthly));
  const first = money(withVat(customer.setup + customer.monthly));

  return (
    <main className={styles.page}>
      <div className={styles.single}>
        <h1 className={styles.title}>
          {customer.started ? `Payments have started for ${customer.business}` : `Start payments for ${customer.business}?`}
        </h1>
        <p className={styles.lead}>
          {customer.contactName}, {customer.email}. {customer.planName} plan.
        </p>
        <dl className={styles.ledger}>
          <div>
            <dt>First payment, including VAT</dt>
            <dd>{first}</dd>
          </div>
          <div>
            <dt>Every month after that</dt>
            <dd>{month}</dd>
          </div>
        </dl>

        {!customer.started && canStart(customer) && <p className={styles.quiet}>{STATUS[customer.status].admin}</p>}

        {others.length > 0 && (
          <p role="alert" className={styles.error}>The same email has signed up more than once. Only start one, or they&rsquo;ll be charged twice.</p>
        )}

        {result === 'error' && !customer.started && (
          <p role="alert" className={styles.error}>Stripe didn&rsquo;t accept that, so nothing has started. Try again, or check the customer in Stripe.</p>
        )}

        {customer.started ? (
          <p className={styles.quiet}>Stripe emails them before each payment. To change or stop it, open the customer in Stripe.</p>
        ) : canStart(customer) ? (
          <form method="post" action="/api/direct-debit/start-payments" className={styles.form}>
            <input type="hidden" name="customer" value={id} />
            <input type="hidden" name="token" value={token} />
            <button type="submit" className={styles.go}>Start payments, {first} first</button>
            <p className={styles.quiet}>Only press this once they&rsquo;ve approved their home page.</p>
          </form>
        ) : (
          <p className={styles.quiet}>{STATUS[customer.status].admin} There&rsquo;s nothing to start.</p>
        )}
      </div>
    </main>
  );
}
