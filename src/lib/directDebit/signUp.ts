import type Stripe from 'stripe';
import { confirmationPdf } from '@/lib/pdf/DirectDebitConfirmation';
import { type MailResult, REFUSED, SENT_EARLIER, customerConfirmation, inboxSignedUp } from './emails';
import { checkSeal, logUpdate, makeSeal, publicReference, record, type SealCheck } from './evidence';
import type { SignUpInput } from './fields';
import { AUTHORITY, GUARANTEE, REFERENCE_PREFIX, STATEMENT_NAME } from './official';
import { PLAN_TERMS_VERSION, type SignUpPlan } from './plans';
import { sha256 } from './security';
import { decodeSignature, signaturePath } from './signature';
import { type DebitStatus, mandateStatus } from './status';
import { startToken } from './stripe';

/*
  Stripe is the only store. The plan, the price agreed and the evidence are kept
  on the Stripe customer as metadata, so there is no database to run and no bank
  details ever reach this site.

  1. createSignUp     the form: makes the customer and Stripe's bank details page
  2. recordSignUp     back from Stripe: saves the Direct Debit and sends the emails
  3. startPayments    Adam's button: the set-up fee and the monthly plan begin
  4. syncMandate      the bank answers, or anything changes later
*/

const VAT_PERCENT = 20;

export async function createSignUp(
  stripe: Stripe,
  plan: SignUpPlan,
  who: SignUpInput,
  { origin, ip, attempt }: { origin: string; ip: string; attempt: string },
): Promise<string> {
  const name = `${who.firstName} ${who.lastName}`;
  // The same press sent twice (a double click, a dropped connection) gives Stripe
  // the same key, so it answers with the first result and makes nothing new.
  const key = sha256(JSON.stringify([attempt, plan.slug, who])).slice(0, 40);
  const signature = who.signMethod === 'drawn' ? who.signature : '';

  const customer = await stripe.customers.create(
    {
      name: who.business,
      email: who.email,
      ...(who.phone && { phone: who.phone }),
      metadata: {
        contact_name: name,
        first_name: who.firstName,
        last_name: who.lastName,
        // As typed at sign-up. The customer's own fields can be edited in Stripe later; these are sealed.
        business: who.business,
        email_given: who.email,
        ...(who.phone && { phone_given: who.phone }),
        plan: plan.slug,
        plan_name: plan.name,
        // The price agreed today, in pounds before VAT, whatever the site says later.
        monthly: String(plan.monthly),
        setup: String(plan.setup),
        minimum_months: String(plan.minimumMonths),
        terms_version: PLAN_TERMS_VERSION,
        guarantee_version: GUARANTEE.version,
        authority_version: AUTHORITY.version,
        agreed: 'direct-debit, account-authority, business-plan-terms',
        sign_method: who.signMethod,
        ...(who.signMethod === 'typed' && { sign_name: who.signName }),
        ...Object.fromEntries([0, 1, 2].filter((n) => signature.length > n * 500).map((n) => [`sign_${n + 1}`, signature.slice(n * 500, n * 500 + 500)])),
        business_customer: 'confirmed',
      },
    },
    { idempotencyKey: `customer-${key}` },
  );

  // A repeated press gets Stripe's first answer back, from before the agreement
  // was sealed, so look again before writing anything over it.
  const saved = await stripe.customers.retrieve(customer.id);
  if (!saved.deleted && !saved.metadata.seal) {
    const more: Stripe.Metadata = {
      reference: publicReference(customer.id),
      // Stripe's clock, not the visitor's.
      terms_accepted_at: new Date(customer.created * 1000).toISOString(),
      terms_accepted_ip: ip,
    };
    const all = { ...customer.metadata, ...more };
    more.seal = makeSeal(customer.id, all);
    await stripe.customers.update(customer.id, { metadata: { ...more, ...logUpdate(customer.id, all, 'Agreement signed on the website. Sent to Stripe for bank details.') } });
  }

  const session = await stripe.checkout.sessions.create(
    {
      mode: 'setup',
      currency: 'gbp',
      locale: 'en-GB',
      // Bacs Direct Debit also has to be switched on in Stripe's payment method settings.
      allowed_payment_method_types: ['bacs_debit'],
      payment_method_options: { bacs_debit: { mandate_options: { reference_prefix: REFERENCE_PREFIX } } },
      customer: customer.id,
      client_reference_id: publicReference(customer.id),
      success_url: `${origin}/api/direct-debit/return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/start/${plan.slug}`,
      custom_text: {
        submit: {
          message: 'Nothing is taken today. Payments start once you have approved your home page, and show as Stripe on your bank statement.',
        },
      },
    },
    { idempotencyKey: `session-${key}` },
  );
  if (!session.url) throw new Error('Stripe returned no address for the bank details page');
  return session.url;
}

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : v?.id);

