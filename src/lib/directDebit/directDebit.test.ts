// @vitest-environment node
import { NextRequest } from 'next/server';
import Stripe from 'stripe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { customerEmail, paymentFailedEmail } from './emails';
import { checkSeal, logUpdate, makeSeal, publicReference, readLog, record } from './evidence';
import { agreementErrors, detailErrors, readInput } from './fields';
import { logoAllowed } from './logo';
import { GUARANTEE } from './official';
import { fromOurSite, makeToken, readToken } from './security';
import { decodeSignature, encodeSignature, isSigned, type Point } from './signature';
import { mandateStatus } from './status';
import { findPlan, money, signUpPlans, withVat } from './plans';
import { cancelDirectDebit, createSignUp, getSignUp, recordSignUp, startPayments, syncMandate } from './signUp';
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

/** A little Stripe that remembers, so running things twice can be checked. */
function fakeStripe(over: { paymentMethod?: string | null; subscriptions?: { id: string; status?: string; created?: number }[]; signed?: string; complete?: boolean; network?: string; metadata?: Stripe.Metadata } = {}) {
  const customer = {
    id: 'cus_1', name: 'Smith Plumbing', email: 'jo@example.com', phone: null, created: Date.now() / 1000, address: null as unknown,
    metadata: { ...metadata, ...(over.signed ? { signed_session: over.signed } : {}), ...over.metadata } as Stripe.Metadata,
    invoice_settings: { default_payment_method: over.paymentMethod === undefined ? 'pm_1' : over.paymentMethod },
  };
  const method = {
    id: 'pm_1', customer: 'cus_1' as string | null, bacs_debit: { sort_code: '108800', last4: '2345' },
    billing_details: { name: 'Jo Smith', address: { line1: '1 Test Street', line2: null, city: 'Saltash', state: null, postal_code: 'PL12 6TW', country: 'GB' } },
  };
  const bacs = { network_status: over.network ?? 'pending', reference: 'WEBMINOR-1', url: 'https://x.test', display_name: null, service_user_number: null };
  const mandate = { id: 'mandate_1', get status() { return bacs.network_status === 'accepted' ? 'active' : bacs.network_status === 'pending' ? 'pending' : 'inactive'; }, payment_method: method, payment_method_details: { bacs_debit: bacs } };
  const subscriptions = over.subscriptions ?? [];
  const stripe = {
    customers: {
      create: vi.fn(async (p: { metadata: Stripe.Metadata }) => Object.assign(customer, p)),
      retrieve: vi.fn(async () => ({ ...customer, metadata: { ...customer.metadata } })),
      search: vi.fn(async () => ({ data: [customer] })),
      update: vi.fn(async (_: string, p: Record<string, unknown>) => {
        Object.assign(customer.metadata, p.metadata);
        Object.assign(customer.invoice_settings, p.invoice_settings);
        return customer;
      }),
    },
    checkout: {
      sessions: {
        create: vi.fn(async () => ({ url: 'https://stripe.test/pay' })),
        retrieve: vi.fn(async () => ({ mode: 'setup', status: over.complete === false ? 'open' : 'complete', customer: 'cus_1', setup_intent: { payment_method: method, mandate } })),
      },
    },
    mandates: { retrieve: vi.fn(async () => mandate) },
    paymentMethods: {
      retrieve: vi.fn(async () => method),
      detach: vi.fn(async () => {
        method.customer = null;
        bacs.network_status = 'revoked';
      }),
    },
    subscriptions: {
      list: vi.fn(async () => ({ data: subscriptions.map((x) => ({ status: 'active', created: 1764590400, ...x })) })),
      create: vi.fn(async () => ({})),
      cancel: vi.fn(async (id: string) => Object.assign(subscriptions.find((x) => x.id === id)!, { status: 'canceled' })),
    },
    paymentIntents: { list: vi.fn(async () => ({ data: [] as { status: string; amount: number }[] })) },
    products: { retrieve: vi.fn(async (id: string) => ({ id })) },
    taxRates: { list: vi.fn(async () => ({ data: [{ id: 'txr_1', percentage: 20, country: 'GB' }] })) },
  };
  return Object.assign(stripe, { bacs, customer });
}
const as = (s: ReturnType<typeof fakeStripe>) => s as unknown as Stripe;

