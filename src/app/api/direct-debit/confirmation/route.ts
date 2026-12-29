import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { pdfResponse } from '@/lib/directDebit/pdfResponse';
import { DIRECT_DEBIT_ON } from '@/lib/directDebit/plans';
import { DONE_COOKIE, readToken } from '@/lib/directDebit/security';
import { getSignUp } from '@/lib/directDebit/signUp';
import { getStripe } from '@/lib/directDebit/stripe';

/* The PDF behind the buttons on /start/done. Only opens in the browser that
   signed up, for an hour. After that the copy is in their email. ?view=print
   shows it in the tab, ready to print, instead of saving it. */
export async function GET(request: NextRequest) {
  const stripe = getStripe();
  if (!DIRECT_DEBIT_ON || !stripe) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const sessionId = readToken('done', request.cookies.get(DONE_COOKIE)?.value);
  if (!sessionId) return NextResponse.redirect(new URL('/start/done', request.nextUrl.origin), 303);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`direct-debit-pdf:${ip}`, 20, 60 * 60 * 1000).allowed) return NextResponse.json({ error: 'Too many tries' }, { status: 429 });

  try {
    const signUp = await getSignUp(stripe, sessionId);
    if (!signUp) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return await pdfResponse(signUp, request.nextUrl.searchParams.get('view') === 'print' ? 'inline' : 'attachment');
  } catch (err) {
    console.error('Direct Debit PDF failed:', (err as Error).message);
    return NextResponse.json({ error: 'Could not make the PDF' }, { status: 502 });
  }
}
