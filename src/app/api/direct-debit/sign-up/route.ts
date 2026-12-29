import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { agreementErrors, detailErrors, readInput } from '@/lib/directDebit/fields';
import { DIRECT_DEBIT_ON, findPlan } from '@/lib/directDebit/plans';
import { fromOurSite, siteOrigin } from '@/lib/directDebit/security';
import { createSignUp } from '@/lib/directDebit/signUp';
import { getStripe } from '@/lib/directDebit/stripe';

const no = (error: string, status: number, more = {}) => NextResponse.json({ error, ...more }, { status });

export async function POST(request: NextRequest) {
  if (!DIRECT_DEBIT_ON) return no('Not found', 404);
  if (!fromOurSite(request.headers)) return no('Use the form on our website', 403);

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`direct-debit:${ip}`, 10, 60 * 60 * 1000).allowed) return no('Too many tries', 429);

  const body: Record<string, unknown> | null = await request.json().catch(() => null);
  const plan = typeof body?.plan === 'string' ? findPlan(body.plan) : undefined;
  const attempt = typeof body?.attempt === 'string' && /^[\w-]{16,64}$/.test(body.attempt) ? body.attempt : null;
  const who = readInput(body);
  const errors = { ...detailErrors(who), ...agreementErrors(who) };
  // Two people needing to approve payments can't be done online: Stripe only takes one.
  if (who.sole === 'no') errors.sole = 'This account needs more than one person to approve payments, so it can’t be set up online.';
  if (!plan || !attempt || Object.keys(errors).length) return no('Something is missing', 400, { errors });

  const stripe = getStripe();
  if (!stripe) return no('Stripe is not set up', 503);

  try {
    return NextResponse.json({ url: await createSignUp(stripe, plan, who, { origin: siteOrigin(request.nextUrl.origin), ip, attempt }) });
  } catch (err) {
    // Stripe's message can repeat what was typed, so only its type and code are logged.
    const { type, code } = err as { type?: string; code?: string };
    console.error('Direct Debit sign-up failed:', type ?? (err as Error).name, code ?? '');
    if (code === 'email_invalid') return no('Something is missing', 400, { errors: { email: 'Check your email address.' } });
    return no('Stripe did not answer', 502);
  }
}
