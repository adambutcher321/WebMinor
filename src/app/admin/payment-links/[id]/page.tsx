import type { Metadata } from 'next';
import { headers } from 'next/headers';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { paymentState, requireAdmin } from '@/lib/directDebit/admin';
import { ukDateTime } from '@/lib/directDebit/dates';
import { deliveryOf } from '@/lib/directDebit/emails';
import { siteOrigin } from '@/lib/directDebit/security';
import { isLiveKey } from '@/lib/directDebit/stripe';
import { money, sumOf, summary } from '@/lib/pay/basket';
import { receiptTotals } from '@/lib/pay/emails';
import { getLink } from '@/lib/pay/store';
import styles from '../../admin.module.css';
import AdminNav from '../../AdminNav';
import CopyLink from '../../CopyLink';
import LinkForm from '../LinkForm';
import LinkActions from './LinkActions';

export const metadata: Metadata = { title: 'Payment link', robots: { index: false, follow: false }, referrer: 'no-referrer' };

const DELIVERY = { delivered: 'Delivered', 'on its way': 'On its way', bounced: 'Not delivered: check the address', unknown: 'Sent' };

export default async function PaymentLinkPage({ params }: PageProps<'/admin/payment-links/[id]'>) {
  const stripe = await requireAdmin();
  const link = await getLink(stripe, (await params).id);
  if (!link) notFound();
  const h = await headers();
  const url = `${siteOrigin(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`)}/pay/${link.id}`;
  const pay = link.payment;
  const [intent, receipt] = pay
    ? await Promise.all([
        pay.paymentIntent ? stripe.paymentIntents.retrieve(pay.paymentIntent, { expand: ['latest_charge'] }).catch(() => null) : null,
        link.receiptMail ? deliveryOf(link.receiptMail) : null,
      ])
    : [null, null];
  const state = intent ? paymentState(intent, 'card') : 'Paid';

  return (
    <main className={styles.page}>
      <AdminNav current="/admin/payment-links" />
      <Link href="/admin/payment-links" prefetch={false} className={styles.plain}>All payment links</Link>
      <h1 className={styles.title}>{summary(link.items)}</h1>
      <p className={styles.state}>
        <span className={styles.badge} data-status={pay ? (state === 'Paid' ? 'active' : 'failed') : link.active ? 'pending' : 'off'}>{pay ? state : link.active ? 'Waiting' : 'Switched off'}</span>
        {pay ? `${money(pay.total)} on ${ukDateTime(pay.at)}` : `${money(sumOf(link.items))}, not paid yet`}
      </p>

      {pay ? (
        <>
          <LinkActions link={link.id} kinds={['receipt']} email={pay.payer.email} />
          <div className={styles.columns}>
            <section>
              <h2>What they paid for</h2>
              <dl className={styles.facts}>
                {pay.items.map((i, n) => <div key={n}><dt>{i.name}</dt><dd>{money(i.price)}</dd></div>)}
                {receiptTotals(pay).map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
              </dl>
            </section>
            <section>
              <h2>Who paid</h2>
              <dl className={styles.facts}>
                {pay.payer.business && <div><dt>Business</dt><dd>{pay.payer.business}</dd></div>}
                <div><dt>Name</dt><dd>{pay.payer.name}</dd></div>
                <div><dt>Email</dt><dd>{pay.payer.email}</dd></div>
                {pay.address && <div><dt>Card address</dt><dd>{pay.address}</dd></div>}
                <div><dt>Receipt email</dt><dd>{receipt ? DELIVERY[receipt] : 'Not sent yet'}</dd></div>
                <div><dt>Reference</dt><dd>{link.reference}</dd></div>
              </dl>
            </section>
          </div>
          <section>
            <h2>Refunds</h2>
            <p className={styles.quiet}>Refund a payment in Stripe: open it, then press Refund. This page shows it once Stripe has.</p>
            {pay.paymentIntent && (
              <p className={styles.links}><a href={`https://dashboard.stripe.com/${isLiveKey() ? '' : 'test/'}payments/${pay.paymentIntent}`} target="_blank" rel="noopener noreferrer">Open this payment in Stripe</a></p>
            )}
          </section>
        </>
      ) : (
        <>
          <div className={styles.ready}>
            <p><strong>{link.active ? 'The link to send' : 'This link is switched off'}</strong><span>{url}</span></p>
            {link.active && (
              <div>
                <CopyLink url={url} className={styles.primary} />
                <a href={url} target="_blank" className={styles.plain}>See what they see</a>
              </div>
            )}
          </div>
          <LinkActions link={link.id} kinds={link.active ? ['email', 'check', 'off', 'delete'] : ['on', 'delete']} email={link.email} />
          {link.emailedAt && <p className={styles.quiet}>Last emailed {ukDateTime(new Date(link.emailedAt))}.</p>}
          <section aria-labelledby="change">
            <h2 id="change">Change it</h2>
            <LinkForm
              id={link.id}
              initial={{
                items: link.items.map((i) => ({ name: i.name, details: i.details, amount: (i.price / 100).toFixed(2).replace(/\.00$/, ''), vat: i.vat ? 'includes' : 'none', optional: i.optional })),
                name: link.name,
                email: link.email,
              }}
            />
          </section>
        </>
      )}
    </main>
  );
}