/** Everything known about one Direct Debit, read from Stripe each time so it is never out of date. */
export interface DebitRecord {
  customerId: string;
  reference: string;
  business: string;
  contactName: string;
  email: string;
  phone: string;
  plan: SignUpPlan;
  signedAt: Date | null;
  signature: { name: string | null; path: string | null } | null;
  /** The boxes they ticked. The form had only the last one before 29 December 2026. */
  agreed: { debit: boolean; authority: boolean; terms: boolean };
  /** When the monthly plan began, from Stripe. Null until payments have been started. */
  startedAt: Date | null;
  /** The plan is still billing, whatever has happened to the Direct Debit. */
  planRunning: boolean;
  seal: SealCheck;
  status: DebitStatus;
  mandateId: string | null;
  /** The Bacs reference, which is on the bank statement beside the name. */
  mandateReference: string | null;
  /** Stripe's copy of the signed Instruction. Only for the customer and Adam. */
  mandateUrl: string | null;
  statementName: string;
  serviceUserNumber: string | null;
  paymentMethod: string | null;
  accountName: string | null;
  /** Only the last pair, like **-**-00. */
  sortCode: string | null;
  accountLast4: string | null;
  address: Stripe.Address | null;
  metadata: Stripe.Metadata;
}

const maskSortCode = (code: string | null | undefined) => {
  const digits = (code ?? '').replace(/\D/g, '');
  return digits.length === 6 ? `**-**-${digits.slice(4)}` : null;
};

const ENDED = new Set(['canceled', 'incomplete_expired']);

async function toRecord(stripe: Stripe, customer: Stripe.Customer, mandate: Stripe.Mandate | null, method: Stripe.PaymentMethod | null, status?: DebitStatus): Promise<DebitRecord> {
  const m = customer.metadata;
  const plans = (await stripe.subscriptions.list({ customer: customer.id, status: 'all', limit: 100 })).data;
  const bacs = mandate?.payment_method_details?.bacs_debit;
  const strokes = m.sign_1 ? decodeSignature(`${m.sign_1}${m.sign_2 ?? ''}${m.sign_3 ?? ''}`) : null;
  return {
    customerId: customer.id,
    reference: m.reference ?? publicReference(customer.id),
    business: m.business ?? customer.name ?? '',
    contactName: m.contact_name ?? '',
    email: customer.email ?? m.email_given ?? '',
    phone: customer.phone ?? '',
    plan: { slug: m.plan, name: m.plan_name, monthly: Number(m.monthly), setup: Number(m.setup), minimumMonths: Number(m.minimum_months) },
    signedAt: m.terms_accepted_at ? new Date(m.terms_accepted_at) : null,
    signature: m.sign_name || strokes ? { name: m.sign_name ?? null, path: strokes && signaturePath(strokes) } : null,
    agreed: { debit: Boolean(m.agreed?.includes('direct-debit')), authority: Boolean(m.agreed?.includes('account-authority')), terms: true },
    startedAt: plans.length ? new Date(Math.min(...plans.map((p) => p.created)) * 1000) : null,
    planRunning: plans.some((p) => !ENDED.has(p.status)),
    seal: checkSeal(customer.id, m),
    status: status ?? (mandate ? mandateStatus(mandate) : 'pending'),
    mandateId: mandate?.id ?? null,
    mandateReference: bacs?.reference ?? null,
    mandateUrl: bacs?.url ?? null,
    statementName: bacs?.display_name || STATEMENT_NAME,
    serviceUserNumber: bacs?.service_user_number ?? null,
    paymentMethod: method?.id ?? idOf(mandate?.payment_method) ?? null,
    accountName: method?.billing_details?.name ?? null,
    sortCode: maskSortCode(method?.bacs_debit?.sort_code),
    accountLast4: method?.bacs_debit?.last4 ?? null,
    address: method?.billing_details?.address ?? customer.address ?? null,
    metadata: m,
  };
}

