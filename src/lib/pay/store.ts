import { randomBytes } from 'node:crypto';
import type Stripe from 'stripe';
import { sha256 } from '@/lib/directDebit/security';
import {
  type BoughtItem,
  type DiscountCode,
  type LinkDetails,
  type LinkItem,
  type Payer,
  chosenItems,
  codeProblem,
  money,
  normaliseCode,
  priceBasket,
  sumOf,
  summary,
  takesOff,
} from './basket';
import { doublePaymentEmail, paidInboxEmail, receiptEmail } from './emails';

/*
  Stripe is the only store, as it is for Direct Debits.

  A payment link is a Stripe product whose ID holds the link's own address, with
  the items kept in its metadata. A discount code is a Stripe coupon whose ID is
  the code. Neither is used by Stripe's own shop features: the prices sent to
  Stripe are always worked out here, by basket.ts.

  1. createLink      Adam makes a link
  2. startPayment    the customer's basket becomes a Stripe payment page
  3. recordPayment   Stripe says it's paid: saves that and sends both emails
*/

const KIND = 'kind';
const LINK = 'webminor_payment_link';
const CODE = 'webminor_discount_code';
const PREFIX = 'webminor-pay-';

export const isLinkId = (id: unknown): id is string => typeof id === 'string' && /^[A-Za-z0-9_-]{12}$/.test(id);
const newLinkId = () => randomBytes(9).toString('base64url');

/** A short reference for people to quote. It can't be turned back into the link. */
export function linkReference(id: string): string {
  const letters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const hash = Buffer.from(sha256(`webminor-payment:${id}`), 'hex');
  return `WP${[...hash.subarray(0, 8)].map((b) => letters[b % letters.length]).join('')}`;
}

/* Stripe allows 50 notes of 500 characters on anything. Longer things are cut
   into pieces. Base64 keeps every character safe wherever the cuts fall. */
const PIECES = 18;
const keyOf = (name: string, n: number) => `${name}_${String(n + 1).padStart(2, '0')}`;

export function pack(name: string, value: unknown): Stripe.Metadata | null {
  const text = Buffer.from(JSON.stringify(value)).toString('base64url');
  if (text.length > PIECES * 500) return null;
  return Object.fromEntries(Array.from({ length: Math.ceil(text.length / 500) }, (_, n) => [keyOf(name, n), text.slice(n * 500, n * 500 + 500)]));
}

/** The same pieces, with the ones a shorter value no longer needs wiped. */
const replace = (name: string, pieces: Stripe.Metadata): Stripe.Metadata => ({
  ...Object.fromEntries(Array.from({ length: PIECES }, (_, n) => [keyOf(name, n), ''])),
  ...pieces,
});

export function unpack<T>(name: string, m: Stripe.Metadata): T | null {
  const text = Array.from({ length: PIECES }, (_, n) => m[keyOf(name, n)] ?? '').join('');
  try {
    return text ? (JSON.parse(Buffer.from(text, 'base64url').toString()) as T) : null;
  } catch {
    return null;
  }
}

/** What was paid for, fixed at the moment the customer went to pay. */
export interface Order {
  items: BoughtItem[];
  subtotal: number;
  discount: number;
  total: number;
  vat: number;
  code: string;
  payer: Payer;
}

export interface Payment extends Order {
  sessionId: string;
  paymentIntent: string;
  at: Date;
  address: string;
}

export interface PayLink extends LinkDetails {
  id: string;
  reference: string;
  createdAt: number;
  active: boolean;
  /** A Stripe payment page that may still be open. */
  openSession: string;
  payment: Payment | null;
  /** When the link was last emailed from the private area. */
  emailedAt: string;
  /** The receipt's email ID, for its delivery. */
  receiptMail: string;
}

const isMissing = (err: unknown) => (err as Stripe.errors.StripeError).code === 'resource_missing';

