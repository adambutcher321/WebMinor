import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { siteOrigin } from '@/lib/directDebit/security';
import { getStripe } from '@/lib/directDebit/stripe';
import { isLinkId, recordPayment } from '@/lib/pay/store';

/* Where Stripe sends the customer back to. It records the payment, then goes to
   the link's own page, which now shows it as paid. Stripe's webhook does the
   same job if they close the window before they get here. */
export async function GET(request: NextRequest) {
  const stripe = getStripe();
  const session = request.nextUrl.searchParams.get('session_id') ?? '';
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!stripe || !/^cs_\w+$/.test(session)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  if (!checkRateLimit(`pay-return:${ip}`, 30, 60 * 60 * 1000).allowed) return NextResponse.json({ error: 'Too many tries' }, { status: 429 });

  const origin = siteOrigin(request.nextUrl.origin);
  let id: string | null = null;
  try {
    id = await recordPayment(stripe, session, origin);
  } catch (err) {
    // Saved or not, Stripe's webhook tries again. The link's page shows how things really stand.
    console.error('Recording a card payment failed:', (err as Error).message);
    id = (await stripe.checkout.sessions.retrieve(session).catch(() => null))?.metadata?.payment_link ?? null;
  }
  if (!isLinkId(id)) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const response = NextResponse.redirect(new URL(`/pay/${id}?from=stripe`, origin), 303);
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
