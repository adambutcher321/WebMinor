import { describe, expect, it } from 'vitest';
import { type DiscountCode, type LinkItem, chosenItems, codeProblem, endOfUkDay, parseCode, parseLink, pence, priceBasket, readPayer } from './basket';

const item = (over: Partial<LinkItem> = {}): LinkItem => ({ name: 'Logo design', details: '', price: 30000, vat: 20, optional: false, ...over });
const code = (over: Partial<DiscountCode> = {}): DiscountCode => ({ code: 'TEN', kind: 'percent', value: 10, minimum: 0, ends: null, oncePerCustomer: false, maxUses: 0, active: true, ...over });
const priced = (...args: Parameters<typeof priceBasket>) => {
  const b = priceBasket(...args);
  if (!b.ok) throw new Error(b.error);
  return b;
};

describe('adding up a basket', () => {
  it('totals the items and works out the VAT inside them', () => {
    expect(priced([item(), item({ price: 5000, vat: 0 })])).toMatchObject({ subtotal: 35000, discount: 0, total: 35000, vat: 5000 });
  });

  it('charges less VAT when a discount comes off', () => {
    expect(priced([item()], code())).toMatchObject({ discount: 3000, total: 27000, vat: 4500 });
  });

  it('never loses or gains a penny sharing a discount out', () => {
    for (let n = 1; n <= 400; n++) {
      const items = Array.from({ length: 1 + (n % 12) }, (_, i) => item({ price: 100 + ((n * 7919 * (i + 3)) % 98765), vat: i % 3 ? 20 : 0 }));
      const rules = [code({ value: 1 + (n % 90) }), code({ kind: 'amount', value: 1 + (n % 1000) })];
      for (const rule of rules) {
        const b = priceBasket(items, rule);
        if (!b.ok) continue;
        expect(b.items.reduce((sum, i) => sum + i.paid, 0)).toBe(b.total);
        expect(b.total).toBe(b.subtotal - b.discount);
        expect(b.items.every((i) => i.paid >= 0 && i.paid <= i.price && Number.isInteger(i.paid))).toBe(true);
      }
    }
  });

  it('never makes an item cost less than nothing', () => {
    const b = priced(Array.from({ length: 12 }, () => item({ price: 1000 })), code({ kind: 'amount', value: 11891 }));
    expect(Math.min(...b.items.map((i) => i.paid))).toBeGreaterThanOrEqual(0);
    expect(b.total).toBe(109);
  });

  it('turns down a code that leaves nothing to pay, or a basket under its minimum', () => {
    expect(priceBasket([item({ price: 2000 })], code({ kind: 'amount', value: 2000 })).ok).toBe(false);
    expect(priceBasket([item({ price: 2000 })], code({ minimum: 2001 }))).toMatchObject({ ok: false, error: expect.stringContaining('£20.01') });
    expect(priceBasket([]).ok).toBe(false);
  });

  it('only lets an optional item be taken out', () => {
    const items = [item(), item({ name: 'Extra page', optional: true })];
    expect(chosenItems(items, [0, 1]).map((i) => i.name)).toEqual(['Logo design']);
  });
});

it('checks a code’s dates and limits', () => {
  expect(codeProblem(code(), 100, 0, false)).toBeNull();
  expect(codeProblem(null, 100, 0, false)).toContain('isn’t valid');
  expect(codeProblem(code({ active: false }), 100, 0, false)).toContain('isn’t valid');
  expect(codeProblem(code({ ends: 99 }), 100, 0, false)).toContain('run out');
  expect(codeProblem(code({ maxUses: 3 }), 100, 3, false)).toContain('used up');
  expect(codeProblem(code({ oncePerCustomer: true }), 100, 1, true)).toContain('already used');
  expect(codeProblem(code(), 100, 1, true)).toBeNull();
});

it('ends a code at midnight UK time, summer and winter', () => {
  expect(new Date(endOfUkDay('2027-01-31')! * 1000).toISOString()).toBe('2027-01-31T23:59:59.000Z');
  expect(new Date(endOfUkDay('2027-06-30')! * 1000).toISOString()).toBe('2027-06-30T22:59:59.000Z');
  expect(endOfUkDay('2027-02-30')).toBeNull();
});

it('reads money the way people type it, and nothing else', () => {
  expect([pence('£1,250.50'), pence('250'), pence(' 49.5 ')]).toEqual([125050, 25000, 4950]);
  expect([pence('-5'), pence('1e5'), pence('12.345'), pence('abc'), pence('')]).toEqual([null, null, null, null, null]);
});

describe('the new link form', () => {
  const row = { name: 'Logo design', amount: '250', vat: 'plus' };
  it('adds VAT, leaves it, or has none', () => {
    const r = parseLink({ items: [row, { ...row, vat: 'includes' }, { ...row, vat: 'none' }] });
    expect(r.ok && r.value.items.map((i) => [i.price, i.vat])).toEqual([[30000, 20], [25000, 20], [25000, 0]]);
  });
  it('says what is wrong and where', () => {
    expect(parseLink(null)).toMatchObject({ ok: false });
    expect(parseLink({ items: [{ name: '' }] })).toMatchObject({ ok: false });
    expect(parseLink({ items: [row, { name: 'Hosting', amount: 'lots' }] })).toMatchObject({ error: expect.stringMatching(/^Item 2: Enter the price/) });
    expect(parseLink({ items: [{ ...row, optional: true }] })).toMatchObject({ error: expect.stringContaining('has to stay') });
    expect(parseLink({ items: [row], email: 'nope' })).toMatchObject({ error: expect.stringContaining('email') });
    expect(parseLink({ items: [{ ...row, amount: '20000' }] })).toMatchObject({ error: expect.stringContaining('£20,000') });
  });
});

it('checks the new code form', () => {
  const now = Date.parse('2027-01-01') / 1000;
  expect(parseCode({ code: 'welcome 10', kind: 'percent', value: '10%', once: 'on', maxUses: '5' }, now)).toMatchObject({ ok: true, value: { code: 'WELCOME10', value: 10, oncePerCustomer: true, maxUses: 5, ends: null, minimum: 0 } });
  expect(parseCode({ code: 'TWENTY', kind: 'amount', value: '20', minimum: '100' }, now)).toMatchObject({ ok: true, value: { value: 2000, minimum: 10000 } });
  for (const bad of [{ code: 'A!' }, { code: 'OK1', value: '' }, { code: 'OK1', value: '91' }, { code: 'OK1', value: '10.5' }, { code: 'OK1', value: '10', ends: '2026-12-31' }, { code: 'OK1', value: '10', maxUses: '-1' }, { code: 'OK1', kind: 'amount', value: '0' }, { code: 'OK1', value: '10', minimum: 'x' }]) {
    expect(parseCode(bad, now).ok, JSON.stringify(bad)).toBe(false);
  }
});

it('needs a name and a real email to pay', () => {
  expect(readPayer({ name: ' Sam  Example ', email: 'SAM@Example.com' })).toEqual({ payer: { name: 'Sam Example', business: '', email: 'sam@example.com' }, errors: {} });
  expect(Object.keys(readPayer({ email: 'a@b' }).errors)).toEqual(['name', 'email']);
});
