import { Resend } from 'resend';
import { HOME_PAGE_OFFER, REPLY_TIME, WEBSITE_REVIEW_OFFER } from '@/data/offers';

const FROM = process.env.ENQUIRY_FROM ?? 'WebMinor Website <website@webminor.co.uk>';
const INBOX = process.env.ENQUIRY_TO ?? 'hello@webminor.co.uk';

/**
 * A first name to greet, or nothing. Anyone can type anyone's address into the
 * form, so nothing they write is repeated in the email except a plain name:
 * otherwise the form could be used to send strangers a message or a link.
 */
export function greetingName(name: string): string {
  const first = name.trim().split(/\s+/)[0] ?? '';
  return /^\p{L}[\p{L}'’-]{0,19}$/u.test(first) ? first : '';
}

export function confirmationEmail(offer: string, name: string): { subject: string; text: string } {
  const first = greetingName(name);
  const next =
    offer === WEBSITE_REVIEW_OFFER.name
      ? `I'll look over your website and get back to you ${REPLY_TIME} with what I found and what I'd fix first.`
      : offer === HOME_PAGE_OFFER.name
        ? `I'll get back to you ${REPLY_TIME} to ask about your business and what you'd like on the home page.

After that:
1. You send me your words and photos. Don't worry if they're rough.
2. I design your home page and send it to you as a private link.
3. If it isn't for you, you've paid nothing. If it is, I build the rest.`
        : `I'll read it and get back to you ${REPLY_TIME}.`;

  return {
    subject: 'I’ve got your message',
    text: `${first ? `Hi ${first},` : 'Hello,'}

Thanks for getting in touch. Your message has reached me.

${next}

If you think of anything to add, just reply to this email. If it's quicker to talk, ring me on 01752 845258.

Adam Butcher
WebMinor, Saltash
01752 845258 · webminor.co.uk

You're getting this because this address was entered in the form at webminor.co.uk. If that wasn't you, please ignore it.`,
  };
}

/**
 * Tells the visitor their enquiry arrived. Best-effort: the enquiry is already
 * in the inbox by now, so a failure here is logged and never shown.
 */
export async function sendConfirmation(opts: { to: string; name: string; offer: string }): Promise<boolean> {
  const { subject, text } = confirmationEmail(opts.offer, opts.name);

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log(`=== Confirmation to ${opts.to}: ${subject} ===\n${text}\n`);
    return process.env.NODE_ENV !== 'production';
  }

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: FROM,
      to: [opts.to],
      replyTo: INBOX,
      subject,
      text,
    });
    if (error) {
      console.error('Confirmation email failed:', error.name, error.message);
      return false;
    }
    return true;
  } catch (err) {
    console.error('Confirmation email failed:', err);
    return false;
  }
}
