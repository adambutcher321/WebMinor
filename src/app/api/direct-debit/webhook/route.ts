import type Stripe from 'stripe';
import { NextRequest, NextResponse } from 'next/server';
import { mandateProblem, paymentDisputed, paymentFailedEmail } from '@/lib/directDebit/emails';
import { siteOrigin } from '@/lib/directDebit/security';
import { recordSignUp, syncMandate } from '@/lib/directDebit/signUp';
import { getStripe, isLiveKey } from '@/lib/directDebit/stripe';
import { cardDisputed } from '@/lib/pay/emails';
import { recordPayment } from '@/lib/pay/store';

const idOf = (v: string | { id: string } | null | undefined) => (typeof v === 'string' ? v : v?.id);

/** The customer a mandate belongs to, even after the bank account has been removed from them. */
async function customerOf(stripe: Stripe, mandate: Stripe.Mandate): Promise<string | undefined> {
  const method = await stripe.paymentMethods.retrieve(idOf(mandate.payment_method)!);
  if (method.customer) return idOf(method.customer);
  const { data } = await stripe.customers.search({ query: `metadata["mandate"]:"${mandate.id}"`, limit: 1 });
  return data[0]?.id;
}

/* Stripe calls this whenever something happens to a Direct Debit, or a payment
   link is paid. Any answer
   other than 2xx makes Stripe try again later. Each step looks up how things
   stand now instead of believing the event, so repeats and events in the wrong
   order do no harm, and every email has a key that stops it going twice. */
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
  if (event.livemode !== undefined && event.livemode !== isLiveKey()) return NextResponse.json({ ignored: 'Wrong mode' });

  const origin = siteOrigin(request.nextUrl.origin);
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        if (event.data.object.mode === 'setup') await recordSignUp(stripe, event.data.object.id, origin);
        else if (event.data.object.metadata?.payment_link) await recordPayment(stripe, event.data.object.id, origin);
        break;

      case 'mandate.updated':
      case 'payment_method.automatically_updated': {
        const customerId = event.type === 'mandate.updated' ? await customerOf(stripe, event.data.object) : idOf(event.data.object.customer);
        const now = customerId ? await syncMandate(stripe, customerId) : null;
        // Once per bad outcome, and not when it was Adam who pressed cancel.
        if (now && (now.status === 'failed' || now.status === 'cancelled') && now.metadata.mandate_told !== now.status) {
          const mail = await mandateProblem(now, `${origin}/admin/direct-debits/${now.customerId}`);
          if (!mail.ok) throw new Error('Could not email about a refused or cancelled Direct Debit');
          await stripe.customers.update(now.customerId, { metadata: { mandate_told: now.status } });
        }
        break;
      }

      case 'invoice.payment_failed': {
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
        break;
      }

      case 'charge.dispute.created': {
        const dispute = event.data.object;
        const charge = await stripe.charges.retrieve(idOf(dispute.charge)!);
        // A card payment that isn't from a payment link belongs to something else on the same Stripe account.
        if (charge.payment_method_details?.type === 'card') {
          if (!charge.metadata?.payment_link) break;
          const told = await cardDisputed({
            id: dispute.id,
            who: charge.metadata.customer || charge.billing_details?.name || 'A customer',
            amount: dispute.amount,
            reason: dispute.reason,
            replyBy: dispute.evidence_details?.due_by ?? null,
          });
          if (!told.ok) throw new Error('Could not email about a card dispute');
          break;
        }
        const customer = idOf(charge.customer) ? await stripe.customers.retrieve(idOf(charge.customer)!) : null;
        const business = customer && !customer.deleted ? (customer.name ?? 'a customer') : 'a customer';
        if (!(await paymentDisputed({ id: dispute.id, business, amount: dispute.amount })).ok) throw new Error('Could not email about a refund claim');
        break;
      }
    }
    return NextResponse.json({ received: true });
  } catch (err) {
    console.error(`Stripe webhook failed on ${event.type}:`, (err as Error).message);
    return NextResponse.json({ error: 'Try again' }, { status: 500 });
  }
}
