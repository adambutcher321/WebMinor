import { createHmac, timingSafeEqual } from 'node:crypto';
import Stripe from 'stripe';

/**
 * Stripe for WebMinor. Only test keys are accepted unless DIRECT_DEBIT_LIVE is
 * "yes", so real money can't be taken by pasting the wrong key.
 */
export function stripeKey(): string | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  if (!/^(sk|rk)_test_/.test(key) && process.env.DIRECT_DEBIT_LIVE !== 'yes') {
    console.error('Direct Debit: a live Stripe key is set but DIRECT_DEBIT_LIVE is not "yes". Refusing to use it.');
    return null;
  }
  return key;
}

export function getStripe(): Stripe | null {
  const key = stripeKey();
  if (!key) return null;
  // Local rehearsal without a Stripe account: scripts/direct-debit/stand-in.mjs.
  // Only ever this computer, only with a test key, and never on Vercel.
  const standIn = process.env.VERCEL || !key.startsWith('sk_test_') ? undefined : process.env.STRIPE_STAND_IN;
  if (standIn) {
    const url = new URL(standIn);
    if (url.hostname === 'localhost') return new Stripe(key, { host: url.hostname, port: Number(url.port), protocol: 'http' });
  }
  return new Stripe(key);
}

/** Signs a customer ID, so only the link in Adam's email can start payments. */
export function startToken(customerId: string): string {
  const key = stripeKey();
  if (!key) throw new Error('Stripe is not set up');
  return createHmac('sha256', key).update(`start-payments:${customerId}`).digest('hex');
}

export function validStartToken(customerId: string, token: string): boolean {
  if (!stripeKey()) return false;
  const expected = Buffer.from(startToken(customerId));
  const given = Buffer.from(token);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Test keys must only ever hear about test events, and live keys about live ones. */
export const isLiveKey = () => !/^(sk|rk)_test_/.test(stripeKey() ?? '');
