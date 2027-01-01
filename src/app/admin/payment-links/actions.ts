'use server';

import { revalidatePath } from 'next/cache';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/directDebit/admin';
import { siteOrigin } from '@/lib/directDebit/security';
import { type LinkDetails, parseLink } from '@/lib/pay/basket';
import { linkEmail } from '@/lib/pay/emails';
import { type Change, createLink, deleteLink, getLink, isLinkId, noteEmailed, recordPayment, resendReceipt, saveLink, setLinkActive } from '@/lib/pay/store';
import { stripeProblem } from '../stripeProblem';

const LIST = '/admin/payment-links';
const PAID = 'This link has been paid, so it can’t be changed. Make a new one for anything extra.';
const GONE = 'That link no longer exists.';

export interface SaveState {
  ok: boolean;
  message: string;
  /** The new link, ready to send. */
  made: { id: string; url: string } | null;
}

const no = (message: string): SaveState => ({ ok: false, message, made: null });

async function origin(): Promise<string> {
  const h = await headers();
  return siteOrigin(`${h.get('x-forwarded-proto') ?? 'http'}://${h.get('host')}`);
}

/** Makes a link, or changes an unpaid one when it's given an ID. */
export async function save(id: string | null, body: unknown): Promise<SaveState> {
  const stripe = await requireAdmin();
  const parsed = parseLink(typeof body === 'object' ? (body as { items?: unknown }) : null);
  if (!parsed.ok) return no(parsed.error);
  const details: LinkDetails = parsed.value;
  const site = await origin();
  try {
    if (id === null) {
      const made = await createLink(stripe, details);
      if ('error' in made) return no(made.error);
      revalidatePath(LIST);
      return { ok: true, message: '', made: { id: made.id, url: `${site}/pay/${made.id}` } };
    }
    const change = await saveLink(stripe, id, details, site);
    revalidatePath(`${LIST}/${id}`);
    if (typeof change === 'object') return no(change.error);
    return change === 'done' ? { ok: true, message: 'Saved. The link they already have shows the changes.', made: null } : no(change === 'paid' ? PAID : GONE);
  } catch (err) {
    return no(stripeProblem(err, 'Products and Checkout Sessions'));
  }
}

export interface ActState {
  ok: boolean;
  message: string;
}

/** Every button on a link's own page. */
export async function act(_: ActState, form: FormData): Promise<ActState> {
  const stripe = await requireAdmin();
  const id = form.get('link');
  if (!isLinkId(id)) return { ok: false, message: GONE };
  const site = await origin();
  const said = (change: Change, done: string): ActState => ({ ok: change === 'done', message: change === 'done' ? done : change === 'paid' ? PAID : GONE });
  let result: ActState = { ok: false, message: 'Nothing was changed.' };
  let deleted = false;
  try {
    switch (form.get('do')) {
      case 'email': {
        const link = await getLink(stripe, id);
        if (!link) result = { ok: false, message: GONE };
        else if (link.payment) result = { ok: false, message: PAID };
        else if (!link.active) result = { ok: false, message: 'Switch the link on first.' };
        else if (!link.email) result = { ok: false, message: 'Add their email address below and save it first.' };
        else {
          const mail = await linkEmail(link, `${site}/pay/${id}`);
          if (mail.ok) await noteEmailed(stripe, id);
          result = mail.ok ? { ok: true, message: `Sent to ${link.email}.` } : { ok: false, message: 'It didn’t go. Check their email address and try again.' };
        }
        break;
      }
      case 'receipt': {
        const link = await getLink(stripe, id);
        const sent = link ? await resendReceipt(stripe, link) : false;
        result = sent ? { ok: true, message: 'Receipt sent again.' } : { ok: false, message: 'It didn’t go. Try again in a minute. If it still won’t, ring them for the right address and send them the figures below yourself.' };
        break;
      }
      case 'check': {
        const link = await getLink(stripe, id);
        if (link && !link.payment && link.openSession) await recordPayment(stripe, link.openSession, site);
        result = (await getLink(stripe, id))?.payment ? { ok: true, message: 'It’s been paid.' } : { ok: true, message: 'Checked with Stripe just now. It hasn’t been paid.' };
        break;
      }
      case 'on':
        result = said(await setLinkActive(stripe, id, true, site), 'Switched on. The link works again.');
        break;
      case 'off':
        result = said(await setLinkActive(stripe, id, false, site), 'Switched off. Nobody can pay it now.');
        break;
      case 'delete': {
        const change = await deleteLink(stripe, id, site);
        deleted = change !== 'paid';
        result = said(change, '');
        break;
      }
    }
  } catch (err) {
    return { ok: false, message: stripeProblem(err, 'Products and Checkout Sessions') };
  }
  revalidatePath(LIST);
  revalidatePath(`${LIST}/${id}`);
  // Outside the try: a redirect works by throwing.
  if (deleted) redirect(LIST);
  return result;
}
