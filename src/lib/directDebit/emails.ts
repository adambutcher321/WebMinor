import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { Resend } from 'resend';
import { greetingName } from '@/lib/email/sendConfirmation';
import { confirmationFilename } from '@/lib/pdf/DirectDebitConfirmation';
import { ukDate } from './dates';
import { logoAllowed } from './logo';
import { COMPANY, GUARANTEE, NOTICE_DAYS } from './official';
import { type Fact, money, paymentFacts, withVat } from './plans';
import type { DebitRecord } from './signUp';
import { type DebitStatus, STATUS } from './status';

/* Stripe sends the emails the Direct Debit rules require: its own confirmation,
   and the notice before each payment. Ours is an extra copy for the customer's
   records, and says so, so the two never look like they disagree. */

const FROM = process.env.ENQUIRY_FROM ?? 'WebMinor Website <website@webminor.co.uk>';
export const INBOX = process.env.ENQUIRY_TO ?? 'hello@webminor.co.uk';

/** Kept in place of an email's ID when the address was turned down, or another run sent it. */
export const REFUSED = 'refused';
export const SENT_EARLIER = 'sent-earlier';

/** Whether an email was accepted for sending, and if not, whether trying again could help.
 *  No ID means an earlier run had already sent it. */
export type MailResult = { ok: true; id: string | null } | { ok: false; retry: boolean };

export interface Attachment {
  filename: string;
  content: Buffer;
  contentId?: string;
}

export interface Email {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html?: string;
  /** Resend drops a second email with the same key, so a repeat run sends nothing twice. */
  key: string;
  attachments?: Attachment[];
}

/** Problems with the address itself. Sending again gives the same answer. */
const HOPELESS = new Set(['validation_error', 'invalid_parameter', 'missing_required_field']);

export async function send({ to, replyTo, subject, text, html, key, attachments = [] }: Email): Promise<MailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    // Rehearsals only. A deployed site must never put customer details in its logs.
    if (process.env.NODE_ENV === 'production') return { ok: false, retry: true };
    console.log(`=== To ${to}: ${subject}${attachments.map((a) => ` [${a.filename}, ${a.content.length} bytes]`).join('')} ===\n${text}\n`);
    return { ok: true, id: `printed-${key}` };
  }
  try {
    const { data, error } = await new Resend(apiKey).emails.send(
      { from: FROM, to: [to], subject, text, ...(html && { html }), ...(replyTo && { replyTo }), ...(attachments.length && { attachments }) },
      { idempotencyKey: key },
    );
    if (data) return { ok: true, id: data.id };
    // Sent already, by an earlier run whose PDF was made at a different minute.
    if (error?.name === 'invalid_idempotent_request') return { ok: true, id: null };
    console.error('Email failed:', error?.name);
    return { ok: false, retry: !HOPELESS.has(error?.name ?? '') };
  } catch (err) {
    console.error('Email failed:', (err as Error).name);
    return { ok: false, retry: true };
  }
}

export type Delivery = 'delivered' | 'on its way' | 'bounced' | 'unknown';

/** What happened to an email after it was sent. */
export async function deliveryOf(id: string | undefined): Promise<Delivery> {
  if (id === REFUSED) return 'bounced';
  if (!id || !process.env.RESEND_API_KEY || !/^[0-9a-f-]{36}$/.test(id)) return 'unknown';
  const { data } = await new Resend(process.env.RESEND_API_KEY).emails.get(id).catch(() => ({ data: null }));
  const event = data?.last_event;
  if (!event) return 'unknown';
  if (event === 'delivered' || event === 'opened' || event === 'clicked') return 'delivered';
  if (event === 'bounced' || event === 'failed' || event === 'suppressed' || event === 'complained') return 'bounced';
  return 'on its way';
}

export const esc = (v: string) => v.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

function debitFacts(d: DebitRecord): Fact[] {
  return [
    { label: 'Confirmation reference', value: d.reference },
    { label: 'Status', value: STATUS[d.status].label },
    ...(d.mandateReference ? [{ label: 'Bank reference', value: d.mandateReference }] : []),
    ...(d.accountName ? [{ label: 'Account name', value: d.accountName }] : []),
    ...(d.sortCode ? [{ label: 'Sort code', value: d.sortCode }] : []),
    ...(d.accountLast4 ? [{ label: 'Account number', value: `****${d.accountLast4}` }] : []),
    { label: 'Collected by', value: `Stripe, for ${COMPANY.trading}` },
  ];
}

const CANCEL = `To change your bank details or cancel, ring ${COMPANY.phone} or reply to this email. You can also cancel through your bank at any time. Please tell me too, because cancelling a Direct Debit doesn't end your plan.`;

const HEADING: Record<DebitStatus, string> = {
  draft: 'Your Direct Debit isn’t finished',
  expired: 'Your Direct Debit isn’t finished',
  pending: 'Your Direct Debit has been sent to your bank',
  active: 'Your Direct Debit is active',
  failed: 'Your bank didn’t accept the Direct Debit',
  cancelled: 'Your Direct Debit is cancelled',
};

