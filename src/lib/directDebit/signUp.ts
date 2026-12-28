import type Stripe from 'stripe';
import { type ConfirmationDetails, confirmationPdf } from '@/lib/pdf/DirectDebitConfirmation';
import { signedUpEmails } from './emails';
import { PLAN_TERMS_VERSION, type SignUpPlan } from './plans';
import { startToken } from './stripe';

/*
  Stripe is the only store. The plan, the price agreed and the record of the
  tick box are kept on the Stripe customer as metadata, so there is no database
  to run and no bank details ever reach this site.

  1. createSignUp     the form: makes the customer and Stripe's bank details page
  2. recordSignUp     back from Stripe: saves the Direct Debit and sends the emails
  3. startPayments    Adam's button: the set-up fee and the monthly plan begin
*/

const VAT_PERCENT = 20;

export interface SignUpDetails {
  business: string;
  name: string;
  email: string;
  ip: string;
}

export async function createSignUp(stripe: Stripe, plan: SignUpPlan, who: SignUpDetails, origin: string): Promise<string> {
  const customer = await stripe.customers.create({
    name: who.business,
    email: who.email,
    metadata: {
      contact_name: who.name,
      plan: plan.slug,
      plan_name: plan.name,
      // The price agreed today, in pounds before VAT, whatever the site says later.
      monthly: String(plan.monthly),
      setup: String(plan.setup),
      minimum_months: String(plan.minimumMonths),
      terms_version: PLAN_TERMS_VERSION,
      terms_accepted_at: new Date().toISOString(),
      terms_accepted_ip: who.ip,
      business_customer: 'confirmed',
    },
  });

  const session = await stripe.checkout.sessions.create({
    mode: 'setup',
    currency: 'gbp',
    // Bacs Direct Debit also has to be switched on in Stripe's payment method settings.
    allowed_payment_method_types: ['bacs_debit'],
    customer: customer.id,
    success_url: `${origin}/start/done?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/start/${plan.slug}`,
    custom_text: {
      submit: {
        message: 'Nothing is taken today. Payments start once you have approved your home page, and show as Stripe on your bank statement.',
      },
    },
  });
  if (!session.url) throw new Error('Stripe returned no address for the bank details page');
  return session.url;
}

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : v?.id);

export interface SignUp extends ConfirmationDetails {
  customerId: string;
  paymentMethod: string;
  /** The address given with the bank details, which a full VAT invoice has to show. */
  address: Stripe.Address | null;
  /** True once the emails for this sign-up have gone. */
  recorded: boolean;
}

/** A finished sign-up, read back from Stripe. Null if the bank details were never completed. */
export async function getSignUp(stripe: Stripe, sessionId: string): Promise<SignUp | null> {
  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ['setup_intent.payment_method', 'setup_intent.mandate'],
  });
  if (session.mode !== 'setup' || session.status !== 'complete') return null;

  const customerId = idOf(session.customer);
  const setupIntent = session.setup_intent as Stripe.SetupIntent | null;
  const method = setupIntent?.payment_method;
  const mandate = setupIntent?.mandate;
  const paymentMethod = idOf(method);
  if (!customerId || !paymentMethod) return null;

  const customer = await stripe.customers.retrieve(customerId);
  if (customer.deleted || !customer.metadata.plan) return null;
  const m = customer.metadata;

  return {
    customerId,
    paymentMethod,
    address: (typeof method === 'object' && method?.billing_details?.address) || null,
    recorded: m.signed_session === sessionId,
    business: customer.name ?? '',
    contactName: m.contact_name,
    email: customer.email ?? '',
    planName: m.plan_name,
    monthly: Number(m.monthly),
    setup: Number(m.setup),
    minimumMonths: Number(m.minimum_months),
    signedAt: new Date(m.terms_accepted_at ?? session.created * 1000),
    reference: (typeof mandate === 'object' && mandate?.payment_method_details.bacs_debit?.reference) || null,
    accountLast4: (typeof method === 'object' && method?.bacs_debit?.last4) || null,
  };
}

/**
 * Saves the new Direct Debit as the customer's way to pay, then emails both
 * sides. Runs from the webhook and from the thank-you page, whichever Stripe
 * reaches first, so everything here is safe to do twice.
 */
export async function recordSignUp(stripe: Stripe, sessionId: string, origin: string): Promise<{ planName: string; email: string } | null> {
  const signUp = await getSignUp(stripe, sessionId);
  if (!signUp) return null;
  const { customerId, paymentMethod, address, planName, email } = signUp;
  if (signUp.recorded) return { planName, email };

  await stripe.customers.update(customerId, {
    invoice_settings: { default_payment_method: paymentMethod },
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
  });
  // The PDF is an extra: if it can't be made, the emails still go.
  const pdf = await confirmationPdf(signUp).catch((err) => {
    console.error('Direct Debit PDF failed:', err);
    return null;
  });
  const sent = await signedUpEmails({
    ...signUp,
    sessionId,
    pdf,
    startUrl: `${origin}/start/payments?customer=${customerId}&token=${startToken(customerId)}`,
  });
  // Marked last: if Adam's email failed, Stripe's next webhook attempt tries again.
  if (!sent) throw new Error('Direct Debit saved, but the email to WebMinor failed');
  await stripe.customers.update(customerId, { metadata: { signed_session: sessionId } });
  return { planName, email };
}

export interface SignedCustomer {
  id: string;
  business: string;
  contactName: string;
  email: string;
  planSlug: string;
  planName: string;
  monthly: number;
  setup: number;
  minimumMonths: number;
  paymentMethod: string | null;
  started: boolean;
}

export async function getSignedCustomer(stripe: Stripe, customerId: string): Promise<SignedCustomer | null> {
  const customer = await stripe.customers.retrieve(customerId);
  if (customer.deleted || !customer.metadata.plan) return null;
  const subscriptions = await stripe.subscriptions.list({ customer: customerId, status: 'all', limit: 1 });
  return {
    id: customer.id,
    business: customer.name ?? '',
    contactName: customer.metadata.contact_name,
    email: customer.email ?? '',
    planSlug: customer.metadata.plan,
    planName: customer.metadata.plan_name,
    monthly: Number(customer.metadata.monthly),
    setup: Number(customer.metadata.setup),
    minimumMonths: Number(customer.metadata.minimum_months),
    paymentMethod: idOf(customer.invoice_settings.default_payment_method) ?? null,
    started: subscriptions.data.length > 0,
  };
}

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
  if (!customer?.paymentMethod) return 'not-ready';
  if (customer.started) return 'already';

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
  return 'started';
}
