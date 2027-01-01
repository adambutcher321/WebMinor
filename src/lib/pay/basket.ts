/* The rules for payment links and discount codes, and nothing else: no Stripe
   and no network. The basket page uses them to show prices, and the server runs
   them again before any money is taken, so a browser's sums are never trusted. */

export interface LinkItem {
  name: string;
  details: string;
  /** Pence, including any VAT. */
  price: number;
  vat: 0 | 20;
  /** The customer can take it out of the basket. */
  optional: boolean;
}

/** One thing bought, as it was at the moment of payment. */
export interface BoughtItem {
  name: string;
  /** Pence, including VAT, before any discount. */
  price: number;
  /** What was really charged for it. */
  paid: number;
  vat: 0 | 20;
}

export interface DiscountCode {
  code: string;
  kind: 'percent' | 'amount';
  /** A whole percentage, or pence. */
  value: number;
  /** Pence, including VAT. 0 for no minimum. */
  minimum: number;
  /** Seconds. Null for no end date. */
  ends: number | null;
  oncePerCustomer: boolean;
  /** 0 for no limit. */
  maxUses: number;
  active: boolean;
}

export const MAX_ITEMS = 12;
export const MAX_PERCENT = 90;
/** Stripe won't take less than 30p, and £1 is a sensible floor. */
export const MIN_PAYMENT = 100;
export const MAX_PAYMENT = 2_000_000;

/** What the browser is told about a code: enough to do the sums. */
export type DiscountRule = Pick<DiscountCode, 'code' | 'kind' | 'value' | 'minimum'>;

export type Basket = { ok: true; items: BoughtItem[]; subtotal: number; discount: number; total: number; vat: number } | { ok: false; error: string };

export const beforeVat = (price: number, vat: 0 | 20) => Math.round((price * 100) / (100 + vat));
export const vatOn = (items: Pick<BoughtItem, 'paid' | 'vat'>[]) => items.reduce((sum, i) => sum + i.paid - beforeVat(i.paid, i.vat), 0);
export const sumOf = (items: Pick<LinkItem, 'price'>[]) => items.reduce((sum, i) => sum + i.price, 0);

