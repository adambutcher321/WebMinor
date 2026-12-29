'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { signInEmail } from '@/lib/directDebit/emails';
import { ADMIN_COOKIE, cookieOptions, makeToken, readToken, siteOrigin } from '@/lib/directDebit/security';
import { getStripe } from '@/lib/directDebit/stripe';

const WINDOW = 5 * 60;
const LINK = 15 * 60;
const SESSION = 8 * 60 * 60;

export interface SignInState {
  message: string;
  ok: boolean;
}

const ip = async () => (await headers()).get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

/** Emails a link to the WebMinor inbox. Nobody can choose where it goes, so there is nothing to guess. */
export async function sendLink(): Promise<SignInState> {
  if (!getStripe()) return { ok: false, message: 'Stripe isn’t set up here, so there is nothing to sign in to.' };
  if (!checkRateLimit(`admin-link:${await ip()}`, 5, 60 * 60 * 1000).allowed) return { ok: false, message: 'Too many tries. Wait an hour and try again.' };
  // The same link for each five minutes, so pressing twice or a stranger pressing can't fill the inbox.
  const start = Math.floor(Date.now() / 1000 / WINDOW) * WINDOW;
  const token = makeToken('admin-link', 'webminor', LINK, start * 1000);
  const h = await headers();
  const origin = siteOrigin(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`);
  // After the # so the link's secret never reaches a server log.
  const mail = await signInEmail(`${origin}/admin/sign-in#${token}`, `admin-link-${start}`);
  return mail.ok
    ? { ok: true, message: 'Sent. Open the email in the WebMinor inbox and follow the link.' }
    : { ok: false, message: 'The email didn’t go. Try again in a minute.' };
}

export async function signIn(_: SignInState, form: FormData): Promise<SignInState> {
  if (!checkRateLimit(`admin-sign-in:${await ip()}`, 10, 60 * 60 * 1000).allowed) return { ok: false, message: 'Too many tries. Wait an hour and try again.' };
  if (!getStripe() || readToken('admin-link', String(form.get('token') ?? '')) !== 'webminor') {
    return { ok: false, message: 'That link has run out. Ask for a new one.' };
  }
  (await cookies()).set(ADMIN_COOKIE, makeToken('admin', 'webminor', SESSION), cookieOptions(SESSION));
  redirect('/admin/direct-debits');
}

export async function signOut(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
  redirect('/admin/sign-in');
}