function toLink(p: Stripe.Product): PayLink | null {
  const m = p.metadata;
  const items = unpack<LinkItem[]>('items', m);
  if (m[KIND] !== LINK || !items) return null;
  const order = m.paid_session ? unpack<Order>('order', m) : null;
  const id = p.id.slice(PREFIX.length);
  return {
    id,
    reference: linkReference(id),
    createdAt: p.created,
    items,
    name: m.customer_name ?? '',
    email: m.customer_email ?? '',
    active: p.active,
    openSession: m.open_session ?? '',
    payment: order && { ...order, sessionId: m.paid_session, paymentIntent: m.paid_intent ?? '', at: new Date(m.paid_at), address: m.paid_address ?? '' },
    emailedAt: m.emailed_at ?? '',
    receiptMail: m.mail_receipt ?? '',
  };
}

export async function getLink(stripe: Stripe, id: string): Promise<PayLink | null> {
  if (!isLinkId(id)) return null;
  try {
    const p = (await stripe.products.retrieve(PREFIX + id)) as Stripe.Product | Stripe.DeletedProduct;
    return p.deleted ? null : toLink(p);
  } catch (err) {
    if (isMissing(err)) return null;
    throw err;
  }
}

/** Every link, newest first. There's no limit: code counts depend on the oldest ones too, and
 *  Stripe may list the products its payment pages make in among them. */
export async function listLinks(stripe: Stripe): Promise<PayLink[]> {
  const links: PayLink[] = [];
  for await (const product of stripe.products.list({ limit: 100 })) {
    const link = toLink(product);
    if (link) links.push(link);
  }
  return links.sort((a, b) => b.createdAt - a.createdAt);
}

const TOO_LONG = 'That’s too much text for one link. Shorten the details, or split it into two links.';

/** How a link reads in Stripe itself. */
const productWords = ({ items, name }: LinkDetails) => ({
  name: `Payment link: ${summary(items)}`.slice(0, 200),
  description: `${money(sumOf(items))}${name ? ` for ${name}` : ''}. Made in the WebMinor private area, so change it there.`,
});

export async function createLink(stripe: Stripe, link: LinkDetails): Promise<{ id: string } | { error: string }> {
  const items = pack('items', link.items);
  if (!items) return { error: TOO_LONG };
  const id = newLinkId();
  await stripe.products.create({
    id: PREFIX + id,
    ...productWords(link),
    metadata: { [KIND]: LINK, ...items, ...(link.name && { customer_name: link.name }), ...(link.email && { customer_email: link.email }) },
  });
  return { id };
}

/** Closes a payment page that's still open, so nobody can pay an old price. False if it has been paid. */
async function closeOpenPage(stripe: Stripe, link: PayLink, origin: string): Promise<boolean> {
  if (!link.openSession) return true;
  try {
    await stripe.checkout.sessions.expire(link.openSession);
    return true;
  } catch {
    // Stripe refuses when the page has already closed, or has been paid.
    const session = await stripe.checkout.sessions.retrieve(link.openSession);
    if (session.status === 'complete') {
      await recordPayment(stripe, session.id, origin).catch(() => null);
      return false;
    }
    if (session.status === 'open') throw new Error('An open payment page could not be closed');
    return true;
  }
}

export type Change = 'done' | 'paid' | 'gone';

/** Changes an unpaid link. The address the customer already has stays the same. */
export async function saveLink(stripe: Stripe, id: string, next: LinkDetails, origin: string): Promise<Change | { error: string }> {
  const link = await getLink(stripe, id);
  if (!link) return 'gone';
  const items = pack('items', next.items);
  if (!items) return { error: TOO_LONG };
  if (link.payment) return 'paid';
  // Changed first, then any payment page is closed. startPayment does it the other way
  // round, so whichever of the two is quicker, no page is left open at the old price.
  const saved = await stripe.products.update(PREFIX + id, {
    ...productWords(next),
    metadata: { ...replace('items', items), customer_name: next.name, customer_email: next.email },
  });
  return (await closeOpenPage(stripe, toLink(saved) ?? link, origin)) ? 'done' : 'paid';
}

