import type Stripe from 'stripe';

/* What Stripe says about a Direct Debit, in words. Only the bank accepting it
   makes it active: finishing the form never does. */

export type DebitStatus = 'draft' | 'expired' | 'pending' | 'active' | 'failed' | 'cancelled';

export const STATUS: Record<DebitStatus, { label: string; customer: string; admin: string }> = {
  draft: {
    label: 'Not finished',
    customer: 'The bank details page hasn’t been finished, so nothing is set up.',
    admin: 'They filled in our form but haven’t finished Stripe’s bank details page.',
  },
  expired: {
    label: 'Expired',
    customer: 'The sign-up wasn’t finished in time, so nothing is set up.',
    admin: 'They never finished the bank details page, and the link to it has run out.',
  },
  pending: {
    label: 'Submitted, waiting for the bank',
    customer: 'Stripe has sent your Instruction to your bank. Banks normally accept within about 3 working days.',
    admin: 'Sent to their bank. It normally becomes active in about 3 working days.',
  },
  active: {
    label: 'Active',
    customer: 'Your bank has accepted your Direct Debit Instruction.',
    admin: 'Their bank has accepted it, so payments can be taken.',
  },
  failed: {
    label: 'Refused by the bank',
    customer: 'Your bank didn’t accept the Instruction, so no payments can be taken. Please get in touch and I’ll help you set it up again.',
    admin: 'Their bank refused it. No payment can be taken. They need to sign up again.',
  },
  cancelled: {
    label: 'Cancelled',
    customer: 'This Direct Debit has been cancelled, so no payments can be taken.',
    admin: 'It has been cancelled, so no payment can be taken. They need to sign up again to restart.',
  },
};

export function mandateStatus(mandate: Stripe.Mandate): DebitStatus {
  const network = mandate.payment_method_details.bacs_debit?.network_status;
  if (network === 'refused') return 'failed';
  if (network === 'revoked') return 'cancelled';
  if (mandate.status === 'inactive') return 'cancelled';
  return network === 'accepted' && mandate.status === 'active' ? 'active' : 'pending';
}
