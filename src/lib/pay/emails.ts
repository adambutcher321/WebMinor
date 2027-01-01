import { ukDate, ukDateTime } from '@/lib/directDebit/dates';
import { INBOX, type MailResult, esc, send } from '@/lib/directDebit/emails';
import { COMPANY } from '@/lib/directDebit/official';
import { sha256 } from '@/lib/directDebit/security';
import { greetingName } from '@/lib/email/sendConfirmation';
import { type BoughtItem, type LinkItem, money, sumOf, summary, vatOn } from './basket';
import type { PayLink, Payment } from './store';

const FONT = "font-family:'Space Grotesk',Arial,Helvetica,sans-serif;";
const SMALL = `${COMPANY.trading} is a trading name of ${COMPANY.legal}, registered in England and Wales, company number ${COMPANY.number}, VAT number ${COMPANY.vat}. Registered office: ${COMPANY.office}.`;
const SIGN_OFF = ['Adam Butcher', 'WebMinor, Saltash', COMPANY.phone, COMPANY.email];

const p = (html: string) => `<p style="${FONT}margin:0 0 16px;color:#1a1f26;font-size:16px;line-height:1.6">${html}</p>`;
const h = (text: string) => `<h2 style="${FONT}margin:28px 0 10px;color:#0b0d10;font-size:18px;line-height:1.3">${esc(text)}</h2>`;

/** One line of a table: words on the left, a figure on the right. */
interface Line {
  label: string;
  value: string;
  note?: string;
  strong?: boolean;
}
const table = (lines: Line[]) =>
  `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-bottom:1px solid #dde2e8">${lines
    .map(({ label, value, note, strong }) => {
      const cell = `${FONT}padding:10px 0;border-top:1px solid #dde2e8;color:#1a1f26;font-size:${strong ? 18 : 15}px;line-height:1.45;vertical-align:top;${strong ? 'font-weight:bold;' : ''}`;
      const small = note ? `<br><span style="color:#5b6573;font-size:14px">${esc(note).replace(/\n/g, '<br>')}</span>` : '';
      return `<tr><td style="${cell}padding-right:16px;word-break:break-word">${esc(label)}${small}</td><td align="right" style="${cell}white-space:nowrap">${esc(value)}</td></tr>`;
    })
    .join('')}</table>`;

/** A white heading, so a printed copy uses little ink. */
const layout = (title: string, body: string) => `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#eef1f4">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eef1f4"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff">
<tr><td style="padding:28px 28px 20px;border-bottom:2px solid #0b0d10">
<p style="${FONT}margin:0 0 18px;color:#0b0d10;font-size:22px;font-weight:bold">Web<span style="color:#0a7f96">Minor</span></p>
<h1 style="${FONT}margin:0;color:#0b0d10;font-size:28px;line-height:1.2">${esc(title)}</h1>
</td></tr>
<tr><td style="padding:28px">${body}${p(SIGN_OFF.map(esc).join('<br>'))}</td></tr>
<tr><td style="${FONT}padding:18px 28px 26px;border-top:1px solid #dde2e8;color:#5b6573;font-size:13px;line-height:1.5">${esc(SMALL)}</td></tr>
</table></td></tr></table></body></html>`;

const vatNote = (vat: 0 | 20) => (vat ? 'Includes 20% VAT' : 'No VAT');

const boughtLine = (i: BoughtItem): Line => ({ label: i.name, value: money(i.price), note: vatNote(i.vat) });

/** The sums at the foot of a receipt, in the order an accountant reads them. */
export function receiptTotals(o: Pick<Payment, 'subtotal' | 'discount' | 'total' | 'vat' | 'code'>): Line[] {
  return [
    ...(o.discount ? [{ label: `Discount with code ${o.code}`, value: `-${money(o.discount)}` }] : []),
    { label: 'Total before VAT', value: money(o.total - o.vat) },
    { label: 'VAT', value: money(o.vat) },
    { label: 'Paid', value: money(o.total), strong: true },
  ];
}

export function receiptWords(pay: Payment, reference: string): { subject: string; text: string; html: string } {
  const first = greetingName(pay.payer.name);
  const hello = first ? `Hi ${first},` : 'Hello,';
  const intro = `Thank you. I’ve received your payment of ${money(pay.total)}. This is your receipt, so keep it for your records.`;
  const details: Line[] = [
    { label: 'Receipt', value: reference },
    { label: 'Paid on', value: ukDate(pay.at) },
    { label: 'Paid by', value: 'Card' },
    { label: 'WebMinor’s VAT number', value: COMPANY.vat },
  ];
  const payer = [pay.payer.business, pay.payer.name, pay.address].filter(Boolean);
  const lines = [...pay.items.map(boughtLine), ...receiptTotals(pay)];
  const ask = `If anything looks wrong, ring ${COMPANY.phone} or reply to this email.`;
  const plain = (l: Line[]) => l.map((x) => `${x.label}${x.note ? ` (${x.note.toLowerCase()})` : ''}: ${x.value}`).join('\n');
  return {
    subject: `Your receipt from ${COMPANY.trading}: ${money(pay.total)}`,
    text: `${hello}\n\n${intro}\n\nWHAT YOU PAID FOR\n${plain(lines)}\n\nRECEIPT DETAILS\n${plain(details)}\n\nPAID BY\n${payer.join('\n')}\n\n${ask}\n\n${SIGN_OFF.join('\n')}\n\n${SMALL}`,
    html: layout('Your receipt', `${p(esc(hello))}${p(esc(intro))}${h('What you paid for')}${table(lines)}${h('Receipt details')}${table(details)}${h('Paid by')}${p(payer.map(esc).join('<br>'))}${p(esc(ask))}`),
  };
}

export const receiptEmail = (pay: Payment, reference: string, key: string): Promise<MailResult> =>
  send({ to: pay.payer.email, replyTo: INBOX, key, ...receiptWords(pay, reference) });

const payerLines = ({ payer }: Payment) => `${payer.business ? `${payer.business}\n` : ''}${payer.name}\n${payer.email}`;

/** Tells Adam the money is in. */
export const paidInboxEmail = (pay: Payment, reference: string, customerEmailed: boolean, adminUrl: string | null): Promise<MailResult> =>
  send({
    to: INBOX,
    replyTo: pay.payer.email,
    subject: `Paid: ${money(pay.total)} from ${pay.payer.business || pay.payer.name}`,
    key: `paid-inbox-${pay.sessionId}`,
    text: `${money(pay.total)} has been paid by card.