const good = {
  plan: 'essential', attempt: 'attempt-0123456789', business: 'Smith Plumbing', firstName: 'Jo', lastName: 'Smith', email: 'jo@example.com', phone: '', sole: 'yes',
  agreedDebit: true, agreedAuthority: true, agreedTerms: true, signMethod: 'typed', signName: 'Jo Smith',
};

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

describe('createSignUp', () => {
  it('seals what was agreed, asks only for Bacs, and gives a double press the same keys', async () => {
    const s = fakeStripe({ metadata: { seal: '' } });
    const plan = findPlan('growth')!;
    const go = () => createSignUp(as(s), plan, readInput(good), { origin: 'https://x.test', ip: '1.2.3.4', attempt: good.attempt });
    expect(await go()).toBe('https://stripe.test/pay');
    await go();
    const keys = (f: { mock: { calls: unknown[][] } }) => f.mock.calls.map((c) => (c[1] as { idempotencyKey: string }).idempotencyKey);
    expect(new Set(keys(s.customers.create)).size).toBe(1);
    expect(new Set(keys(s.checkout.sessions.create)).size).toBe(1);
    expect(s.checkout.sessions.create).toHaveBeenCalledWith(
      expect.objectContaining({ mode: 'setup', allowed_payment_method_types: ['bacs_debit'], success_url: 'https://x.test/api/direct-debit/return?session_id={CHECKOUT_SESSION_ID}' }),
      expect.anything(),
    );
    const m = s.customer.metadata;
    // Pressed again after the bank has answered: Stripe repeats its first reply, and nothing is written over.
    await syncMandate(as(s), 'cus_1');
    Object.assign(m, logUpdate('cus_1', m, 'Later line.'));
    const before = { ...m };
    const first = { ...s.customer, metadata: { ...metadata } };
    s.customers.create.mockResolvedValueOnce(first);
    await createSignUp(as(s), plan, readInput(good), { origin: 'https://x.test', ip: '9.9.9.9', attempt: good.attempt });
    expect(m).toEqual(before);
    expect(m).toMatchObject({ terms_accepted_ip: '1.2.3.4', guarantee_version: GUARANTEE.version, agreed: 'direct-debit, account-authority, business-plan-terms' });
    expect(checkSeal('cus_1', m)).toBe('intact');
    expect(Object.keys(m).length).toBeLessThanOrEqual(50);
  });
});

