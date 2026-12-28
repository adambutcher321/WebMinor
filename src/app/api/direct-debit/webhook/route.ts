import type Stripe from 'stripe';
import { NextRequest, NextResponse } from 'next/server';
import { paymentFailedEmail } from '@/lib/directDebit/emails';
import { recordSignUp } from '@/lib/directDebit/signUp';
import { getStripe } from '@/lib/directDebit/stripe';

/* Stripe calls this when a Direct Debit is signed or a payment fails. Any
   answer other than 2xx makes Stripe try again later. */
export async function POST(request: NextRequest) {
  const stripe = getStripe();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !secret) return NextResponse.json({ error: 'Stripe is not set up' }, { status: 503 });

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), request.headers.get('stripe-signature') ?? '', secret);
  } catch {
    return NextResponse.json({ error: 'Bad signature' }, { status: 400 });
  }

  try {
    if (event.type === 'checkout.session.completed') {
      await recordSignUp(stripe, event.data.object.id, request.nextUrl.origin);
    } else if (event.type === 'invoice.payment_failed') {
      const invoice = event.data.object;
      const sent = await paymentFailedEmail({
        invoiceId: invoice.id,
        attempt: invoice.attempt_count,
        business: invoice.customer_name ?? 'a customer',
        email: invoice.customer_email ?? '',
        amount: invoice.amount_due,
        nextTry: invoice.next_payment_attempt,
      });
      if (!sent) throw new Error('Could not email about a failed payment');
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error('Direct Debit webhook failed:', err);
    return NextResponse.json({ error: 'Try again' }, { status: 500 });
  }
}
