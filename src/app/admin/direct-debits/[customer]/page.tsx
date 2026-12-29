import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDetail, isCustomerId, requireAdmin } from '@/lib/directDebit/admin';
import { ukDate, ukDateTime, utc } from '@/lib/directDebit/dates';
import { deliveryOf } from '@/lib/directDebit/emails';
import { readLog } from '@/lib/directDebit/evidence';
import { NOTICE_DAYS } from '@/lib/directDebit/official';
import { type Fact, money, paymentFacts, withVat } from '@/lib/directDebit/plans';
import { PAD } from '@/lib/directDebit/signature';
import { STATUS } from '@/lib/directDebit/status';
import styles from '../../admin.module.css';
import Actions from './Actions';

export const metadata: Metadata = { title: 'Direct Debit', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const Facts = ({ facts }: { facts: (Fact | false | null)[] }) => (
  <dl className={styles.facts}>
    {facts.map((f) => f && (
      <div key={f.label}>
        <dt>{f.label}</dt>
        <dd>{f.value}</dd>
      </div>
    ))}
  </dl>
);

const fact = (label: string, value: string | null | undefined): Fact | null => (value ? { label, value } : null);
const day = (seconds: number) => ukDate(new Date(seconds * 1000));
const SEAL = {
  intact: 'Unchanged since they signed',
  changed: 'WARNING: something in the agreement has been edited in Stripe since they signed',
  none: 'Signed up before records were sealed',
};

export default async function DirectDebitPage({ params }: { params: Promise<{ customer: string }> }) {
  const stripe = await requireAdmin();
  const { customer } = await params;
  if (!isCustomerId(customer)) notFound();
  const detail = await getDetail(stripe, customer);
  if (!detail) notFound();

  const { record: r, payments, next, others } = detail;
  const started = r.startedAt !== null;
  const m = r.metadata;
  const log = readLog(customer, m);
  const working = r.status === 'pending' || r.status === 'active';
  const delivery = m.mail_customer ? await deliveryOf(m.mail_customer) : null;
  const emailed =
    delivery === 'delivered' ? 'Delivered' : delivery === 'bounced' ? 'Bounced: check the address' : delivery === 'on its way' ? 'On its way' : delivery === 'unknown' ? 'Sent' : 'Not sent';

  return (
    <main className={styles.page}>
      <Link href="/admin/direct-debits" className={styles.plain} prefetch={false}>All Direct Debits</Link>
      <h1 className={styles.title}>{r.business}</h1>
      <p className={styles.state}>
        <span className={styles.badge} data-status={r.status}>{STATUS[r.status].label}</span> {STATUS[r.status].admin}
      </p>

      {r.planRunning && !working && <p role="alert" className={styles.alert}>The Direct Debit has ended but Stripe is still billing for the plan. Stop it below, unless they&rsquo;re signing up again.</p>}
      {others.length > 0 && !started && working && (
        <p role="alert" className={styles.alert}>
          The same email has signed up more than once. Only start one, or they&rsquo;ll be charged twice.{' '}
          {others.map((o) => <Link key={o.customerId} href={`/admin/direct-debits/${o.customerId}`} prefetch={false}>See the other {o.planName} sign-up</Link>)}
        </p>
      )}

      <Actions
        customer={customer}
        business={r.business}
        alive={working}
        email={r.email}
        first={money(withVat(r.plan.setup + r.plan.monthly))}
        kinds={[...(working && !started ? (['start'] as const) : []), ...(r.mandateId ? (['resend', 'check'] as const) : []), ...(working || r.planRunning ? (['cancel'] as const) : [])]}
      />

      <div className={styles.columns}>
        <section>
          <h2>Customer</h2>
          <Facts
            facts={[
              fact('Name', r.contactName),
              fact('Email', r.email),
              fact('Phone', r.phone),
              fact('Address', r.address && [r.address.line1, r.address.line2, r.address.city, r.address.postal_code].filter(Boolean).join(', ')),
              fact('Account name', r.accountName),
              fact('Sort code', r.sortCode),
              fact('Account number', r.accountLast4 && `****${r.accountLast4}`),
            ]}
          />
        </section>
        <section>
          <h2>Direct Debit</h2>
          <Facts
            facts={[
              fact('Our reference', r.reference),
              fact('Bank reference', r.mandateReference),
              fact('Next payment', next ? day(next) : !working ? 'None can be taken' : started ? 'None due' : 'Payments haven’t started'),
              ...paymentFacts(r.plan, r.statementName, NOTICE_DAYS, r.startedAt).filter((f) => !f.label.startsWith('First payment date') && !f.label.startsWith('Notice')),
            ]}
          />
          {r.mandateId && (
            <p className={styles.links}>
              <a href={`/admin/direct-debits/${customer}/pdf`} download>Download the confirmation (PDF)</a>
              {r.mandateUrl && <a href={r.mandateUrl} target="_blank" rel="noopener noreferrer">See the signed Instruction at Stripe</a>}
            </p>
          )}
        </section>
      </div>

      <section>
        <h2>Payments</h2>
        {payments.length ? (
          <div className={styles.scroll} tabIndex={0} role="region" aria-label="Payments">
            <table className={styles.table}>
              <thead><tr><th scope="col">Date</th><th scope="col">Amount</th><th scope="col">Result</th></tr></thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}><td>{day(p.created)}</td><td>{money(p.amount)}</td><td data-state={p.state}>{p.state}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className={styles.quiet}>Nothing has been taken.</p>
        )}
      </section>

      <section>
        <h2>Proof of what they agreed</h2>
        <Facts
          facts={[
            { label: 'Record', value: SEAL[r.seal] },
            fact('Signed', r.signedAt && `${ukDateTime(r.signedAt)} UK time (${utc(r.signedAt)})`),
            fact('Boxes ticked', [r.agreed.debit && 'pay by Direct Debit', r.agreed.authority && 'account is theirs to use', 'for business and plan terms'].filter(Boolean).join(', ')),
            fact('Signature', r.signature && (r.signature.path ? 'Drawn, shown below' : `Typed: ${r.signature.name}`)),
            fact('Plan terms version', m.terms_version),
            fact('Guarantee version', m.guarantee_version),
            fact('Authority wording version', m.authority_version),
            fact('Internet address used', m.terms_accepted_ip),
            { label: 'Confirmation email', value: emailed },
            fact('PDF fingerprint (SHA-256)', m.pdf_sha256),
          ]}
        />
        {r.signature?.path && (
          <svg viewBox={`0 0 ${PAD.width} ${PAD.height}`} role="img" aria-label={`Signature of ${r.contactName}`} className={styles.signature}>
            <path d={r.signature.path} />
          </svg>
        )}
      </section>

      <section>
        <h2>History</h2>
        {!log.intact && <p role="alert" className={styles.bad}>A line in this history has been edited in Stripe.</p>}
        {log.entries.length ? (
          <ol className={styles.history}>
            {log.entries.map((e, i) => (
              <li key={i}><time dateTime={e.at.toISOString()}>{ukDateTime(e.at)}</time> {e.text}</li>
            ))}
          </ol>
        ) : (
          <p className={styles.quiet}>Signed up before the history was kept.</p>
        )}
      </section>
    </main>
  );
}