describe('recordSignUp', () => {
  it('tells a customer who is already paying that their payments have started, whoever signed them up', async () => {
    const d = (await getSignUp(as(fakeStripe({ subscriptions: [{ id: 'sub_1' }] })), 'cs_1'))!;
    const { text } = customerEmail(d, true, true);
    expect(text).toContain('1 December 2025');
    expect(text).not.toMatch(/Nothing has been taken|Not set yet/);
  });

  it('saves the Direct Debit with the billing address, and charges nothing', async () => {
    const s = fakeStripe({ paymentMethod: null });
    expect(await recordSignUp(as(s), 'cs_1', 'https://x.test')).toMatchObject({ email: 'jo@example.com', status: 'pending', sortCode: '**-**-00', accountLast4: '2345' });
    expect(s.customers.update).toHaveBeenCalledWith('cus_1', expect.objectContaining({
      invoice_settings: { default_payment_method: 'pm_1' },
      address: { line1: '1 Test Street', line2: '', city: 'Saltash', state: '', postal_code: 'PL12 6TW', country: 'GB' },
    }));
    expect(s.customer.metadata).toMatchObject({ signed_session: 'cs_1', mandate: 'mandate_1', mandate_status: 'pending', pdf_sha256: expect.stringMatching(/^[0-9a-f]{64}$/) });
    expect(s.subscriptions.create).not.toHaveBeenCalled();
  });

  it('emails once however often it runs, and does nothing before the bank details are finished', async () => {
    const s = fakeStripe({ paymentMethod: null });
    await recordSignUp(as(s), 'cs_1', 'https://x.test');
    const sent = vi.mocked(console.log).mock.calls.length;
    await recordSignUp(as(s), 'cs_1', 'https://x.test');
    expect(vi.mocked(console.log).mock.calls.length).toBe(sent);
    const open = fakeStripe({ complete: false });
    expect(await recordSignUp(as(open), 'cs_1', 'https://x.test')).toBeNull();
    expect(open.customers.update).not.toHaveBeenCalled();
  });

  it('keeps the Direct Debit but asks to be run again when the emails can’t go', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const s = fakeStripe({ paymentMethod: null });
    await expect(recordSignUp(as(s), 'cs_1', 'https://x.test')).rejects.toThrow('email');
    expect(s.customer.invoice_settings.default_payment_method).toBe('pm_1');
    expect(s.customer.metadata.signed_session).toBeUndefined();
  });

  it('never keeps or shows more of the bank account than its last digits', async () => {
    const s = fakeStripe({ paymentMethod: null });
    await recordSignUp(as(s), 'cs_1', 'https://x.test');
    const everything = JSON.stringify([s.customer.metadata, vi.mocked(console.log).mock.calls]);
    expect(everything).not.toMatch(/10-?88-?00/);
  });
});

describe('what the bank says', () => {
  it.each([
    ['pending', 'pending'],
    ['accepted', 'active'],
    ['refused', 'failed'],
    ['revoked', 'cancelled'],
  ])('%s means %s', (network, status) => {
    const s = fakeStripe({ network });
    return getSignUp(as(s), 'cs_1').then((d) => expect(d?.status).toBe(status));
  });

  it('is only ever active when the network and Stripe both say so', () => {
    const mandate = (status: string, network_status: string) => ({ status, payment_method_details: { bacs_debit: { network_status } } }) as unknown as Stripe.Mandate;
    expect(mandateStatus(mandate('pending', 'accepted'))).toBe('pending');
    expect(mandateStatus(mandate('active', 'pending'))).toBe('pending');
    expect(mandateStatus(mandate('inactive', 'accepted'))).toBe('cancelled');
  });

  it('notes each change once, in whatever order the events arrive', async () => {
    const s = fakeStripe({ metadata: { mandate: 'mandate_1', mandate_status: 'pending' } });
    s.bacs.network_status = 'accepted';
    await syncMandate(as(s), 'cus_1');
    await syncMandate(as(s), 'cus_1');
    expect(readLog('cus_1', s.customer.metadata).entries.map((e) => e.text)).toEqual(['Bank status is now active.']);
  });

  it('cancels the plan before the Direct Debit, and won’t start payments on it again', async () => {
    const s = fakeStripe({ metadata: { mandate: 'mandate_1', mandate_status: 'active' }, network: 'accepted', subscriptions: [{ id: 'sub_1' }] });
    s.paymentIntents.list.mockResolvedValue({ data: [{ status: 'processing', amount: 11880 }, { status: 'succeeded', amount: 47760 }] });
    expect(await cancelDirectDebit(as(s), 'cus_1')).toEqual({ done: true, onItsWay: 11880 });
    expect(s.subscriptions.cancel).toHaveBeenCalledWith('sub_1');
    expect(s.paymentMethods.detach).toHaveBeenCalledWith('pm_1');
    expect(s.customer.metadata).toMatchObject({ mandate_status: 'cancelled', mandate_told: 'cancelled' });
    expect(await cancelDirectDebit(as(s), 'cus_1')).toEqual({ done: false, onItsWay: 0 });
    s.subscriptions.list.mockResolvedValue({ data: [] });
    expect(await startPayments(as(s), 'cus_1')).toBe('not-ready');
  });
});

