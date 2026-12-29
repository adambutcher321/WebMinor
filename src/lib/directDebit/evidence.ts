import type Stripe from 'stripe';
import { sha256, sign, verify } from './security';

/* The record that shows what a customer agreed to. It lives on their Stripe
   customer, in two parts:

   - the agreement: written once at sign-up and sealed, so a later edit shows
   - the history: one line per event. Each line's code covers the line before,
     so changing, removing or reordering any line but the last shows too

   Stripe keeps its own separate record of the Instruction (when it was accepted,
   from which address), and that one can't be edited by anybody here. */

/** Everything the seal covers. Never add to this list: older seals would stop matching. */
const SEALED = [
  'reference', 'business', 'first_name', 'last_name', 'email_given', 'phone_given', 'plan', 'plan_name', 'monthly', 'setup', 'minimum_months',
  'terms_version', 'guarantee_version', 'authority_version', 'agreed', 'sign_method', 'sign_name', 'sign_1', 'sign_2', 'sign_3',
  'terms_accepted_at', 'terms_accepted_ip',
] as const;

const sealText = (customerId: string, m: Stripe.Metadata) => JSON.stringify([customerId, ...SEALED.map((k) => m[k] ?? '')]);

export const makeSeal = (customerId: string, m: Stripe.Metadata) => sign('evidence', sealText(customerId, m));

export type SealCheck = 'intact' | 'changed' | 'none';

export const checkSeal = (customerId: string, m: Stripe.Metadata): SealCheck =>
  !m.seal ? 'none' : verify('evidence', sealText(customerId, m), m.seal) ? 'intact' : 'changed';

/** A short reference for people to quote. It gives nothing away and never changes. */
export function publicReference(customerId: string): string {
  const letters = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const hash = Buffer.from(sha256(`webminor-reference:${customerId}`), 'hex');
  return `DD${[...hash.subarray(0, 8)].map((b) => letters[b % letters.length]).join('')}`;
}

export interface LogEntry {
  at: Date;
  text: string;
}

const LOG_KEYS = Array.from({ length: 10 }, (_, i) => `log_${String(i + 1).padStart(2, '0')}`);
const MAC = 12;

const lines = (m: Stripe.Metadata) => LOG_KEYS.flatMap((k) => (m[k] ? m[k].split('\n') : []));

export function readLog(customerId: string, m: Stripe.Metadata): { entries: LogEntry[]; intact: boolean } {
  let before = customerId;
  let intact = true;
  const entries = lines(m).map((line) => {
    const [at, text, code] = line.split('|');
    if (!verify('log', `${before}|${at}|${text}`, code ?? '', MAC)) intact = false;
    before = code ?? '';
    return { at: new Date(at), text: text ?? '' };
  });
  return { entries, intact };
}

/** The metadata change that adds one line, or null when there is no room left. */
export function logUpdate(customerId: string, m: Stripe.Metadata, text: string, now = new Date()): Stripe.Metadata | null {
  const at = now.toISOString().replace(/\.\d+Z$/, 'Z');
  const clean = text.replace(/[|\n]/g, ' ').slice(0, 160);
  const before = lines(m).at(-1)?.split('|')[2] ?? customerId;
  const line = `${at}|${clean}|${sign('log', `${before}|${at}|${clean}`, MAC)}`;
  const last = LOG_KEYS.findLastIndex((k) => m[k]);
  if (last >= 0 && m[LOG_KEYS[last]].length + line.length + 1 <= 500) return { [LOG_KEYS[last]]: `${m[LOG_KEYS[last]]}\n${line}` };
  const next = LOG_KEYS[last + 1];
  return next ? { [next]: line } : null;
}

/** Adds a line to a customer's history, with any other changes made in the same step. */
export async function record(stripe: Stripe, customerId: string, text: string, also: Stripe.Metadata = {}): Promise<void> {
  // Two events can land together and the later save would drop the earlier line,
  // so look again a moment afterwards and put it back if that happened.
  for (let attempt = 0; attempt < 3; attempt++) {
    const customer = await stripe.customers.retrieve(customerId);
    if (customer.deleted) return;
    const change = logUpdate(customerId, customer.metadata, text);
    if (!change) console.error('Direct Debit: the history is full for', customerId);
    await stripe.customers.update(customerId, { metadata: { ...also, ...change } });
    const added = change && Object.values(change)[0].split('\n').at(-1)!;
    if (!added) return;
    await new Promise((r) => setTimeout(r, 200 + Math.random() * 200));
    const saved = await stripe.customers.retrieve(customerId);
    if (saved.deleted || lines(saved.metadata).includes(added)) return;
  }
}