const ours = (c: Stripe.Customer | Stripe.DeletedCustomer): c is Stripe.Customer => !c.deleted && Boolean(c.metadata.plan);

/** A finished sign-up, read back from Stripe. Null if the bank details were never completed. */
export async function getSignUp(stripe: Stripe, sessionId: string): Promise<DebitRecord | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ['setup_intent.payment_method', 'setup_intent.mandate'] });
  if (session.mode !== 'setup' || session.status !== 'complete') return null;
  const customerId = idOf(session.customer);
  const setup = session.setup_intent as Stripe.SetupIntent | null;
  const methodId = idOf(setup?.payment_method);
  if (!customerId || !methodId) return null;
  const customer = await stripe.customers.retrieve(customerId);
  if (!ours(customer)) return null;
  const mandate = typeof setup?.mandate === 'object' ? setup.mandate : null;
  const method = typeof setup?.payment_method === 'object' ? setup.payment_method : null;
  return { ...(await toRecord(stripe, customer, mandate, method)), paymentMethod: methodId };
}

const DAY = 24 * 60 * 60;

/** Any customer who has used the form, finished or not. */
export async function getRecord(stripe: Stripe, customerId: string): Promise<DebitRecord | null> {
  const customer = await stripe.customers.retrieve(customerId);
  if (!ours(customer)) return null;
  const m = customer.metadata;
  if (m.mandate) {
    const mandate = await stripe.mandates.retrieve(m.mandate, { expand: ['payment_method'] });
    return toRecord(stripe, customer, mandate, typeof mandate.payment_method === 'object' ? mandate.payment_method : null);
  }
  // Signed up before the mandate's ID was kept here.
  if (m.signed_session) return getSignUp(stripe, m.signed_session);
  return toRecord(stripe, customer, null, null, customer.created < Date.now() / 1000 - DAY ? 'expired' : 'draft');
}

/**
 * Saves the new Direct Debit as the customer's way to pay, then emails both
 * sides. Runs from the webhook and from the customer's return, whichever Stripe
 * reaches first, so everything here is safe to do twice, and a step that worked
 * isn't repeated when a later one has to be tried again.
 */
export async function recordSignUp(stripe: Stripe, sessionId: string, origin: string): Promise<DebitRecord | null> {
  const signUp = await getSignUp(stripe, sessionId);
  if (!signUp) return null;
  const { customerId, paymentMethod, address, metadata: m } = signUp;
  if (m.signed_session === sessionId) return signUp;

  await stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethod! },
    ...(address && {
      address: {
        line1: address.line1 ?? '',
        line2: address.line2 ?? '',
        city: address.city ?? '',
        state: address.state ?? '',
        postal_code: address.postal_code ?? '',
        country: address.country ?? '',
      },
    }),
    ...(signUp.mandateId && { metadata: { mandate: signUp.mandateId, mandate_status: signUp.status } }),
  });

  // The PDF is an extra: if it can't be made, the emails still go.
  const madeAt = new Date();
  const pdf = await confirmationPdf(signUp, madeAt).catch((err) => {
    console.error('Direct Debit PDF failed:', (err as Error).message);
    return null;
  });

  const customerMail: MailResult =
    m.mail_customer === REFUSED
      ? { ok: false, retry: false }
      : m.mail_customer
        ? { ok: true, id: m.mail_customer }
        : await customerConfirmation(signUp, pdf, `signed-customer-${sessionId}`);
  const inboxMail: MailResult = m.mail_inbox
    ? { ok: true, id: m.mail_inbox }
    : await inboxSignedUp(signUp, {
        pdf,
        key: `signed-inbox-${sessionId}`,
        customerEmailed: customerMail.ok,
        startUrl: `${origin}/start/payments?customer=${customerId}&token=${startToken(customerId)}`,
        adminUrl: `${origin}/admin/direct-debits/${customerId}`,
      });

  const done = inboxMail.ok && (customerMail.ok || !customerMail.retry);
  const sentNow = !m.mail_customer && customerMail.ok && customerMail.id !== null;
  const parts = [
    'Bank details finished on Stripe.',
    pdf ? '' : 'The PDF could not be made.',
    // The fingerprint is only ever of the copy that went to the customer.
    sentNow && pdf ? `Confirmation ${sha256(pdf).slice(0, 16)} emailed to the customer.` : customerMail.ok ? 'Emailed to the customer.' : customerMail.retry ? 'Customer email failed, trying again.' : 'Customer email refused: check the address.',
  ];
  // An email another run already sent has no ID to give here, so that run's stays.
  const now = await stripe.customers.retrieve(customerId);
  const known = now.deleted ? {} : (now.metadata as Stripe.Metadata);
  const mailId = (r: MailResult, key: string) => (r.ok ? (r.id ?? known[key] ?? SENT_EARLIER) : '');
  await record(stripe, customerId, parts.filter(Boolean).join(' '), {
    ...(customerMail.ok && { mail_customer: mailId(customerMail, 'mail_customer') }),
    ...(!customerMail.ok && !customerMail.retry && { mail_customer: REFUSED }),
    ...(inboxMail.ok && { mail_inbox: mailId(inboxMail, 'mail_inbox') }),
    ...(sentNow && pdf && { pdf_sha256: sha256(pdf), pdf_made_at: madeAt.toISOString() }),
    // Marked last: until both emails are dealt with, Stripe's next webhook attempt tries again.
    ...(done && { signed_session: sessionId }),
  });
  if (!done) throw new Error('Direct Debit saved, but an email failed and needs another try');
  return signUp;
}

