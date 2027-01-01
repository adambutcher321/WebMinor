'use client';

import { useActionState, useEffect, useRef, useState } from 'react';
import styles from '../../admin.module.css';
import { act } from '../actions';

type Kind = 'email' | 'receipt' | 'check' | 'on' | 'off' | 'delete';

const BUTTON: Record<Kind, string> = {
  email: 'Email it to them',
  receipt: 'Email the receipt again',
  check: 'Check with Stripe now',
  on: 'Switch on',
  off: 'Switch off',
  delete: 'Delete',
};

/** Sending something and deleting something both ask first. The rest can be undone. */
export default function LinkActions({ link, kinds, email }: { link: string; kinds: Kind[]; email: string }) {
  const [state, run, busy] = useActionState(act, { ok: false, message: '' });
  const [asking, setAsking] = useState<Kind | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (asking) dialog.current?.showModal();
  }, [asking]);

  const ask: Partial<Record<Kind, { title: string; body: string }>> = {
    ...(email && { email: { title: 'Email this link?', body: `It goes to ${email}, with what it’s for, the price and a button to pay.` } }),
    receipt: { title: 'Email the receipt again?', body: `It goes to ${email}.` },
    delete: { title: 'Delete this link?', body: 'It stops working straight away and can’t be brought back. If you might need it again, switch it off instead.' },
  };

  return (
    <div className={styles.actions}>
      {kinds.map((k) => {
        const look = k === 'delete' ? styles.danger : styles.secondary;
        return ask[k] ? (
          <button key={k} type="button" className={look} disabled={busy} onClick={() => setAsking(k)}>{BUTTON[k]}</button>
        ) : (
          <form key={k} action={run}>
            <input type="hidden" name="link" value={link} />
            <button name="do" value={k} className={look} disabled={busy}>{BUTTON[k]}</button>
          </form>
        );
      })}
      <p role="status" className={state.ok ? styles.good : styles.bad}>{busy ? 'One moment' : state.message}</p>

      <dialog ref={dialog} className={styles.dialog} aria-labelledby="ask-title" onClose={() => setAsking(null)}>
        {asking && (
          <form action={run} onSubmit={() => dialog.current?.close()}>
            <h2 id="ask-title">{ask[asking]?.title}</h2>
            <p>{ask[asking]?.body}</p>
            <input type="hidden" name="link" value={link} />
            <input type="hidden" name="do" value={asking} />
            <div>
              <button className={asking === 'delete' ? styles.danger : styles.primary}>{BUTTON[asking]}</button>
              <button type="button" className={styles.secondary} onClick={() => dialog.current?.close()}>Go back</button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
