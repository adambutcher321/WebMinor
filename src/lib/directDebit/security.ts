import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { stripeKey } from './stripe';

/* Signing for links, cookies and the evidence record. DIRECT_DEBIT_SECRET is
   the key. Without it the Stripe key is used, as it always was, which works but
   means changing the Stripe key breaks older links and seals. Both are accepted
   when checking, so adding the secret later breaks nothing. */

export type Purpose = 'done' | 'admin' | 'admin-link' | 'evidence' | 'log';

function secrets(): string[] {
  const keys = [process.env.DIRECT_DEBIT_SECRET, stripeKey()].filter((k): k is string => Boolean(k && k.length >= 8));
  if (!keys.length) throw new Error('Direct Debit has no signing key');
  return keys;
}

const mac = (key: string, purpose: Purpose, text: string) => createHmac('sha256', key).update(`${purpose}:${text}`).digest('base64url');

const same = (a: string, b: string) => {
  const [x, y] = [Buffer.from(a), Buffer.from(b)];
  return x.length === y.length && timingSafeEqual(x, y);
};

export const sign = (purpose: Purpose, text: string, length = 43) => mac(secrets()[0], purpose, text).slice(0, length);

export const verify = (purpose: Purpose, text: string, given: string, length = 43) =>
  secrets().some((key) => same(mac(key, purpose, text).slice(0, length), given));

/** A value that can't be altered and stops working after a while. */
export function makeToken(purpose: Purpose, value: string, seconds: number, now = Date.now()): string {
  const body = Buffer.from(JSON.stringify([value, Math.floor(now / 1000) + seconds])).toString('base64url');
  return `${body}.${sign(purpose, body)}`;
}

export function readToken(purpose: Purpose, token: string | undefined, now = Date.now()): string | null {
  const [body, given, extra] = (token ?? '').split('.');
  if (!body || !given || extra !== undefined || !verify(purpose, body, given)) return null;
  try {
    const [value, until] = JSON.parse(Buffer.from(body, 'base64url').toString()) as [string, number];
    return typeof value === 'string' && until > now / 1000 ? value : null;
  } catch {
    return null;
  }
}

export const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

/** True only for a request our own pages made. Browsers set these headers and a page can't fake them. */
export function fromOurSite(headers: Headers): boolean {
  const site = headers.get('sec-fetch-site');
  if (site) return site === 'same-origin';
  const origin = headers.get('origin');
  try {
    return Boolean(origin) && new URL(origin!).host === (headers.get('x-forwarded-host') ?? headers.get('host'));
  } catch {
    return false;
  }
}

/** Our own address for links in emails. Never taken from the request on the live site, where it could be faked. */
export function siteOrigin(fallback: string): string {
  if (process.env.VERCEL_ENV === 'production') return 'https://www.webminor.co.uk';
  return fallback;
}

export const cookieOptions = (seconds: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production' && !process.env.STRIPE_STAND_IN,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: seconds,
});

export const DONE_COOKIE = 'dd_done';
export const ADMIN_COOKIE = 'dd_admin';
