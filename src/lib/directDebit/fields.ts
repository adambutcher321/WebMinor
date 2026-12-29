import { decodeSignature, isSigned } from './signature';

/* What the form asks for and what counts as filled in. The browser and the
   server both use this, so they can never disagree. Bank details are not here
   on purpose: only Stripe's page ever sees them. */

export interface SignUpInput {
  business: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  /** "yes" if this person can approve payments from the account by themselves. */
  sole: string;
  agreedDebit: boolean;
  agreedAuthority: boolean;
  agreedTerms: boolean;
  signMethod: 'typed' | 'drawn';
  signName: string;
  signature: string;
}

export type FieldErrors = Partial<Record<keyof SignUpInput, string>>;

export const LIMITS = { business: 120, firstName: 50, lastName: 60, email: 200, phone: 25, signName: 110 } as const;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function detailErrors(v: SignUpInput): FieldErrors {
  const e: FieldErrors = {};
  if (!v.business) e.business = 'Enter your business name.';
  if (!v.firstName) e.firstName = 'Enter your first name.';
  if (!v.lastName) e.lastName = 'Enter your surname.';
  if (!v.email) e.email = 'Enter your email address.';
  else if (!EMAIL.test(v.email)) e.email = 'Check your email address. It should look like name@example.co.uk.';
  if (v.phone && !(/^[+\d][\d\s()-]*$/.test(v.phone) && v.phone.replace(/\D/g, '').length >= 10)) {
    e.phone = 'Check your phone number. A UK number has at least 10 digits.';
  }
  if (v.sole !== 'yes' && v.sole !== 'no') e.sole = 'Choose yes or no.';
  return e;
}

export function agreementErrors(v: SignUpInput): FieldErrors {
  const e: FieldErrors = {};
  if (!v.agreedDebit) e.agreedDebit = 'Tick this to pay by Direct Debit.';
  if (!v.agreedAuthority) e.agreedAuthority = 'Tick this to confirm the account is yours to use.';
  if (!v.agreedTerms) e.agreedTerms = 'Tick this to agree to the plan terms.';
  if (v.signMethod === 'drawn') {
    const strokes = decodeSignature(v.signature);
    if (!strokes || !isSigned(strokes)) e.signature = 'Draw your signature in the box, or type your name instead.';
  } else if (v.signName.length < 2) e.signName = 'Type your full name to sign.';
  return e;
}

const clip = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[\s\p{Cc}]+/gu, ' ').trim().slice(0, n) : '');

export function readInput(body: Record<string, unknown> | null): SignUpInput {
  const b = body ?? {};
  const drawn = b.signMethod === 'drawn';
  return {
    business: clip(b.business, LIMITS.business),
    firstName: clip(b.firstName, LIMITS.firstName),
    lastName: clip(b.lastName, LIMITS.lastName),
    email: clip(b.email, LIMITS.email),
    phone: clip(b.phone, LIMITS.phone),
    sole: b.sole === 'yes' ? 'yes' : b.sole === 'no' ? 'no' : '',
    agreedDebit: b.agreedDebit === true,
    agreedAuthority: b.agreedAuthority === true,
    agreedTerms: b.agreedTerms === true,
    signMethod: drawn ? 'drawn' : 'typed',
    signName: drawn ? '' : clip(b.signName, LIMITS.signName),
    signature: drawn && typeof b.signature === 'string' ? b.signature.slice(0, 2000) : '',
  };
}