const running = (status: DebitStatus) => status === 'pending' || status === 'active';

const nextSteps = (started: boolean) =>
  started
    ? []
    : [
        'I’ll be in touch about your words and photos.',
        'I design your home page and send it to you as a private link.',
        'If it isn’t for you, tell me and I’ll cancel the Direct Debit. You’ve paid nothing.',
        `If you’re happy, your payments start. Stripe emails you ${NOTICE_DAYS} working days before each one.`,
      ];

export function customerEmail(d: DebitRecord, hasPdf: boolean, withLogo = logoAllowed()): { subject: string; text: string; html: string } {
  const first = greetingName(d.contactName);
  const hello = first ? `Hi ${first},` : 'Hello,';
  const intro = `${STATUS[d.status].customer}${hasPdf ? ' Your confirmation is attached as a PDF to keep.' : ''}`;
  const also = 'Stripe will email you its own Direct Debit confirmation as well, normally within 3 working days. Both are about the same Direct Debit.';
  const steps = running(d.status) ? nextSteps(d.startedAt !== null) : [];
  const nothing = running(d.status) && steps.length > 0 ? 'Nothing has been taken yet.' : '';
  const facts = debitFacts(d);
  const pay = paymentFacts(d.plan, d.statementName, NOTICE_DAYS, d.startedAt);
  const terms = `https://${COMPANY.site}/terms/monthly-plans`;
  const small = `${COMPANY.trading} is a trading name of ${COMPANY.legal}, registered in England and Wales, company number ${COMPANY.number}, VAT number ${COMPANY.vat}. Registered office: ${COMPANY.office}.`;
  const list = (f: Fact[]) => f.map((x) => `${x.label}: ${x.value}`).join('\n');

  const text = `${hello}

${intro} ${nothing}

YOUR DIRECT DEBIT
${list(facts)}

WHAT YOU'LL PAY
${list(pay)}
${steps.length ? `\nWHAT HAPPENS NEXT\n${steps.map((x, i) => `${i + 1}. ${x}`).join('\n')}\n` : ''}
${running(d.status) ? `${also}\n\n` : ''}${CANCEL}

The terms you agreed to: ${terms}

${GUARANTEE.title.toUpperCase()}
${GUARANTEE.points.map((p) => `- ${p}`).join('\n')}

Adam Butcher
WebMinor, Saltash
${COMPANY.phone}
${COMPANY.email}

${small}`;

  const font = "font-family:'Space Grotesk',Arial,Helvetica,sans-serif;";
  const rows = (f: Fact[]) =>
    f
      .map(
        (x) =>
          `<tr><td style="${font}padding:9px 12px 9px 0;border-top:1px solid #dde2e8;color:#5b6573;font-size:15px;line-height:1.45;vertical-align:top;width:42%">${esc(x.label)}</td><td style="${font}padding:9px 0;border-top:1px solid #dde2e8;color:#1a1f26;font-size:15px;line-height:1.45;font-weight:bold;vertical-align:top;word-break:break-word">${esc(x.value)}</td></tr>`,
      )
      .join('');
  const p = (html: string) => `<p style="${font}margin:0 0 16px;color:#1a1f26;font-size:16px;line-height:1.6">${html}</p>`;
  const h = (t: string) => `<h2 style="${font}margin:28px 0 10px;color:#0b0d10;font-size:18px;line-height:1.3">${esc(t)}</h2>`;
  const table = (f: Fact[]) => `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-bottom:1px solid #dde2e8">${rows(f)}</table>`;

  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(HEADING[d.status])}</title></head>
