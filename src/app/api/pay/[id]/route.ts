import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { COMPANY } from '@/lib/directDebit/official';
import { fromOurSite, siteOrigin } from '@/lib/directDebit/security';
import { getStripe } from '@/lib/directDebit/stripe';
import { normaliseCode, readPayer } from '@/lib/pay/basket';
import { startPayment } from '@/lib/pay/store';

const no = (error: string, status: number, more = {}) => NextResponse.json({ error, ...more }, { status });

/** The basket's Pay button: answers with the address of Stripe's payment page. */
export async function POST(request: NextRequest, { params }: RouteContext<'/api/pay/[id]'>) {
  if (!fromOurSite(request.headers)) return no('Use the basket on our website.', 403);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`pay:${ip}`, 20, 60 * 60 * 1000).allowed) return no(`Too many tries. Ring me on ${COMPANY.phone} and I’ll sort it out.`, 429);

  const body: Record<string, unknown> | null = await request.json().catch(() => null);
  const { payer, errors } = readPayer(body);
  if (Object.keys(errors).length) return no('Check your details.', 400, { errors });
  const stripe = getStripe();
  if (!stripe) return no(`Payments aren’t working right now. Ring me on ${COMPANY.phone}.`, 503);
  try {
    const started = await startPayment(
      stripe,
      (await params).id,
      {
        removed: Array.isArray(body?.removed) ? body.removed.filter((n): n is number => Number.isInteger(n)) : [],
        rawCode: typeof body?.code === 'string' ? normaliseCode(body.code) : '',
        payer,
        expected: Number(body?.expected),
      },
      siteOrigin(request.nextUrl.origin),
    );
    return 'url' in started ? NextResponse.json({ url: started.url }) : no(started.error, started.status, { reload: started.reload });
  } catch (err) {
    // Stripe's message can repeat what was typed, so only its type and code are logged.
    const { type, code } = err as { type?: string; code?: string };
    console.error('Starting a card payment failed:', type ?? (err as Error).name, code ?? '');
    if (code === 'email_invalid') return no('Check your details.', 400, { errors: { email: 'Check your email address.' } });
    return no(`The payment page didn’t open. Try again, or ring me on ${COMPANY.phone}.`, 502);
  }
}
