'use client';

import { useActionState, useRef, useState } from 'react';
import { ukDate } from '@/lib/directDebit/dates';
import { money, takesOff } from '@/lib/pay/basket';
import type { CodeWithUse } from '@/lib/pay/store';
import styles from '../admin.module.css';
import { change } from './actions';

/** `now` comes from the server, so both draw the same thing. */
export default function CodeList({ codes, now }: { codes: CodeWithUse[]; now: number }) {
  const [state, run, busy] = useActionState(change, { ok: false, message: '' });
  const [deleting, setDeleting] = useState('');
  const dialog = useRef<HTMLDialogElement>(null);

  return (
    <>
      <p role="status" className={state.ok ? styles.good : styles.bad}>{state.message}</p>
      <ul className={`${styles.list} ${styles.plainList}`}>
        {codes.map((c) => {
          const over = c.ends !== null && c.ends < now;
          const usedUp = c.maxUses > 0 && c.uses >= c.maxUses;
          const limits = [
            c.minimum ? `baskets of ${money(c.minimum)} or more` : '',
            c.ends ? `${over ? 'ended' : 'until'} ${ukDate(new Date(c.ends * 1000))}` : '',
            c.oncePerCustomer ? 'once for each customer' : '',
          ].filter(Boolean).join(', ');
          return (
            <li key={c.code}>
              <span className={styles.who}>
                <strong>{c.code}</strong>
                <span>{limits ? limits[0].toUpperCase() + limits.slice(1) : 'No limits'}</span>
              </span>
              <span className={styles.badge} data-status={c.active && !over && !usedUp ? 'active' : 'off'}>{over ? 'Ended' : usedUp ? 'Used up' : c.active ? 'Working' : 'Switched off'}</span>
              <span className={styles.what}>
                <strong>{takesOff(c)} off</strong>
                <span>Used {c.uses}{c.maxUses ? ` of ${c.maxUses}` : ''} {c.uses === 1 && !c.maxUses ? 'time' : 'times'}{c.saved ? `, ${money(c.saved)} off in all` : ''}</span>
              </span>
              <form action={run} className={styles.pairButtons}>
                <input type="hidden" name="code" value={c.code} />
                <button name="do" value={c.active ? 'off' : 'on'} disabled={busy} className={styles.plain}>{c.active ? 'Switch off' : 'Switch on'}<span className={styles.srOnly}> {c.code}</span></button>
                <button type="button" disabled={busy} className={styles.plain} onClick={() => { setDeleting(c.code); dialog.current?.showModal(); }}>Delete<span className={styles.srOnly}> {c.code}</span></button>
              </form>
            </li>
          );
        })}
      </ul>
      <dialog ref={dialog} className={styles.dialog} aria-labelledby="delete-title">
        <form action={run} onSubmit={() => dialog.current?.close()}>
          <h2 id="delete-title">Delete {deleting}?</h2>
          <p>Nobody new can use it. Anyone already on Stripe&rsquo;s card page can finish. Payments that used it keep their receipts.</p>
          <input type="hidden" name="code" value={deleting} />
          <input type="hidden" name="do" value="delete" />
          <div>
            <button className={styles.danger}>Delete</button>
            <button type="button" className={styles.secondary} onClick={() => dialog.current?.close()}>Go back</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