export async function setLinkActive(stripe: Stripe, id: string, active: boolean, origin: string): Promise<Change> {
  const link = await getLink(stripe, id);
  if (!link) return 'gone';
  if (link.payment) return 'paid';
  // Switched off first, so nobody can open a new payment page while the old one closes.
  const saved = await stripe.products.update(PREFIX + id, { active });
  return active || (await closeOpenPage(stripe, toLink(saved) ?? link, origin)) ? 'done' : 'paid';
}

/** Deletes an unpaid link for good. A paid one stays: it's the record of the payment. */
export async function deleteLink(stripe: Stripe, id: string, origin: string): Promise<Change> {
  const change = await setLinkActive(stripe, id, false, origin);
  if (change === 'done') await stripe.products.del(PREFIX + id);
  return change;
}

export const noteEmailed = (stripe: Stripe, id: string) => stripe.products.update(PREFIX + id, { metadata: { emailed_at: new Date().toISOString() } });

/* ---- Discount codes ---- */

export interface CodeWithUse extends StoredCode {
  uses: number;
  saved: number;
}

interface StoredCode extends DiscountCode {
  createdAt: number;
}

/** The payments that used a code. One deleted and made again starts from nothing. */
const usesOf = (code: StoredCode, links: PayLink[]): Payment[] =>
  links.flatMap((l) => (l.payment?.code === code.code && l.payment.at.getTime() >= code.createdAt * 1000 ? [l.payment] : []));

function toCode(c: Stripe.Coupon): StoredCode | null {
  const m = c.metadata ?? {};
  if (m[KIND] !== CODE) return null;
  return {
    code: c.id,
    kind: c.percent_off ? 'percent' : 'amount',
    value: c.percent_off ?? c.amount_off ?? 0,
    minimum: Number(m.minimum ?? 0),
    ends: m.ends ? Number(m.ends) : null,
    oncePerCustomer: m.once_per_customer === 'yes',
    maxUses: Number(m.max_uses ?? 0),
    active: m.active === 'yes',
    createdAt: c.created,
  };
}

async function findCode(stripe: Stripe, code: string): Promise<StoredCode | null> {
  if (!/^[A-Z0-9]{3,20}$/.test(code)) return null;
  try {
    const c = (await stripe.coupons.retrieve(code)) as Stripe.Coupon | Stripe.DeletedCoupon;
    return c.deleted ? null : toCode(c);
  } catch (err) {
    if (isMissing(err)) return null;
    throw err;
  }
}

/** A code the customer typed, checked against everything but the size of their basket. */
export async function checkCode(stripe: Stripe, raw: string, email: string): Promise<{ ok: true; code: DiscountCode } | { ok: false; error: string }> {
  const code = await findCode(stripe, normaliseCode(raw));
  const used = code && (code.maxUses > 0 || code.oncePerCustomer) ? usesOf(code, await listLinks(stripe)) : [];
  const error = codeProblem(code, Date.now() / 1000, used.length, Boolean(email) && used.some((p) => p.payer.email === email));
  return error || !code ? { ok: false, error: error ?? '' } : { ok: true, code };
}

/** Every code, newest first, with what it has been used for. */
export function withUse(coupons: Stripe.Coupon[], links: PayLink[]): CodeWithUse[] {
  return coupons
    .flatMap((c) => {
      const code = toCode(c);
      if (!code) return [];
      const used = usesOf(code, links);
      return [{ ...code, uses: used.length, saved: used.reduce((sum, p) => sum + p.discount, 0) }];
    })
    .sort((a, b) => b.createdAt - a.createdAt);
}

export async function listCodes(stripe: Stripe): Promise<CodeWithUse[]> {
  const [coupons, links] = await Promise.all([stripe.coupons.list({ limit: 100 }).autoPagingToArray({ limit: 1000 }), listLinks(stripe)]);
  return withUse(coupons, links);
}

