'use server';

import { revalidatePath } from 'next/cache';
import { isCustomerId, requireAdmin } from '@/lib/directDebit/admin';
import { money } from '@/lib/directDebit/plans';
import { cancelDirectDebit, resendConfirmation, startPayments, syncMandate } from '@/lib/directDebit/signUp';

export interface ActionState {
  ok: boolean;
  message: string;
}

const good = (message: string): ActionState => ({ ok: true, message });
const bad = (message: string): ActionState => ({ ok: false, message });

/** Every button on a customer's page. Each one checks who is asking, then lets Stripe decide. */
export async function act(_: ActionState, form: FormData): Promise<ActionState> {
  const stripe = await requireAdmin();
  const id = form.get('customer');
  if (!isCustomerId(id)) return bad('That customer wasn’t found.');
  try {
    switch (form.get('do')) {
      case 'check': {
        const now = await syncMandate(stripe, id);
        revalidatePath(`/admin/direct-debits/${id}`);
        return now ? good('Checked with Stripe just now.') : bad('There is no Direct Debit to check yet.');
      }
      case 'resend': {
        const sent = await resendConfirmation(stripe, id);
        revalidatePath(`/admin/direct-debits/${id}`);
        return sent ? good('Sent.') : bad('It didn’t go. Check their email address and try again.');
      }
      case 'start': {
        const result = await startPayments(stripe, id);
        revalidatePath(`/admin/direct-debits/${id}`);
        return result === 'not-ready' ? bad('There’s no working Direct Debit to take payments from.') : good(result === 'already' ? 'Payments had already started.' : 'Payments have started.');
      }
      case 'cancel': {
        const { done, onItsWay } = await cancelDirectDebit(stripe, id);
        revalidatePath(`/admin/direct-debits/${id}`);
        if (!done) return bad('There’s nothing left to cancel.');
        return good(onItsWay ? `Cancelled. ${money(onItsWay)} was already with the bank and may still be taken. If it is, refund it in Stripe.` : 'Cancelled.');
      }
      default:
        return bad('Nothing was changed.');
    }
  } catch (err) {
    console.error('Direct Debit admin action failed:', (err as Error).message);
    return bad('Stripe didn’t accept that. Reload the page to see where things stand, then try again.');
  }
}