describe('when the bank ends it first', () => {
  it('still stops the plan', async () => {
    const s = fakeStripe({ metadata: { mandate: 'mandate_1', mandate_status: 'cancelled' }, network: 'revoked', subscriptions: [{ id: 'sub_1' }] });
    expect((await cancelDirectDebit(as(s), 'cus_1')).done).toBe(true);
    expect(s.subscriptions.cancel).toHaveBeenCalledWith('sub_1');
    expect(s.paymentMethods.detach).not.toHaveBeenCalled();
  });

  it('is still reported after a cancel that didn’t go through', async () => {
    const s = fakeStripe({ metadata: { mandate: 'mandate_1', mandate_status: 'active' }, network: 'accepted' });
    s.paymentMethods.detach.mockRejectedValueOnce(new Error('down'));
    await expect(cancelDirectDebit(as(s), 'cus_1')).rejects.toThrow('down');
    expect(s.customer.metadata.mandate_told).toBeFalsy();
  });
});

describe('the evidence', () => {
  it('puts a line back when another save lands on top of it', async () => {
    const s = fakeStripe();
    s.customers.update.mockImplementationOnce(async () => s.customer);
    await record(as(s), 'cus_1', 'Kept.');
    expect(readLog('cus_1', s.customer.metadata).entries.map((e) => e.text)).toEqual(['Kept.']);
  });

  it('shows when the agreement or the history has been edited', () => {
    const m: Stripe.Metadata = { ...metadata, business: 'Smith Plumbing' };
    m.seal = makeSeal('cus_1', m);
    expect(checkSeal('cus_1', m)).toBe('intact');
    expect(checkSeal('cus_1', { ...m, monthly: '199' })).toBe('changed');
    expect(checkSeal('cus_2', m)).toBe('changed');
    expect(checkSeal('cus_1', metadata)).toBe('none');
    for (let i = 0; i < 12; i++) Object.assign(m, logUpdate('cus_1', m, `Event ${i}`));
    expect(Object.values(m).every((v) => v.length <= 500)).toBe(true);
    expect(readLog('cus_1', m)).toMatchObject({ intact: true, entries: expect.objectContaining({ length: 12 }) });
    expect(readLog('cus_1', { ...m, log_01: m.log_01.replace('Event 1', 'Event x') }).intact).toBe(false);
  });

  it('gives a reference that is always the same and says nothing about anyone', () => {
    expect(publicReference('cus_1')).toMatch(/^DD[2-9A-Z]{8}$/);
    expect(publicReference('cus_1')).toBe(publicReference('cus_1'));
    expect(publicReference('cus_1')).not.toBe(publicReference('cus_2'));
  });
});

describe('links and cookies', () => {
  it('stop working when changed, out of date, or used for something else', () => {
    const token = makeToken('done', 'cs_1', 60);
    expect(readToken('done', token)).toBe('cs_1');
    expect(readToken('done', token, Date.now() + 61_000)).toBeNull();
    expect(readToken('admin', token)).toBeNull();
    expect(readToken('done', `x${token}`)).toBeNull();
    expect(readToken('done', undefined)).toBeNull();
    vi.stubEnv('DIRECT_DEBIT_SECRET', 'a-brand-new-secret');
    expect(readToken('done', token)).toBe('cs_1');
  });

  it('only listens to our own pages', () => {
    expect(fromOurSite(new Headers({ 'sec-fetch-site': 'same-origin' }))).toBe(true);
    expect(fromOurSite(new Headers({ 'sec-fetch-site': 'cross-site' }))).toBe(false);
    expect(fromOurSite(new Headers({ origin: 'https://x.test', host: 'x.test' }))).toBe(true);
    expect(fromOurSite(new Headers({ origin: 'https://bad.test', host: 'x.test' }))).toBe(false);
    expect(fromOurSite(new Headers())).toBe(false);
  });
});