<body style="margin:0;padding:0;background:#eef1f4">
<div style="display:none;max-height:0;overflow:hidden">${esc(STATUS[d.status].label)}. ${esc(nothing)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f4"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff">
<tr><td style="background:#0b0d10;padding:24px 28px">
<p style="${font}margin:0 0 20px;color:#ffffff;font-size:22px;font-weight:bold">Web<span style="color:#40e0ff">Minor</span></p>
<h1 style="${font}margin:0;color:#ffffff;font-size:28px;line-height:1.2">${esc(HEADING[d.status])}</h1>
</td></tr>
<tr><td style="padding:28px">
${p(esc(hello))}${p(`${esc(intro)}${nothing ? ` <strong>${esc(nothing)}</strong>` : ''}`)}
${h('Your Direct Debit')}${table(facts)}
${h('What you’ll pay')}${table(pay)}
${steps.length ? `${h('What happens next')}<ol style="${font}margin:0 0 16px;padding-left:22px;color:#1a1f26;font-size:16px;line-height:1.6">${steps.map((x) => `<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ol>` : ''}
${running(d.status) ? p(esc(also)) : ''}${p(esc(CANCEL))}
${p(`<a href="${terms}" style="color:#0b0d10">Read the terms you agreed to</a>`)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #1a1f26;margin:28px 0"><tr><td style="padding:20px">
${withLogo ? '<img src="cid:direct-debit-logo" width="180" height="80" alt="Direct Debit" style="display:block;border:0;margin:0 0 4px -20px">' : ''}
<h2 style="${font}margin:0 0 10px;color:#000000;font-size:18px">${GUARANTEE.title}</h2>
<ul style="${font}margin:0;padding-left:20px;color:#1a1f26;font-size:14px;line-height:1.55">${GUARANTEE.points.map((x) => `<li style="margin-bottom:8px">${esc(x)}</li>`).join('')}</ul>
</td></tr></table>
${p(`Adam Butcher<br>WebMinor, Saltash<br>${COMPANY.phone}<br>${COMPANY.email}`)}
</td></tr>
<tr><td style="${font}padding:18px 28px 26px;border-top:1px solid #dde2e8;color:#5b6573;font-size:13px;line-height:1.5">${esc(small)}</td></tr>
</table></td></tr></table></body></html>`;

  return { subject: `Your Direct Debit Confirmation – ${COMPANY.trading}`, text, html };
}

const pdfFile = (d: DebitRecord, pdf: Buffer | null): Attachment[] => (pdf ? [{ filename: confirmationFilename(d.reference), content: pdf }] : []);

export async function customerConfirmation(d: DebitRecord, pdf: Buffer | null, key: string): Promise<MailResult> {
  // Inline, not linked: nothing about the logo is on a public address.
  const logo = logoAllowed()
    ? await readFile(path.join(process.cwd(), 'src/lib/pdf/assets/direct-debit-logo.png')).catch(() => null)
    : null;
  return send({
    to: d.email,
    replyTo: INBOX,
    key,
    ...customerEmail(d, Boolean(pdf), Boolean(logo)),
    attachments: [...pdfFile(d, pdf), ...(logo ? [{ filename: 'direct-debit-logo.png', content: logo, contentId: 'direct-debit-logo' }] : [])],
  });
}

export function inboxSignedUp(
  d: DebitRecord,
  o: { pdf: Buffer | null; key: string; customerEmailed: boolean; startUrl: string; adminUrl: string },
): Promise<MailResult> {
  const { monthly, setup, name } = d.plan;
  return send({
    to: INBOX,
    replyTo: d.email,
    subject: `Direct Debit signed: ${d.business} (${name})`,
    key: o.key,
    attachments: pdfFile(d, o.pdf),
    text: `${d.contactName} at ${d.business} has set up a Direct Debit.

Reference: ${d.reference}
Status: ${STATUS[d.status].label}
Plan: ${name}
Monthly: £${monthly} + VAT (${money(withVat(monthly))})
Set-up: ${setup > 0 ? `£${setup} + VAT (${money(withVat(setup))})` : 'none'}
Email: ${d.email}${d.phone ? `\nPhone: ${d.phone}` : ''}
${o.customerEmailed ? '' : `\nTheir confirmation email did NOT go. Check the address and send it again from their page.\n`}
Nothing has been taken. When they've approved their home page, start the payments here:
${o.startUrl}

Their record, to send the confirmation again or cancel:
${o.adminUrl}

Keep this email: the first link only works for this customer.`,
  });
}

/** Tells Adam the bank has turned a Direct Debit down, or that it has been cancelled. */
export function mandateProblem(d: DebitRecord, adminUrl: string): Promise<MailResult> {
  const refused = d.status === 'failed';
  return send({
    to: INBOX,
    replyTo: d.email || undefined,
    subject: `Direct Debit ${refused ? 'refused by the bank' : 'cancelled'}: ${d.business}`,
    key: `mandate-${d.mandateId}-${d.status}`,
    text: `${STATUS[d.status].admin}

Business: ${d.business}
Name: ${d.contactName}
Email: ${d.email}${d.phone ? `\nPhone: ${d.phone}` : ''}
Reference: ${d.reference}

They have not been emailed about this by the website, so get in touch with them.${d.planRunning ? '\n\nTheir monthly plan is still running in Stripe. If they are leaving, stop it from their record.' : ''}

Their record: ${adminUrl}`,
  });
}

/** Tells Adam a customer's bank has taken a payment back. */
export const paymentDisputed = (p: { id: string; business: string; amount: number }): Promise<MailResult> =>
  send({
    to: INBOX,
    subject: `Direct Debit payment taken back: ${p.business}`,
    key: `dispute-${p.id}`,
    text: `${p.business} has asked their bank to refund ${money(p.amount)} under the Direct Debit Guarantee, and the bank has taken it back.

This can't be challenged through Stripe. Get in touch with them to find out why and agree what happens next. The details are in Stripe, under Disputes.`,
  });

export async function paymentFailedEmail(p: {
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
  const mail = await send({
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
  return mail.ok;
}

/** The admin sign-in link. Only ever goes to Adam's own inbox. */
export const signInEmail = (url: string, key: string): Promise<MailResult> =>
  send({
    to: INBOX,
    subject: 'Sign in to your private area',
    key,
    text: `Open this link and press the button to see your Direct Debits, payment links and discount codes:
${url}

It works for 15 minutes. If you didn't ask for it, ignore this email and don't pass the link on.

Sent ${ukDate(new Date())}.`,
  });