${pay.items.map((i) => `${i.name}: ${money(i.paid)}`).join('\n')}
${pay.discount ? `\nThey used ${pay.code}, which took off ${money(pay.discount)}.\n` : ''}
VAT in that: ${money(pay.vat)}
Reference: ${reference}

${payerLines(pay)}
${customerEmailed ? 'Their receipt has been emailed to them.' : '\nTheir receipt did NOT go. Check the address and send it yourself.'}

${adminUrl ? `The payment: ${adminUrl}` : 'The link was deleted while they were paying, so this email and Stripe are the only record of it.'}`,
  });

/** The same link paid from two places at once. Rare, but it's the customer's money. */
export const doublePaymentEmail = (pay: Payment, reference: string): Promise<MailResult> =>
  send({
    to: INBOX,
    replyTo: pay.payer.email,
    subject: `Paid twice: refund ${money(pay.total)} to ${pay.payer.business || pay.payer.name}`,
    key: `paid-twice-${pay.sessionId}`,
    text: `The payment link ${reference} had already been paid, and another ${money(pay.total)} has just come in for it.

${payerLines(pay)}

Refund this second payment in Stripe. Search there for:
${pay.paymentIntent}

The customer hasn't been sent a receipt for it.`,
  });

/** Tells Adam a customer has asked their card company for the money back. */
export const cardDisputed = (d: { id: string; who: string; amount: number; reason: string; replyBy: number | null }): Promise<MailResult> =>
  send({
    to: INBOX,
    subject: `Card payment disputed: ${d.who}`,
    key: `card-dispute-${d.id}`,
    text: `${d.who} has asked their card company to take back ${money(d.amount)}. The reason given is "${d.reason.replace(/_/g, ' ')}".

You can challenge this in Stripe, under Disputes.${d.replyBy ? ` Do it by ${ukDateTime(new Date(d.replyBy * 1000))}, or the money goes back to them.` : ''} Ring them first: it may be a mistake they can withdraw.`,
  });

const linkLine = (i: LinkItem): Line => ({
  label: i.name,
  value: money(i.price),
  note: [i.details, i.optional ? `${vatNote(i.vat)}. Optional: you can take it out.` : vatNote(i.vat)].filter(Boolean).join('\n'),
});

export function linkWords(link: Pick<PayLink, 'items' | 'name' | 'reference'>, url: string): { subject: string; text: string; html: string } {
  const first = greetingName(link.name);
  const hello = first ? `Hi ${first},` : 'Hello,';
  const total = sumOf(link.items);
  const vat = vatOn(link.items.map((i) => ({ paid: i.price, vat: i.vat })));
  const intro = `Here’s your link to pay for ${summary(link.items)}. Check it over, then pay by card on Stripe’s secure page.`;
  const lines = [...link.items.map(linkLine), { label: 'Total', value: money(total), note: vat ? `Includes ${money(vat)} VAT` : 'No VAT', strong: true }];
  const ask = `If you weren’t expecting this, or anything looks wrong, ring ${COMPANY.phone} before you pay.`;
  return {
    subject: `Your payment link from ${COMPANY.trading}: ${money(total)}`,
    text: `${hello}\n\n${intro}\n\n${lines.map((l) => `${l.label}: ${l.value}`).join('\n')}\n\nPay here:\n${url}\n\n${ask}\n\nReference: ${link.reference}\n\n${SIGN_OFF.join('\n')}\n\n${SMALL}`,
    html: layout(
      'Your payment link',
      `${p(esc(hello))}${p(esc(intro))}${table(lines)}
<p style="margin:28px 0"><a href="${esc(url)}" style="${FONT}display:inline-block;padding:16px 28px;border-radius:10px;background:#0b0d10;color:#ffffff;font-size:16px;font-weight:bold;text-decoration:none">See your basket and pay</a></p>
${p(`If the button doesn’t work, copy this into your browser:<br><a href="${esc(url)}" style="color:#0b0d10;word-break:break-all">${esc(url)}</a>`)}${p(esc(ask))}${p(`Reference: ${esc(link.reference)}`)}`,
    ),
  };
}

/** The same email goes once a minute at most, however often the button is pressed. A corrected one always goes. */
export function linkEmail(link: PayLink, url: string): Promise<MailResult> {
  const words = linkWords(link, url);
  const same = sha256(link.email + words.text).slice(0, 16);
  return send({ to: link.email, replyTo: INBOX, key: `pay-link-${link.id}-${same}-${Math.floor(Date.now() / 60_000)}`, ...words });
}
