import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { fromOurSite } from '@/lib/directDebit/security';
import { getStripe } from '@/lib/directDebit/stripe';
import { type DiscountRule, normaliseCode } from '@/lib/pay/basket';
import { checkCode, getLink } from '@/lib/pay/store';

const no = (error: string, status: number) => NextResponse.json({ error }, { status });

/** The basket's "Apply" button. The code is checked again, from scratch, when they go to pay. */
export async function POST(request: NextRequest, { params }: RouteContext<'/api/pay/[id]/discount'>) {
  if (!fromOurSite(request.headers)) return no('Use the basket on our website.', 403);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`discount:${ip}`, 20, 60 * 60 * 1000).allowed) return no('Too many tries. Wait an hour and try again.', 429);

  const body: Record<string, unknown> | null = await request.json().catch(() => null);
  const code = typeof body?.code === 'string' ? normaliseCode(body.code) : '';
  if (!code) return no('Type a code first.', 400);
  const stripe = getStripe();
  if (!stripe) return no('Codes can’t be checked right now.', 503);
  try {
    const link = await getLink(stripe, (await params).id);
    if (!link?.active || link.payment) return no('This payment link has closed. Reload the page.', 410);
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase().slice(0, 200) : '';
    const found = await checkCode(stripe, code, email);
    if (!found.ok) return no(found.error, 400);
    const { kind, value, minimum } = found.code;
    return NextResponse.json({ code: found.code.code, kind, value, minimum } satisfies DiscountRule);
  } catch (err) {
    console.error('Checking a discount code failed:', (err as Error).name);
    return no('Codes can’t be checked right now. Try again in a minute.', 502);
  }
}