/** Sends the customer a fresh copy, with today's status. */
export async function resendConfirmation(stripe: Stripe, customerId: string): Promise<boolean> {
  const signUp = await getRecord(stripe, customerId);
  if (!signUp?.mandateId) return false;
  const madeAt = new Date();
  const pdf = await confirmationPdf(signUp, madeAt);
  // One a minute at most, however many times the button is pressed.
  const mail = await customerConfirmation(signUp, pdf, `again-${customerId}-${Math.floor(madeAt.getTime() / 60000)}`);
  if (mail.ok && mail.id === null) return true; // Pressed twice in the same minute: one went.
  await record(stripe, customerId, mail.ok ? `Confirmation ${sha256(pdf).slice(0, 16)} emailed again by WebMinor.` : 'Tried to email the confirmation again, but it failed.', mail.ok ? { mail_customer: mail.id! } : {});
  return mail.ok;
}

/**
 * Asks Stripe how the Direct Debit stands now and notes any change. It never
 * trusts the event that prompted it, so events arriving twice or in the wrong
 * order still end with the right answer.
 */
export async function syncMandate(stripe: Stripe, customerId: string): Promise<DebitRecord | null> {
  const now = await getRecord(stripe, customerId);
  if (!now?.mandateId) return null;
  if (now.metadata.mandate_status !== now.status) await record(stripe, customerId, `Bank status is now ${now.status}.`, { mandate: now.mandateId, mandate_status: now.status });
  return now;
}

export interface SignedCustomer extends DebitRecord {
  planSlug: string;
  planName: string;
  monthly: number;
  setup: number;
  minimumMonths: number;
  started: boolean;
}

export async function getSignedCustomer(stripe: Stripe, customerId: string): Promise<SignedCustomer | null> {
  const customer = await stripe.customers.retrieve(customerId);
  if (!ours(customer)) return null;
  const found = (await getRecord(stripe, customerId))!;
  return {
    ...found,
    paymentMethod: idOf(customer.invoice_settings.default_payment_method) ?? null,
    planSlug: found.plan.slug,
    planName: found.plan.name,
    monthly: found.plan.monthly,
    setup: found.plan.setup,
    minimumMonths: found.plan.minimumMonths,
    started: found.startedAt !== null,
  };
}

/** A Direct Debit that payments can be started on. */
export const canStart = (c: SignedCustomer) => Boolean(c.paymentMethod) && !c.started && c.status !== 'failed' && c.status !== 'cancelled';

/** One Stripe product per plan, plus one for set-up, made the first time each is needed. */
async function product(stripe: Stripe, id: string, name: string): Promise<string> {
  try {
    return (await stripe.products.retrieve(id)).id;
  } catch (err) {
    if ((err as Stripe.errors.StripeError).code !== 'resource_missing') throw err;
    return (await stripe.products.create({ id, name }, { idempotencyKey: `product-${id}` })).id;
  }
}

