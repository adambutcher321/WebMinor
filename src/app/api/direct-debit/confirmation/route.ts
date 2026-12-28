import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { DIRECT_DEBIT_ON } from '@/lib/directDebit/plans';
import { getSignUp } from '@/lib/directDebit/signUp';
import { getStripe } from '@/lib/directDebit/stripe';
import { CONFIRMATION_FILENAME, confirmationPdf } from '@/lib/pdf/DirectDebitConfirmation';

/* The PDF behind the button on /start/done. Stripe's session ID is long and
   random, and only the person who signed up is ever sent it. */
export async function GET(request: NextRequest) {
  const stripe = getStripe();
  const sessionId = request.nextUrl.searchParams.get('session_id') ?? '';
  if (!DIRECT_DEBIT_ON || !stripe || !/^cs_\w+$/.test(sessionId)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`direct-debit-pdf:${ip}`, 20, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ error: 'Too many tries' }, { status: 429 });
  }

  try {
    const signUp = await getSignUp(stripe, sessionId);
    if (!signUp) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return new NextResponse(new Uint8Array(await confirmationPdf(signUp)), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${CONFIRMATION_FILENAME}"`,
        'Cache-Control': 'private, no-store',
      },
    });
  } catch (err) {
    if ((err as { code?: string }).code === 'resource_missing') return NextResponse.json({ error: 'Not found' }, { status: 404 });
    console.error('Direct Debit PDF failed:', err);
    return NextResponse.json({ error: 'Could not make the PDF' }, { status: 502 });
  }
}
