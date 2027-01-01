import type Stripe from 'stripe';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { ADMIN_COOKIE, readToken } from './security';
import { type DebitRecord, getRecord, otherSignUps, syncMandate } from './signUp';
import type { DebitStatus } from './status';
import { getStripe } from './stripe';

/* Adam's area. There is one user and no password: signing in means opening a
   link sent to the WebMinor inbox. Every page and every action calls this
   first, so nothing relies on a page having been the way in. */
export async function requireAdmin(): Promise<Stripe> {
  // The cookie is read first, always. A build without a Stripe key would
  // otherwise never see that this page differs by visitor, and freeze it.
  const pass = (await cookies()).get(ADMIN_COOKIE)?.value;
  const stripe = getStripe();
  if (!stripe || readToken('admin', pass) !== 'webminor') redirect('/admin/sign-in');
  return stripe;
}

export const isCustomerId = (id: unknown): id is string => typeof id === 'string' && /^cus_\w{1,64}$/.test(id);

export interface ListRow {
  customerId: string;
  reference: string;
  business: string;
  contactName: string;
  email: string;
  planName: string;
  monthly: number;
  status: DebitStatus;
  signedAt: string | null;
  /** Both in seconds, when Stripe takes the payment. The money arrives days later. */
  next: number | null;
  last: { at: number; amount: number } | null;
  failed: number;
  /** The bank has ended the Direct Debit but the plan is still billing. */
  stuck: boolean;
}

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : v?.id);
const MAX = 1000;

const RUNNING = new Set(['active', 'past_due', 'trialing', 'unpaid']);
const nextDate = (subs: Stripe.Subscription[]) => {
  const live = subs.find((s) => RUNNING.has(s.status) && !s.cancel_at_period_end);
  return live?.items.data[0]?.current_period_end ?? null;
};

export type PaymentState = 'Paid' | 'Being collected' | 'Failed' | 'Refunded' | 'Partly refunded' | 'Disputed' | 'Taken back by the bank' | 'Cancelled' | 'Not taken yet';

/** Stripe's own record of the payment. A bill that is "open" can be failed or still on its way, so bills aren't used. */
export function paymentState(p: Stripe.PaymentIntent, by: 'bank' | 'card' = 'bank'): PaymentState {
  const charge = typeof p.latest_charge === 'object' ? p.latest_charge : null;
  if (charge?.disputed) return by === 'card' ? 'Disputed' : 'Taken back by the bank';
  if (charge?.refunded) return 'Refunded';
  if (charge?.amount_refunded) return 'Partly refunded';
  if (p.status === 'succeeded') return 'Paid';
  if (p.status === 'processing') return 'Being collected';
  if (p.status === 'canceled') return 'Cancelled';
  return p.last_payment_error ? 'Failed' : 'Not taken yet';
}

export async function listDirectDebits(stripe: Stripe): Promise<ListRow[]> {
  const page = { limit: 100 } as const;
  const [customers, subscriptions, payments] = await Promise.all([
    stripe.customers.list(page).autoPagingToArray({ limit: MAX }),
    stripe.subscriptions.list({ ...page, status: 'all' }).autoPagingToArray({ limit: MAX }),
    stripe.paymentIntents.list({ ...page, expand: ['data.latest_charge'] }).autoPagingToArray({ limit: MAX }),
  ]);
  const mine = customers.filter((c) => c.metadata.plan);

  // Anything still waiting is checked with Stripe, in case a webhook was missed.
  const waiting = mine.filter((c) => c.metadata.signed_session && (c.metadata.mandate_status ?? 'pending') === 'pending').slice(0, 20);
  const fresh = new Map(
    await Promise.all(waiting.map(async (c) => [c.id, (await syncMandate(stripe, c.id).catch(() => null))?.status] as const)),
  );

  const dayAgo = Date.now() / 1000 - 24 * 60 * 60;
  return mine.map((c) => {
    const m = c.metadata;
    const theirs = payments.filter((p) => idOf(p.customer) === c.id);
    const last = theirs.filter((p) => paymentState(p) === 'Paid').sort((a, b) => b.created - a.created)[0];
    const unfinished: DebitStatus = m.signed_session ? 'pending' : c.created < dayAgo ? 'expired' : 'draft';
    const status: DebitStatus = fresh.get(c.id) ?? (m.mandate_status as DebitStatus | undefined) ?? unfinished;
    const working = status === 'pending' || status === 'active';
    const plans = subscriptions.filter((s) => idOf(s.customer) === c.id);
    return {
      customerId: c.id,
      reference: m.reference ?? '',
      business: c.name ?? m.business ?? '',
      contactName: m.contact_name ?? '',
      email: c.email ?? '',
      planName: m.plan_name ?? '',
      monthly: Number(m.monthly),
      status,
      signedAt: m.terms_accepted_at ?? null,
      next: working ? nextDate(plans) : null,
      stuck: !working && plans.some((s) => RUNNING.has(s.status)),
      last: last ? { at: last.created, amount: last.amount } : null,
      failed: theirs.filter((p) => ['Failed', 'Taken back by the bank'].includes(paymentState(p))).length,
    };
  });
}

export interface PaymentRow {
  id: string;
  created: number;
  amount: number;
  state: PaymentState;
}

export interface Detail {
  record: DebitRecord;
  payments: PaymentRow[];
  next: number | null;
  others: { customerId: string; planName: string }[];
}

export async function getDetail(stripe: Stripe, customerId: string): Promise<Detail | null> {
  const record = await getRecord(stripe, customerId).catch((err) => {
    if (err.code === 'resource_missing') return null;
    throw err;
  });
  if (!record) return null;
  const [subscriptions, others, payments] = await Promise.all([
    stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 100 }),
    otherSignUps(stripe, record),
    stripe.paymentIntents.list({ customer: customerId, limit: 100, expand: ['data.latest_charge'] }),
  ]);
  return {
    record,
    payments: payments.data.map((p) => ({ id: p.id, created: p.created, amount: p.amount, state: paymentState(p) })),
    next: record.status === 'pending' || record.status === 'active' ? nextDate(subscriptions.data) : null,
    others,
  };
}