/** False when there's already one with that name. */
export async function createCode(stripe: Stripe, d: DiscountCode): Promise<boolean> {
  try {
    await stripe.coupons.create({
      id: d.code,
      name: `${d.code}: ${takesOff(d)} off`,
      duration: 'once',
      ...(d.kind === 'percent' ? { percent_off: d.value } : { amount_off: d.value, currency: 'gbp' }),
      metadata: {
        [KIND]: CODE,
        active: 'yes',
        once_per_customer: d.oncePerCustomer ? 'yes' : 'no',
        ...(d.minimum && { minimum: String(d.minimum) }),
        ...(d.ends && { ends: String(d.ends) }),
        ...(d.maxUses && { max_uses: String(d.maxUses) }),
      },
    });
    return true;
  } catch (err) {
    if ((err as Stripe.errors.StripeError).code === 'resource_already_exists') return false;
    throw err;
  }
}

export async function setCodeActive(stripe: Stripe, code: string, active: boolean): Promise<boolean> {
  if (!(await findCode(stripe, code))) return false;
  await stripe.coupons.update(code, { metadata: { active: active ? 'yes' : 'no' } });
  return true;
}

/** Receipts keep the code they used, so a deleted one leaves no gap in the records. */
export async function deleteCode(stripe: Stripe, code: string): Promise<boolean> {
  if (!(await findCode(stripe, code))) return false;
  await stripe.coupons.del(code);
  return true;
}

/* ---- Paying ---- */

export type Started = { url: string } | { error: string; status: number; reload?: boolean };

/** Turns a basket into a Stripe payment page. Every price comes from the link, never from the browser. */
export async function startPayment(
  stripe: Stripe,
  id: string,
  { removed, rawCode, payer, expected }: { removed: number[]; rawCode: string; payer: Payer; expected: number },
  origin: string,
): Promise<Started> {
  const link = await getLink(stripe, id);
  if (!link || (!link.active && !link.payment)) return { error: 'This payment link has been switched off.', status: 410, reload: true };
  if (link.payment) return { error: 'This has already been paid. Thank you.', status: 409, reload: true };

  const found = rawCode ? await checkCode(stripe, rawCode, payer.email) : null;
  if (found && !found.ok) return { error: found.error, status: 400 };
  const basket = priceBasket(chosenItems(link.items, removed), found?.code ?? null);
  if (!basket.ok) return { error: basket.error, status: 400 };
  // The link was changed while the page was open. Nobody pays a price they haven't seen.
  if (basket.total !== expected) return { error: `The price has changed to ${money(basket.total)}. Check your basket before you pay.`, status: 409, reload: true };

  const order: Order = {
    items: basket.items,
    subtotal: basket.subtotal,
    discount: basket.discount,
    total: basket.total,
    vat: basket.vat,
    code: found?.code.code ?? '',
    payer,
  };
  const pieces = pack('order', order);
  if (!pieces) return { error: 'There’s too much in this basket to take online.', status: 400 };
  // One open payment page for each link, so it can't be paid twice from two tabs.
  if (!(await closeOpenPage(stripe, link, origin))) return { error: 'This has already been paid. Thank you.', status: 409, reload: true };

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    locale: 'en-GB',
    // Cards, with Apple Pay and Google Pay. Nothing that takes days to arrive.
    allowed_payment_method_types: ['card'],
    adaptive_pricing: { enabled: false },
    billing_address_collection: 'required',
    // Stripe's shortest is 30 minutes. A page left open keeps its price and its code, so it isn't left for long.
    expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
    customer_email: payer.email,
    client_reference_id: link.reference,
    line_items: basket.items.map((item) => ({
      quantity: 1,
      price_data: {
        currency: 'gbp',
        unit_amount: item.paid,
        product_data: {
          name: item.name,
          ...(item.paid !== item.price && { description: `${money(item.price)} less ${money(item.price - item.paid)} with code ${order.code}` }),
        },
      },
    })),
    metadata: { payment_link: link.id, ...pieces },
    payment_intent_data: {
      description: `${summary(basket.items)} (${link.reference})`,
      metadata: { payment_link: link.id, reference: link.reference, customer: payer.business || payer.name, ...(order.code && { discount_code: order.code }) },
    },
    success_url: `${origin}/api/pay/return?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/pay/${link.id}`,
  });
  if (!session.url) throw new Error('Stripe returned no address for the payment page');
  await stripe.products.update(PREFIX + id, { metadata: { open_session: session.id } });
  // Adam may have changed the link or switched it off in the last second.
  const now = await getLink(stripe, id);
  if (!now?.active || now.payment || JSON.stringify(now.items) !== JSON.stringify(link.items)) {
    await stripe.checkout.sessions.expire(session.id);
    return { error: 'This basket has just been changed. Check it before you pay.', status: 409, reload: true };
  }
  return { url: session.url };
}

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : (v?.id ?? ''));
const oneLine = (a: Stripe.Address | null | undefined) => (a ? [a.line1, a.line2, a.city, a.state, a.postal_code].filter(Boolean).join(', ') : '');

