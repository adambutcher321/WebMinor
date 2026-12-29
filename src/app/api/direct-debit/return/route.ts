import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { DIRECT_DEBIT_ON } from '@/lib/directDebit/plans';
import { DONE_COOKIE, cookieOptions, makeToken, siteOrigin } from '@/lib/directDebit/security';
import { recordSignUp } from '@/lib/directDebit/signUp';
import { getStripe } from '@/lib/directDebit/stripe';

const HOUR = 60 * 60;

/* Where Stripe sends the customer back to. It swaps Stripe's ID in the address
   for a signed cookie, so nothing that opens the confirmation is left in the
   address bar, the browser history or the visitor counts. */
export async function GET(request: NextRequest) {
  const stripe = getStripe();
  const id = request.nextUrl.searchParams.get('session_id') ?? '';
  if (!DIRECT_DEBIT_ON || !stripe || !/^cs_\w+$/.test(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`direct-debit-return:${ip}`, 30, HOUR * 1000).allowed) return NextResponse.json({ error: 'Too many tries' }, { status: 429 });

  const origin = siteOrigin(request.nextUrl.origin);
  try {
    await recordSignUp(stripe, id, origin);
  } catch (err) {
    if ((err as { code?: string }).code === 'resource_missing') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    // Stripe's webhook tries again. The next page reads the true position for itself.
    console.error('Recording a Direct Debit failed:', (err as Error).message);
  }
  const response = NextResponse.redirect(new URL('/start/done', origin), 303);
  response.cookies.set(DONE_COOKIE, makeToken('done', id, HOUR), cookieOptions(HOUR));
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
