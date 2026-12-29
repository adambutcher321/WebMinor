import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AUTHORITY, INSTRUCTION, NOTICE_DAYS, STATEMENT_NAME } from '@/lib/directDebit/official';
import { DIRECT_DEBIT_ON, findPlan, money, paymentFacts, signUpPlans, withVat } from '@/lib/directDebit/plans';
import Guarantee from '../Guarantee';
import SignUpForm from './SignUpForm';
import styles from '../start.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => signUpPlans.map(({ slug }) => ({ plan: slug }));

type Props = { params: Promise<{ plan: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const plan = findPlan((await params).plan);
  return {
    title: plan ? `Set up your Direct Debit: ${plan.name}` : 'Set up your Direct Debit',
    robots: { index: false, follow: false },
  };
}

export default async function StartPlanPage({ params }: Props) {
  const plan = findPlan((await params).plan);
  if (!DIRECT_DEBIT_ON || !plan) notFound();

  const month = money(withVat(plan.monthly));
  const first = money(withVat(plan.setup + plan.monthly));

  return (
    <main className={styles.page}>
      <div className={styles.split}>
        <section className={styles.summary} aria-labelledby="plan-name">
          <p className={styles.quiet}>
            {plan.name} plan <Link href="/pricing">Change plan</Link>
          </p>
          <h1 id="plan-name" className={styles.price}>
            {month} <span>a month including VAT</span>
          </h1>
          <p className={styles.quiet}>
            £{plan.monthly} + VAT{plan.setup > 0 && `, after a one-off £${plan.setup} + VAT to set up`}
          </p>

          <dl className={styles.ledger}>
            <div>
              <dt>Today</dt>
              <dd>£0</dd>
            </div>
            <div>
              <dt>Once you&rsquo;ve approved your home page</dt>
              <dd>{first}</dd>
            </div>
            <div>
              <dt>Every month after that</dt>
              <dd>{month}</dd>
            </div>
          </dl>
          <p className={styles.quiet}>
            If the home page isn&rsquo;t for you, I cancel the Direct Debit and you&rsquo;ve paid nothing.
            {plan.minimumMonths > 0
              ? ` There's a ${plan.minimumMonths}-month minimum from your first payment, then 30 days' notice to stop.`
              : " There's no minimum term, just 30 days' notice to stop."}
          </p>
        </section>

        <section className={styles.panel} aria-label="Set up your Direct Debit">
          <SignUpForm
            plan={plan.slug}
            facts={paymentFacts(plan, STATEMENT_NAME, NOTICE_DAYS)}
            authority={AUTHORITY.text}
            instruction={{ title: INSTRUCTION.title, text: INSTRUCTION.text }}
            guarantee={<Guarantee />}
          />
        </section>
      </div>
    </main>
  );
}