async function vatRate(stripe: Stripe): Promise<string> {
  const rates = await stripe.taxRates.list({ active: true, inclusive: false, limit: 100 });
  const found = rates.data.find((r) => r.percentage === VAT_PERCENT && r.country === 'GB');
  if (found) return found.id;
  const rate = await stripe.taxRates.create(
    { display_name: 'VAT', percentage: VAT_PERCENT, inclusive: false, country: 'GB' },
    { idempotencyKey: `vat-${VAT_PERCENT}` },
  );
  return rate.id;
}

/** Begins the monthly payments. Pressing twice can't charge twice. */
export async function startPayments(stripe: Stripe, customerId: string): Promise<'started' | 'already' | 'not-ready'> {
  const customer = await getSignedCustomer(stripe, customerId);
  if (!customer) return 'not-ready';
  if (customer.started) return 'already';
  if (!canStart(customer) || !customer.paymentMethod) return 'not-ready';

  const [planProduct, setupProduct, vat] = await Promise.all([
    product(stripe, `webminor-${customer.planSlug}`, `WebMinor ${customer.planName}`),
    customer.setup > 0 ? product(stripe, 'webminor-setup', 'WebMinor website set-up') : null,
    vatRate(stripe),
  ]);

  await stripe.subscriptions.create(
    {
      customer: customerId,
      default_payment_method: customer.paymentMethod,
      collection_method: 'charge_automatically',
      off_session: true,
      payment_settings: { payment_method_types: ['bacs_debit'] },
      default_tax_rates: [vat],
      items: [
        {
          price_data: {
            currency: 'gbp',
            product: planProduct,
            unit_amount: customer.monthly * 100,
            tax_behavior: 'exclusive',
            recurring: { interval: 'month' },
          },
        },
      ],
      ...(setupProduct
        ? {
            add_invoice_items: [
              {
                price_data: { currency: 'gbp', product: setupProduct, unit_amount: customer.setup * 100, tax_behavior: 'exclusive' as const },
              },
            ],
          }
        : {}),
      metadata: { plan: customer.planSlug, minimum_months: String(customer.minimumMonths) },
    },
    { idempotencyKey: `start-${customerId}` },
  );
  await record(stripe, customerId, 'Payments started by WebMinor.');
  return 'started';
}

/**
 * Stops everything: any monthly plan first, then the Direct Debit itself. The
 * plan is stopped even when the bank has already ended the Direct Debit, or
 * Stripe would go on billing for it. A payment already with the bank can't be
 * called back, so its amount is returned for Adam to deal with.
 */
export async function cancelDirectDebit(stripe: Stripe, customerId: string): Promise<{ done: boolean; onItsWay: number }> {
  const found = await getRecord(stripe, customerId);
  const alive = Boolean(found?.mandateId) && (found!.status === 'pending' || found!.status === 'active');
  if (!found || (!alive && !found.planRunning)) return { done: false, onItsWay: 0 };

  // Noted first, so the bank's answer isn't mistaken for the customer cancelling.
  await record(stripe, customerId, 'WebMinor pressed cancel.', alive ? { mandate_told: 'cancelled' } : {});
  try {
    const subscriptions = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 100 });
    for (const s of subscriptions.data) if (!ENDED.has(s.status)) await stripe.subscriptions.cancel(s.id);
    // Removing the bank account from the customer is how Stripe cancels the Instruction.
    if (alive && found.paymentMethod) await stripe.paymentMethods.detach(found.paymentMethod);
  } catch (err) {
    // Still live, so a later cancellation at the bank must be reported as usual.
    if (alive) await stripe.customers.update(customerId, { metadata: { mandate_told: '' } });
    throw err;
  }
  await syncMandate(stripe, customerId);
  const payments = await stripe.paymentIntents.list({ customer: customerId, limit: 100 });
  return { done: true, onItsWay: payments.data.filter((p) => p.status === 'processing').reduce((sum, p) => sum + p.amount, 0) };
}

/** Other finished sign-ups with the same email, so nobody is charged for two by mistake. */
export async function otherSignUps(stripe: Stripe, d: DebitRecord): Promise<{ customerId: string; planName: string }[]> {
  if (!d.email) return [];
  const { data } = await stripe.customers.list({ email: d.email, limit: 100 });
  return data
    .filter((c) => c.id !== d.customerId && c.metadata.signed_session && !['failed', 'cancelled'].includes(c.metadata.mandate_status))
    .map((c) => ({ customerId: c.id, planName: c.metadata.plan_name }));
}
