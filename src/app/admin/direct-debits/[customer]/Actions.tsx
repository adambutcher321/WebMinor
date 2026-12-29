'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import styles from '../../admin.module.css';
import { act } from '../actions';

type Kind = 'check' | 'resend' | 'start' | 'cancel';

interface Props {
  customer: string;
  kinds: Kind[];
  business: string;
  email: string;
  first: string;
  /** False once the bank has ended the Direct Debit and only the plan is left to stop. */
  alive: boolean;
}

export default function Actions({ customer, kinds, business, email, first, alive }: Props) {
  const [state, run, busy] = useActionState(act, { ok: false, message: '' });
  const [asking, setAsking] = useState<Kind | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (asking) dialog.current?.showModal();
  }, [asking]);

  const text: Record<Kind, { button: string; title: string; body: string }> = {
    check: { button: 'Check with Stripe now', title: '', body: '' },
    resend: { button: 'Email the confirmation again', title: 'Email the confirmation again?', body: `It goes to ${email} with a new PDF.` },
    start: {
      button: `Start payments, ${first} first`,
      title: `Start payments for ${business}?`,
      body: `Only do this once they’ve approved their home page. Stripe takes ${first} including VAT, after giving them notice.`,
    },
    cancel: !alive ? {
      button: 'Stop the plan',
      title: `Stop ${business}’s plan?`,
      body: 'Their Direct Debit has already ended, but Stripe is still billing for the plan. This stops it.',
    } : {
      button: 'Cancel the Direct Debit',
      title: `Cancel ${business}’s Direct Debit?`,
      body: 'This stops their plan and every payment that hasn’t already gone to the bank. It can’t be undone: they would have to sign up again. It doesn’t refund anything already taken.',
    },
  };

  return (
    <div className={styles.actions}>
      {kinds.map((k) =>
        k === 'check' ? (
          <form key={k} action={run}>
            <input type="hidden" name="customer" value={customer} />
            <button name="do" value="check" className={styles.secondary} disabled={busy}>{text[k].button}</button>
          </form>
        ) : (
          <button key={k} type="button" className={k === 'start' ? styles.primary : k === 'cancel' ? styles.danger : styles.secondary} disabled={busy} onClick={() => setAsking(k)}>
            {text[k].button}
          </button>
        ),
      )}
      <p role="status" className={state.ok ? styles.good : styles.bad}>{busy ? 'Asking Stripe' : state.message}</p>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="ask-title" onClose={() => setAsking(null)}>
        {asking && (
          <form action={run} onSubmit={() => dialog.current?.close()}>
            <h2 id="ask-title">{text[asking].title}</h2>
            <p>{text[asking].body}</p>
            <input type="hidden" name="customer" value={customer} />
            <input type="hidden" name="do" value={asking} />
            <div>
              <button type="submit" className={asking === 'cancel' ? styles.danger : styles.primary}>{text[asking].button}</button>
              <button type="button" className={styles.secondary} onClick={() => dialog.current?.close()}>Go back</button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
