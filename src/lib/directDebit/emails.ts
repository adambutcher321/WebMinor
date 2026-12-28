import { Resend } from 'resend';
import { greetingName } from '@/lib/email/sendConfirmation';
import { CONFIRMATION_FILENAME } from '@/lib/pdf/DirectDebitConfirmation';
import { money, withVat } from './plans';

const FROM = process.env.ENQUIRY_FROM ?? 'WebMinor Website <website@webminor.co.uk>';
const INBOX = process.env.ENQUIRY_TO ?? 'hello@webminor.co.uk';

interface Email {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  /** Resend drops a second email with the same key, so a repeat run sends nothing twice. */
  key: string;
  pdf?: Buffer | null;
}

async function send({ to, replyTo, subject, text, key, pdf }: Email): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`=== To ${to}: ${subject}${pdf ? ` (PDF attached, ${pdf.length} bytes)` : ''} ===\n${text}\n`);
    return process.env.NODE_ENV !== 'production';
  }
  try {
    const { error } = await new Resend(apiKey).emails.send(
      { from: FROM, to: [to], subject, text, ...(replyTo ? { replyTo } : {}), ...(pdf ? { attachments: [{ filename: CONFIRMATION_FILENAME, content: pdf }] } : {}) },
      { idempotencyKey: key },
    );
    if (error) console.error('Direct Debit email failed:', error.name, error.message);
    return !error;
  } catch (err) {
    console.error('Direct Debit email failed:', err);
    return false;
  }
}

export interface SignedUp {
  sessionId: string;
  business: string;
  contactName: string;
  email: string;
  planName: string;
  monthly: number;
  setup: number;
  startUrl: string;
  pdf?: Buffer | null;
}

export function customerEmailText(s: SignedUp): string {
  const first = greetingName(s.contactName);
  const month = money(withVat(s.monthly));
  return `${first ? `Hi ${first},` : 'Hello,'}

Your Direct Debit for ${s.planName} is set up. Nothing has been taken.${s.pdf ? ' Your confirmation is attached as a PDF to keep.' : ''}

What happens next:
1. I'll be in touch about your words and photos.
2. I design your home page and send it to you as a private link.
3. If it isn't for you, tell me and I'll cancel the Direct Debit. You've paid nothing.
4. If you're happy, your payments start. ${
    s.setup > 0
      ? `The first is ${money(withVat(s.setup + s.monthly))} including VAT, which is the set-up fee and your first month. After that it's ${month} a month including VAT.`
      : `It's ${month} a month including VAT.`
  }

You'll get an email before any payment is taken. It will show as Stripe on your bank statement, because Stripe collects it for me.

The terms you agreed to are at https://www.webminor.co.uk/terms/monthly-plans

Adam Butcher
WebMinor, Saltash
01752 845258`;
}

/** True once Adam's email has gone. The customer's copy is best-effort. */
export async function signedUpEmails(s: SignedUp): Promise<boolean> {
  const [adam] = await Promise.all([
    send({
      to: INBOX,
      replyTo: s.email,
      subject: `Direct Debit signed: ${s.business} (${s.planName})`,
      key: `signed-inbox-${s.sessionId}`,
      pdf: s.pdf,
      text: `${s.contactName} at ${s.business} has set up a Direct Debit.

Plan: ${s.planName}
Monthly: £${s.monthly} + VAT (${money(withVat(s.monthly))})
Set-up: ${s.setup > 0 ? `£${s.setup} + VAT (${money(withVat(s.setup))})` : 'none'}
Email: ${s.email}

Nothing has been taken. When they've approved their home page, start the payments here:
${s.startUrl}

Keep this email: the link only works for this customer.`,
    }),
    send({
      to: s.email,
      replyTo: INBOX,
      subject: 'Your Direct Debit is set up',
      key: `signed-customer-${s.sessionId}`,
      pdf: s.pdf,
      text: customerEmailText(s),
    }),
  ]);
  return adam;
}

export function paymentFailedEmail(p: {
  invoiceId: string;
  attempt: number;
  business: string;
  email: string;
  amount: number;
  /** When Stripe tries again by itself, in seconds. Null once it has given up. */
  nextTry: number | null;
}): Promise<boolean> {
  const day = p.nextTry
    ? new Date(p.nextTry * 1000).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', timeZone: 'Europe/London' })
    : null;
  return send({
    to: INBOX,
    replyTo: p.email || undefined,
    subject: `Direct Debit failed: ${p.business}`,
    key: `failed-${p.invoiceId}-${p.attempt}`,
    text: `The ${money(p.amount)} payment from ${p.business} didn't go through.

Email: ${p.email}

${
      day
        ? `Stripe will try again by itself on ${day}, so there's no need to retry it. The bank's reason is on the customer's page in Stripe.`
        : `Stripe won't try again by itself. Open the customer in Stripe to see the bank's reason, then get in touch with them.`
    }`,
  });
}