/** 6000 → "£60", 8280 → "£82.80". */
export const money = (pence: number) =>
  `£${(pence / 100).toLocaleString('en-GB', { minimumFractionDigits: pence % 100 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;

export const takesOff = (d: Pick<DiscountCode, 'kind' | 'value'>) => (d.kind === 'percent' ? `${d.value}%` : money(d.value));

/** "Logo design", or "Logo design and 2 more". */
export const summary = (items: { name: string }[]) => (items.length > 1 ? `${items[0].name} and ${items.length - 1} more` : (items[0]?.name ?? ''));

export const normaliseCode = (raw: string) => raw.toUpperCase().replace(/\s+/g, '').slice(0, 40);

/** Adds up a basket, sharing any discount across the items so each one's VAT stays right. */
export function priceBasket(items: LinkItem[], rule: DiscountRule | null = null): Basket {
  if (!items.length) return { ok: false, error: 'Your basket is empty. Add something back to carry on.' };
  const subtotal = sumOf(items);
  let discount = 0;
  if (rule) {
    if (subtotal < rule.minimum) return { ok: false, error: `${rule.code} needs a basket of ${money(rule.minimum)} or more.` };
    discount = rule.kind === 'percent' ? Math.round((subtotal * rule.value) / 100) : rule.value;
    if (subtotal - discount < MIN_PAYMENT) return { ok: false, error: `${rule.code} takes off more than this basket comes to.` };
  }
  const shares = items.map((i) => Math.floor((discount * i.price) / subtotal));
  // There are always fewer odd pennies than items, so one each from the top uses them up.
  const odd = discount - shares.reduce((a, b) => a + b, 0);
  for (let i = 0; i < odd; i++) shares[i] += 1;
  const bought = items.map(({ name, price, vat }, i) => ({ name, price, paid: price - shares[i], vat }));
  return { ok: true, items: bought, subtotal, discount, total: subtotal - discount, vat: vatOn(bought) };
}

/** Whether a code can be used at all. Its minimum depends on the basket, so priceBasket checks that. */
export function codeProblem(d: DiscountCode | null, now: number, uses: number, usedByThem: boolean): string | null {
  if (!d || !d.active) return 'That code isn’t valid. Check it and try again.';
  if (d.ends !== null && now > d.ends) return 'That code has run out.';
  if (d.maxUses > 0 && uses >= d.maxUses) return 'That code has been used up.';
  if (d.oncePerCustomer && usedByThem) return 'You’ve already used that code.';
  return null;
}

/** Everything in the customer's basket: what must stay, and the extras they kept. */
export const chosenItems = (items: LinkItem[], removed: number[]) => items.filter((item, i) => !(item.optional && removed.includes(i)));

/* ---- The forms in the private area ---- */

export type Parsed<T> = { ok: true; value: T } | { ok: false; error: string };
const no = (error: string) => ({ ok: false as const, error });

const clip = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, max) : '');
/** Keeps line breaks, for details that run to a few lines. */
const clipLines = (v: unknown, max: number) =>
  typeof v === 'string' ? v.replace(/\r\n?/g, '\n').replace(/[^\S\n]+/g, ' ').replace(/(?!\n)\p{Cc}/gu, '').trim().slice(0, max) : '';

/** "£1,250.50" → 125050. Null for anything that isn't an amount of money. */
export function pence(text: string): number | null {
  const plain = text.replace(/[£,\s]/g, '');
  return /^\d{1,7}(\.\d{1,2})?$/.test(plain) ? Math.round(Number(plain) * 100) : null;
}

export const EMAIL = /^[^\s@<>()",;:\\[\]]+@[^\s@<>()",;:\\[\]]+\.[a-z0-9-]{2,}$/i;

export type VatChoice = 'plus' | 'includes' | 'none';

/** What an amount comes to with VAT dealt with the way it was typed. */
export const withVatChoice = (amount: number, vat: VatChoice) => (vat === 'plus' ? Math.round((amount * 120) / 100) : amount);

export interface LinkDetails {
  items: LinkItem[];
  name: string;
  email: string;
}

export interface ItemRow {
  name: string;
  details: string;
  amount: string;
  vat: VatChoice;
  optional: boolean;
}

export function parseLink(body: { items?: unknown; name?: unknown; email?: unknown } | null): Parsed<LinkDetails> {
  const rows = (Array.isArray(body?.items) ? body.items : []).filter((r): r is Record<string, unknown> => typeof r === 'object' && r !== null);
  const filled = rows.filter((r) => clip(r.name, 120) || clip(r.details, 300) || clip(r.amount, 20));
  if (!filled.length) return no('Add at least one item: what it’s for and its price.');
  if (filled.length > MAX_ITEMS) return no(`A link can hold up to ${MAX_ITEMS} items.`);

  const items: LinkItem[] = [];
  for (const [i, r] of filled.entries()) {
    const where = filled.length > 1 ? `Item ${i + 1}: ` : '';
    const name = clip(r.name, 120);
    const amount = pence(clip(r.amount, 20));
    const vat: VatChoice = r.vat === 'none' ? 'none' : r.vat === 'includes' ? 'includes' : 'plus';
    if (name.length < 3) return no(`${where}Say what it’s for.`);
    if (amount === null) return no(`${where}Enter the price in pounds, like 250 or 49.50.`);
    const price = withVatChoice(amount, vat);
    if (price < MIN_PAYMENT) return no(`${where}The price must be at least £1.`);
    items.push({ name, details: clipLines(r.details, 300), price, vat: vat === 'none' ? 0 : 20, optional: r.optional === true });
  }
  if (items.every((i) => i.optional)) return no('At least one item has to stay in the basket, so untick “optional” on one of them.');
  if (sumOf(items) > MAX_PAYMENT) return no(`A link can’t come to more than ${money(MAX_PAYMENT)}.`);
  const email = clip(body?.email, 200).toLowerCase();
  if (email && !EMAIL.test(email)) return no('Check their email address, or leave it blank.');
  return { ok: true, value: { items, name: clip(body?.name, 100), email } };
}

/** The very end of a UK day, in seconds, from "2027-03-31". */
export function endOfUkDay(day: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
  const noon = new Date(`${day}T12:00:00Z`);
  if (Number.isNaN(noon.getTime()) || noon.toISOString().slice(0, 10) !== day) return null;
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', hour: '2-digit', hourCycle: 'h23' }).format(noon));
  return Date.parse(`${day}T23:59:59Z`) / 1000 - (hour - 12) * 3600;
}

export function parseCode(form: Record<string, string | undefined>, now = Date.now() / 1000): Parsed<DiscountCode> {
  const code = normaliseCode(form.code ?? '');
  if (!/^[A-Z0-9]{3,20}$/.test(code)) return no('Use 3 to 20 letters and numbers for the code, like WELCOME10.');
  const kind = form.kind === 'amount' ? 'amount' : 'percent';
  let value: number;
  if (kind === 'percent') {
    value = Number((form.value ?? '').replace(/[%\s]/g, '') || NaN);
    if (!Number.isInteger(value) || value < 1 || value > MAX_PERCENT) return no(`The percentage must be a whole number from 1 to ${MAX_PERCENT}.`);
  } else {
    value = pence(form.value ?? '') ?? 0;
    if (value < 100) return no('The amount off must be at least £1.');
    if (value > MAX_PAYMENT) return no('That’s more than any basket can come to.');
  }
  const minimum = form.minimum?.trim() ? pence(form.minimum) : 0;
  if (minimum === null) return no('Enter the smallest basket in pounds, like 100, or leave it blank.');
  const ends = form.ends ? endOfUkDay(form.ends) : null;
  if (form.ends && ends === null) return no('Pick a date for the code to end, or leave it blank.');
  if (ends !== null && ends < now) return no('That end date has already passed.');
  const maxUses = form.maxUses?.trim() ? Number(form.maxUses) : 0;
  if (!Number.isInteger(maxUses) || maxUses < 0 || maxUses > 100_000) return no('Enter how many times it can be used as a whole number, or leave it blank.');
  return { ok: true, value: { code, kind, value, minimum, ends, oncePerCustomer: form.once === 'on', maxUses, active: true } };
}

/* ---- The customer's form ---- */

export interface Payer {
  name: string;
  business: string;
  email: string;
}

export function readPayer(body: Record<string, unknown> | null): { payer: Payer; errors: Partial<Record<keyof Payer, string>> } {
  const payer = { name: clip(body?.name, 100), business: clip(body?.business, 120), email: clip(body?.email, 200).toLowerCase() };
  return {
    payer,
    errors: {
      ...(payer.name.length < 2 && { name: 'Enter your name.' }),
      ...(!EMAIL.test(payer.email) && { email: 'Enter your email address, like name@example.com.' }),
    },
  };
}
