'use server';

import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/directDebit/admin';
import { parseCode, takesOff } from '@/lib/pay/basket';
import { createCode, deleteCode, setCodeActive } from '@/lib/pay/store';
import { stripeProblem } from '../stripeProblem';

export interface CodeState {
  ok: boolean;
  message: string;
}
const NEEDS = 'Coupons and Products';

export async function create(form: Record<string, string>): Promise<CodeState> {
  const stripe = await requireAdmin();
  const parsed = parseCode(form);
  if (!parsed.ok) return { ok: false, message: parsed.error };
  const { code } = parsed.value;
  try {
    if (!(await createCode(stripe, parsed.value))) return { ok: false, message: `There’s already a code called ${code}.` };
  } catch (err) {
    return { ok: false, message: stripeProblem(err, NEEDS) };
  }
  revalidatePath('/admin/discount-codes');
  return { ok: true, message: `${code} is ready to use. It takes off ${takesOff(parsed.value)}.` };
}

export async function change(_: CodeState, form: FormData): Promise<CodeState> {
  const stripe = await requireAdmin();
  const code = String(form.get('code'));
  const what = form.get('do');
  try {
    const found =
      what === 'delete' ? await deleteCode(stripe, code) : what === 'on' || what === 'off' ? await setCodeActive(stripe, code, what === 'on') : false;
    revalidatePath('/admin/discount-codes');
    if (!found) return { ok: false, message: 'That code no longer exists.' };
    return { ok: true, message: what === 'delete' ? `${code} is deleted.` : what === 'on' ? `${code} works again.` : `${code} is switched off.` };
  } catch (err) {
    return { ok: false, message: stripeProblem(err, NEEDS) };
  }
}
