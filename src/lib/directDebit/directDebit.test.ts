// @vitest-environment node
import { NextRequest } from 'next/server';
import Stripe from 'stripe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customerEmailText, paymentFailedEmail } from './emails';
import { findPlan, money, signUpPlans, withVat } from './plans';
import { recordSignUp, startPayments } from './signUp';
import { getStripe, startToken, stripeKey, validStartToken } from './stripe';

beforeEach(() => {
  vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_abc');
  vi.stubEnv('RESEND_API_KEY', '');
  vi.spyOn(console, 'log').mockImplementation(() => {});
  vi.spyOn(console, 'error').mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const metadata = { contact_name: 'Jo Smith', plan: 'growth', plan_name: 'Growth', monthly: '99', setup: '299', minimum_months: '3' };

function fakeStripe(over: { paymentMethod?: string | null; subscriptions?: unknown[]; signed?: string; complete?: boolean } = {}) {
  const customer = {
    id: 'cus_1', name: 'Smith Plumbing', email: 'jo@example.com',
    metadata: { ...metadata, ...(over.signed ? { signed_session: over.signed } : {}) },
    invoice_settings: { default_payment_method: over.paymentMethod === undefined ? 'pm_1' : over.paymentMethod },
  };
  return {
    customers: { retrieve: vi.fn(async () => customer), update: vi.fn(async () => customer) },
    checkout: { sessions: { retrieve: vi.fn(async () => ({ mode: 'setup', status: over.complete === false ? 'open' : 'complete', customer: 'cus_1', setup_intent: { payment_method: 'pm_1' } })) } },
    subscriptions: { list: vi.fn(async () => ({ data: over.subscriptions ?? [] })), create: vi.fn(async () => ({})) },
    products: { retrieve: vi.fn(async (id: string) => ({ id })) },
    taxRates: { list: vi.fn(async () => ({ data: [{ id: 'txr_1', percentage: 20, country: 'GB' }] })) },
  };
}
const as = (s: ReturnType<typeof fakeStripe>) => s as unknown as Stripe;

describe('plans', () => {
  it('offers every price on the site, with VAT', () => {
    expect(signUpPlans.map((p) => [p.slug, money(withVat(p.monthly)), money(withVat(p.setup + p.monthly)), p.minimumMonths])).toEqual([
      ['essential', '£60', '£60', 0],
      ['starter', '£82.80', '£261.60', 0],
      ['growth', '£118.80', '£477.60', 3],
      ['dominate', '£238.80', '£837.60', 3],
      ['website-and-social', '£106.80', '£106.80', 0],
    ]);
    expect(findPlan('free')).toBeUndefined();
  });
});

describe('the switch', () => {
  it.each([
    ['on', true, true],
    ['private', true, false],
    ['', false, false],
    ['yes', false, false],
  ])('set to "%s": pages open %s, links shown %s', async (value, pages, links) => {
    vi.stubEnv('NEXT_PUBLIC_DIRECT_DEBIT', value);
    vi.resetModules();
    const plans = await import('./plans');
    expect(plans.DIRECT_DEBIT_ON).toBe(pages);
    expect(plans.DIRECT_DEBIT_SHOWN).toBe(links);
  });
});

describe('the Stripe key', () => {
  it('refuses a live key until live is switched on', () => {
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_live_abc');
    expect(stripeKey()).toBeNull();
    expect(getStripe()).toBeNull();
    vi.stubEnv('DIRECT_DEBIT_LIVE', 'yes');
    expect(stripeKey()).toBe('sk_live_abc');
  });

  it('signs a start link for one customer only', () => {
    expect(validStartToken('cus_1', startToken('cus_1'))).toBe(true);
    expect(validStartToken('cus_2', startToken('cus_1'))).toBe(false);
    expect(validStartToken('cus_1', '')).toBe(false);
  });
});

describe('recordSignUp', () => {
  it('saves the Direct Debit and charges nothing', async () => {
    const s = fakeStripe({ paymentMethod: null });
    expect(await recordSignUp(as(s), 'cs_1', 'https://x.test')).toEqual({ planName: 'Growth', email: 'jo@example.com' });
    expect(s.customers.update).toHaveBeenCalledWith('cus_1', { invoice_settings: { default_payment_method: 'pm_1' } });
    expect(s.subscriptions.create).not.toHaveBeenCalled();
  });

  it('puts the address given with the bank details on the customer, for their VAT invoice', async () => {
    const s = fakeStripe({ paymentMethod: null });
    const address = { line1: '1 Test Street', line2: null, city: 'Saltash', state: null, postal_code: 'PL12 6TW', country: 'GB' };
    s.checkout.sessions.retrieve.mockResolvedValue({
      mode: 'setup', status: 'complete', customer: 'cus_1',
      setup_intent: { payment_method: { id: 'pm_1', billing_details: { address } } },
    } as never);
    await recordSignUp(as(s), 'cs_1', 'https://x.test');
    expect(s.customers.update).toHaveBeenCalledWith('cus_1', {
      invoice_settings: { default_payment_method: 'pm_1' },
      address: { line1: '1 Test Street', line2: '', city: 'Saltash', state: '', postal_code: 'PL12 6TW', country: 'GB' },
    });
  });

  it('does nothing twice, or before the bank details are finished', async () => {
    const again = fakeStripe({ signed: 'cs_1' });
    expect(await recordSignUp(as(again), 'cs_1', 'https://x.test')).not.toBeNull();
    expect(again.customers.update).not.toHaveBeenCalled();
    const open = fakeStripe({ complete: false });
    expect(await recordSignUp(as(open), 'cs_1', 'https://x.test')).toBeNull();
    expect(open.customers.update).not.toHaveBeenCalled();
  });
});

describe('startPayments', () => {
  it('starts the agreed price by Direct Debit, with VAT and the set-up fee once', async () => {
    const s = fakeStripe();
    expect(await startPayments(as(s), 'cus_1')).toBe('started');
    expect(s.subscriptions.create).toHaveBeenCalledWith(
      expect.objectContaining({
        default_payment_method: 'pm_1',
        default_tax_rates: ['txr_1'],
        payment_settings: { payment_method_types: ['bacs_debit'] },
        items: [{ price_data: expect.objectContaining({ unit_amount: 9900, recurring: { interval: 'month' } }) }],
        add_invoice_items: [{ price_data: expect.objectContaining({ unit_amount: 29900 }) }],
      }),
      { idempotencyKey: 'start-cus_1' },
    );
  });

  it('never starts twice, or without bank details', async () => {
    const running = fakeStripe({ subscriptions: [{}] });
    expect(await startPayments(as(running), 'cus_1')).toBe('already');
    const unsigned = fakeStripe({ paymentMethod: null });
    expect(await startPayments(as(unsigned), 'cus_1')).toBe('not-ready');
    expect(running.subscriptions.create).not.toHaveBeenCalled();
    expect(unsigned.subscriptions.create).not.toHaveBeenCalled();
  });
});

describe('routes', () => {
  const post = (path: string, body: BodyInit, headers = {}) => new NextRequest(`https://x.test${path}`, { method: 'POST', body, headers });
  const load = async () => {
    vi.resetModules();
    return (await import('@/app/api/direct-debit/sign-up/route')).POST;
  };
  const good = { plan: 'essential', business: 'Smith Plumbing', name: 'Jo', email: 'jo@example.com', agreed: true };

  it('is off unless switched on, and needs every field and the tick', async () => {
    expect((await (await load())(post('/', JSON.stringify(good)))).status).toBe(404);
    vi.stubEnv('NEXT_PUBLIC_DIRECT_DEBIT', 'on');
    const signUp = await load();
    for (const bad of [{ ...good, agreed: false }, { ...good, plan: 'free' }, { ...good, email: 'jo' }, { ...good, business: ' ' }]) {
      expect((await signUp(post('/', JSON.stringify(bad)))).status).toBe(400);
    }
  });

  it('turns away a webhook without Stripe’s signature', async () => {
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'whsec_x');
    const { POST } = await import('@/app/api/direct-debit/webhook/route');
    expect((await POST(post('/', '{}', { 'stripe-signature': 't=1,v1=bad' }))).status).toBe(400);
    const payload = JSON.stringify({ id: 'evt_1', object: 'event', type: 'customer.created', data: { object: {} } });
    const header = new Stripe('sk_test_abc').webhooks.generateTestHeaderString({ payload, secret: 'whsec_x' });
    expect((await POST(post('/', payload, { 'stripe-signature': header }))).status).toBe(200);
  });

  it('won’t start payments without the link from the email', async () => {
    const { POST } = await import('@/app/api/direct-debit/start-payments/route');
    const form = new FormData();
    form.set('customer', 'cus_1');
    form.set('token', 'guess');
    expect((await POST(post('/', form))).status).toBe(404);
    expect((await POST(post('/', '{}'))).status).toBe(404);
  });
});

it('says when Stripe will retry a failed payment, or that it won’t', async () => {
  const failed = { invoiceId: 'in_1', attempt: 1, business: 'B', email: 'j@x.uk', amount: 6000 };
  await paymentFailedEmail({ ...failed, nextTry: Date.UTC(2026, 11, 29, 12) / 1000 });
  expect(console.log).toHaveBeenLastCalledWith(expect.stringContaining('by itself on 29 December'));
  await paymentFailedEmail({ ...failed, nextTry: null });
  expect(console.log).toHaveBeenLastCalledWith(expect.stringContaining('won\'t try again'));
});

it('tells the customer nothing has been taken, and what the first payment will be', () => {
  const text = customerEmailText({ sessionId: 'cs', business: 'B', contactName: 'Jo Smith', email: 'j@x.uk', planName: 'Growth', monthly: 99, setup: 299, startUrl: 'https://secret' });
  expect(text).toContain('Nothing has been taken');
  expect(text).toContain('£477.60');
  expect(text).not.toContain('secret');
});
