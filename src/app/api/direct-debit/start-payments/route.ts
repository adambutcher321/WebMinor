import { NextRequest, NextResponse } from 'next/server';
import { startPayments } from '@/lib/directDebit/signUp';
import { getStripe, validStartToken } from '@/lib/directDebit/stripe';

/* The button on /start/payments. It is a POST so that an email scanner opening
   the link can never start anyone's payments. */
export async function POST(request: NextRequest) {
  const form = await request.formData().catch(() => null);
  const customer = String(form?.get('customer') ?? '');
  const token = String(form?.get('token') ?? '');
  const stripe = getStripe();
  if (!stripe || !validStartToken(customer, token)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  const back = new URL('/start/payments', request.nextUrl.origin);
  back.searchParams.set('customer', customer);
  back.searchParams.set('token', token);
  try {
    back.searchParams.set('result', await startPayments(stripe, customer));
  } catch (err) {
    console.error('Starting payments failed:', (err as { code?: string }).code ?? (err as Error).name);
    back.searchParams.set('result', 'error');
  }
  return NextResponse.redirect(back, 303);
}