/**
 * Saves a payment and sends the receipt. Runs from Stripe's webhook and from the
 * customer's return, whichever comes first, so doing it twice changes nothing
 * and sends nothing twice. Gives back the link's ID, or null if it isn't paid.
 */
export async function recordPayment(stripe: Stripe, sessionId: string, origin: string): Promise<string | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['payment_intent.latest_charge'] });
  const m = session.metadata ?? {};
  const order = unpack<Order>('order', m);
  if (session.mode !== 'payment' || session.payment_status !== 'paid' || !order || !isLinkId(m.payment_link)) return null;
  const id = m.payment_link;
  const link = await getLink(stripe, id);
  if (link?.payment?.sessionId === sessionId && link.receiptMail) return id;

  const intent = typeof session.payment_intent === 'object' ? session.payment_intent : null;
  const charge = typeof intent?.latest_charge === 'object' ? intent.latest_charge : null;
  const payment: Payment = {
    ...order,
    sessionId,
    paymentIntent: idOf(session.payment_intent),
    // When the card was charged, which can be well before Stripe manages to tell us.
    at: charge ? new Date(charge.created * 1000) : new Date(),
    address: oneLine(session.customer_details?.address).slice(0, 500),
  };
  const reference = linkReference(id);
  if (link?.payment && link.payment.sessionId !== sessionId) {
    const told = await doublePaymentEmail(payment, reference);
    if (!told.ok) throw new Error('Could not email about a link paid twice');
    return id;
  }
  if (link?.payment) payment.at = link.payment.at;
  else if (link) {
    await stripe.products.update(PREFIX + id, {
      metadata: {
        ...pack('order', order),
        paid_session: sessionId,
        paid_intent: payment.paymentIntent,
        paid_at: payment.at.toISOString(),
        paid_address: payment.address,
        open_session: '',
      },
    });
  }

  const receipt = await receiptEmail(payment, reference, `receipt-${sessionId}`);
  // Both of these run at once sometimes, and the other one may be sending it. Adam is only told once it's certain.
  if (!receipt.ok && receipt.retry) throw new Error('Payment saved, but the receipt needs another try');
  const inbox = await paidInboxEmail(payment, reference, receipt.ok, link ? `${origin}/admin/payment-links/${id}` : null);
  if (!inbox.ok) throw new Error('Payment saved, but the inbox email needs another try');
  // Marked last: until both emails are dealt with, Stripe's next try sends them.
  if (link) await stripe.products.update(PREFIX + id, { metadata: { mail_receipt: receipt.ok ? (receipt.id ?? 'sent-earlier') : 'refused' } });
  return id;
}

/** Sends the receipt again. One a minute at most, however often the button is pressed. */
export async function resendReceipt(stripe: Stripe, link: PayLink): Promise<boolean> {
  if (!link.payment) return false;
  const mail = await receiptEmail(link.payment, link.reference, `receipt-again-${link.id}-${Math.floor(Date.now() / 60_000)}`);
  if (mail.ok && mail.id) await stripe.products.update(PREFIX + link.id, { metadata: { mail_receipt: mail.id } });
  return mail.ok;
}
