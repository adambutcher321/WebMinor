// @vitest-environment node
import { expect, it } from 'vitest';
import { linkWords, receiptWords } from './emails';
import type Stripe from 'stripe';
import { type Payment, linkReference, pack, saveLink, startPayment, unpack } from './store';

it('keeps long text through Stripe’s 500 character limit, whatever is in it', () => {
  const items = Array.from({ length: 12 }, (_, i) => ({ name: `Café № ${i} 😀 "quoted"`, details: '£’\n'.repeat(60) }));
  const pieces = pack('items', items)!;
  expect(Object.values(pieces).every((v) => v.length <= 500)).toBe(true);
  expect(Object.keys(pieces).length).toBeLessThanOrEqual(18);
  expect(unpack('items', pieces)).toEqual(items);
  expect(pack('items', 'x'.repeat(9000))).toBeNull();
  expect(unpack('items', { items_01: 'broken' })).toBeNull();
});

const payment: Payment = {
  items: [{ name: 'Logo <b>design</b>', price: 30000, paid: 27000, vat: 20 }],
  subtotal: 30000, discount: 3000, total: 27000, vat: 4500, code: 'TEN',
  payer: { name: 'Sam Example', business: 'Example & Sons', email: 'sam@example.com' },
  sessionId: 'cs_1', paymentIntent: 'pi_1', at: new Date('2027-01-05T10:00:00Z'), address: '1 Test Street, Saltash, PL12 1AA',
};

it('puts everything a VAT receipt needs in the customer’s email', () => {
  const { html, text } = receiptWords(payment, linkReference('abcdefghijkl'));
  for (const must of ['432542811', 'Able Print Limited', '5 January 2027', '£225', '£45', '£270', '-£30', 'TEN', '1 Test Street']) {
    expect(text).toContain(must);
    expect(html).toContain(must);
  }
  expect(text).toContain('Example & Sons');
  expect(html).not.toContain('<b>design');
});

it('emails a link with its price and address', () => {
  const words = linkWords({ items: [{ name: 'Logo design', details: '', price: 30000, vat: 20, optional: false }], name: 'Sam', reference: 'WP1' }, 'https://x.test/pay/abc');
  expect(words.text).toContain('https://x.test/pay/abc');
  expect(words.text).toContain('£300');
  expect(words.html).toContain('href="https://x.test/pay/abc"');
});

/** Just enough Stripe for one link, with a hook for what Adam does while a payment page is being made. */
function oneLink(meanwhile: (stripe: Stripe) => Promise<unknown>) {
  const items = [{ name: 'Logo design', details: '', price: 30000, vat: 20, optional: false }];
  const product = { id: 'webminor-pay-abcdefghijkl', active: true, created: 1, metadata: { kind: 'webminor_payment_link', ...pack('items', items) } as Record<string, string> };
  const sessions: Record<string, string> = {};
  const copy = () => structuredClone(product);
  const stripe = {
    products: {
      retrieve: async () => copy(),
      update: async (_: string, { metadata, ...rest }: { metadata?: Record<string, string> }) => {
        Object.assign(product, rest);
        for (const [k, v] of Object.entries(metadata ?? {})) {
          if (v) product.metadata[k] = v;
          else delete product.metadata[k];
        }
        return copy();
      },
    },
    checkout: {
      sessions: {
        create: async () => {
          await meanwhile(stripe as unknown as Stripe);
          sessions.cs_1 = 'open';
          return { id: 'cs_1', url: 'https://stripe.test/cs_1' };
        },
        expire: async (id: string) => (sessions[id] = 'expired'),
        retrieve: async (id: string) => ({ id, status: sessions[id] }),
      },
    },
  };
  return { stripe: stripe as unknown as Stripe, sessions, items };
}

const press = (stripe: Stripe) => startPayment(stripe, 'abcdefghijkl', { removed: [], rawCode: '', payer: { name: 'Sam', business: '', email: 'sam@example.com' }, expected: 30000 }, 'https://x.test');

it('opens a payment page for a link nobody has touched', async () => {
  const { stripe, sessions } = oneLink(async () => {});
  expect(await press(stripe)).toEqual({ url: 'https://stripe.test/cs_1' });
  expect(sessions.cs_1).toBe('open');
});

it('closes the payment page if the price changes, or the link goes off, while it is being made', async () => {
  const dearer = { name: '', email: '', items: [{ name: 'Logo design', details: '', price: 36000, vat: 20 as const, optional: false }] };
  for (const change of [(s: Stripe) => saveLink(s, 'abcdefghijkl', dearer, 'https://x.test'), (s: Stripe) => s.products.update('x', { active: false })]) {
    const { stripe, sessions } = oneLink(change);
    expect(await press(stripe)).toMatchObject({ reload: true });
    expect(sessions.cs_1).toBe('expired');
  }
});

it('closes a page that is already open when the price changes', async () => {
  const { stripe, sessions, items } = oneLink(async () => {});
  await press(stripe);
  await saveLink(stripe, 'abcdefghijkl', { name: '', email: '', items: [{ ...items[0], vat: 20, price: 36000 }] }, 'https://x.test');
  expect(sessions.cs_1).toBe('expired');
});