describe('the form', () => {
  it('needs every detail and every tick, and says which one is missing', () => {
    expect(detailErrors(readInput(good))).toEqual({});
    expect(agreementErrors(readInput(good))).toEqual({});
    expect(Object.keys(detailErrors(readInput({ email: 'jo', phone: '12' })))).toEqual(['business', 'firstName', 'lastName', 'email', 'phone', 'sole']);
    expect(Object.keys(agreementErrors(readInput(null)))).toEqual(['agreedDebit', 'agreedAuthority', 'agreedTerms', 'signName']);
    expect(detailErrors(readInput({ ...good, phone: '+44 (0)1632 960123' }))).toEqual({});
  });

  it('keeps a long drawn signature small enough for Stripe, and refuses a scribbled code', () => {
    const wild: Point[][] = Array.from({ length: 6 }, (_, s) => Array.from({ length: 400 }, (_, i): Point => [i * 1.4, 100 + 80 * Math.sin(i / (3 + s))]));
    const text = encodeSignature(wild);
    expect(text.length).toBeLessThanOrEqual(1500);
    expect(isSigned(decodeSignature(text)!)).toBe(true);
    expect(isSigned([[[10, 10]]])).toBe(false);
    for (const bad of ['', 'abc', '<svg>', 'zzzz', '0'.repeat(1600)]) expect(decodeSignature(bad)).toBeNull();
  });
});

it('keeps the Direct Debit logo off the live site until it is approved', () => {
  vi.stubEnv('VERCEL_ENV', 'production');
  expect(logoAllowed()).toBe(false);
  vi.stubEnv('DIRECT_DEBIT_LOGO', 'approved');
  expect(logoAllowed()).toBe(true);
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
    const running = fakeStripe({ subscriptions: [{ id: 'sub_1' }] });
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
  const own = { 'sec-fetch-site': 'same-origin' };

  it('is off unless switched on, and needs every field and the tick', async () => {
    expect((await (await load())(post('/', JSON.stringify(good)))).status).toBe(404);
    vi.stubEnv('NEXT_PUBLIC_DIRECT_DEBIT', 'on');
    const signUp = await load();
    expect((await signUp(post('/', JSON.stringify(good), { 'sec-fetch-site': 'cross-site' }))).status).toBe(403);
    for (const bad of [{ agreedDebit: false }, { agreedAuthority: 'yes' }, { agreedTerms: 1 }, { sole: 'no' }, { plan: 'free' }, { email: 'jo' }, { business: ' ' }, { signName: '' }, { attempt: '' }]) {
      expect((await signUp(post('/', JSON.stringify({ ...good, ...bad }), own))).status).toBe(400);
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

it('emails the facts, the whole Guarantee and no surprises', async () => {
  const d = (await getSignUp(as(fakeStripe({ metadata: { business: 'Smith <b>& Sons' } })), 'cs_1'))!;
  const { subject, text, html } = customerEmail({ ...d, contactName: 'Jo Smith', accountName: '<script>x</script>' }, true);
  expect(subject).toBe('Your Direct Debit Confirmation – WebMinor');
  expect(text).toContain('Nothing has been taken yet');
  expect(text).toContain('£477.60');
  expect(text).toContain('Submitted, waiting for the bank');
  for (const point of GUARANTEE.points) expect(text).toContain(point);
  expect(html).not.toContain('<script>');
  expect(html).not.toContain('108800');
  const refused = customerEmail({ ...d, status: 'failed' }, true);
  expect(refused.text).not.toContain('WHAT HAPPENS NEXT');
  expect(refused.html).toContain('didn’t accept');
});
