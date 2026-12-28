import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/audit/rateLimit';
import { DIRECT_DEBIT_ON, findPlan } from '@/lib/directDebit/plans';
import { createSignUp } from '@/lib/directDebit/signUp';
import { getStripe } from '@/lib/directDebit/stripe';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const clip = (v: unknown, n: number) =>
  typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, n) : '';

export async function POST(request: NextRequest) {
  if (!DIRECT_DEBIT_ON) return NextResponse.json({ error: 'Not found' }, { status: 404 });

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  if (!checkRateLimit(`direct-debit:${ip}`, 10, 60 * 60 * 1000).allowed) {
    return NextResponse.json({ error: 'Too many tries' }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const plan = findPlan(clip(body?.plan, 40));
  const business = clip(body?.business, 120);
  const name = clip(body?.name, 80);
  const email = clip(body?.email, 200);
  if (!plan || !business || !name || !EMAIL_RE.test(email) || body?.agreed !== true) {
    return NextResponse.json({ error: 'Something is missing' }, { status: 400 });
  }

  const stripe = getStripe();
  if (!stripe) return NextResponse.json({ error: 'Stripe is not set up' }, { status: 503 });

  try {
    const url = await createSignUp(stripe, plan, { business, name, email, ip }, request.nextUrl.origin);
    return NextResponse.json({ url });
  } catch (err) {
    console.error('Direct Debit sign-up failed:', err);
    return NextResponse.json({ error: 'Stripe did not answer' }, { status: 502 });
  }
}
