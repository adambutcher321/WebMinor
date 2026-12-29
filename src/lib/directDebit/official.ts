/* Wording that isn't ours to change. Copied word for word on 29 December 2026.
   If a source changes, copy it again and move the version on: the version each
   customer saw is stored with their sign-up. */

/** Stripe is the Service User, so this is Stripe's Guarantee, not a WebMinor one.
 *  https://stripe.com/gb/legal/bacs-direct-debit-guarantee */
export const GUARANTEE = {
  title: 'The Direct Debit Guarantee',
  version: 'stripe-2026-12-29',
  source: 'https://stripe.com/gb/legal/bacs-direct-debit-guarantee',
  points: [
    'This Guarantee is offered by all banks and building societies that accept instructions to pay Direct Debits',
    'If there are any changes to the amount, date or frequency of your Direct Debit Stripe will notify you 2 working days in advance of your account being debited or as otherwise agreed. If you request Stripe to collect a payment, confirmation of the amount and date will be given to you at the time of the request',
    'If an error is made in the payment of your Direct Debit, by Stripe or your bank or building society, you are entitled to a full and immediate refund of the amount paid from your bank or building society',
    'If you receive a refund you are not entitled to, you must pay it back when Stripe asks you to',
    'You can cancel a Direct Debit at any time by simply contacting your bank or building society. Written confirmation may be required. Please also notify us.',
  ],
} as const;

/** The tick box Stripe requires, with our name in the two gaps. "authorize" is Stripe's spelling.
 *  https://docs.stripe.com/payments/bacs-debit/mandate-collection-requirements */
export const AUTHORITY = {
  version: 'stripe-2026-12-29',
  text: 'I understand that WebMinor has partnered with Stripe, who collects Direct Debits on behalf of WebMinor and confirm that I am the account holder and the only person required to authorize debits from this account.',
} as const;

/** The authority on Bacs's standard Instruction (form DDI 1), with Stripe in the two gaps. The
 *  customer gives the Instruction itself on Stripe's page, and Stripe keeps the signed copy. */
export const INSTRUCTION = {
  title: 'Instruction to your bank or building society to pay by Direct Debit',
  version: 'bacs-ddi1-5/15',
  text: 'Please pay Stripe Direct Debits from the account detailed in this Instruction subject to the safeguards assured by the Direct Debit Guarantee. I understand that this Instruction may remain with Stripe and, if so, details will be passed electronically to my Bank/Building Society.',
} as const;

/** Stripe's advance notice, in working days. Bacs's own default is 10, but Stripe's applies here. */
export const NOTICE_DAYS = 2;

/** What a bank statement shows, until Stripe tells us otherwise for a particular customer. */
export const STATEMENT_NAME = 'Stripe';

/** Starts every Bacs reference, so a customer can tell whose payment it is on their statement. */
export const REFERENCE_PREFIX = 'WEBMINOR';

export const COMPANY = {
  trading: 'WebMinor',
  legal: 'Able Print Limited',
  number: '05143261',
  vat: '432542811',
  office: 'Unit 3, Gwel Avon Business Park, Gilston Road, Saltash, Cornwall, PL12 6TW',
  phone: '01752 845258',
  email: 'hello@webminor.co.uk',
  site: 'www.webminor.co.uk',
} as const;
