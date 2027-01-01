'use client';

import { useRef, useState, useTransition } from 'react';
import { MAX_PERCENT } from '@/lib/pay/basket';
import { useReady } from '@/lib/useReady';
import styles from '../admin.module.css';
import { type CodeState, create } from './actions';

export default function CodeForm() {
  const form = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<'percent' | 'amount'>('percent');
  const [state, setState] = useState<CodeState>({ ok: false, message: '' });
  const [busy, start] = useTransition();
  const ready = useReady();

  // Sent by hand, so a mistake doesn't wipe what was typed.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = Object.fromEntries([...new FormData(e.currentTarget)].map(([k, v]) => [k, String(v)]));
    start(async () => {
      const result = await create(fields);
      setState(result);
      if (result.ok) {
        form.current?.reset();
        setKind('percent');
      }
    });
  }

  return (
    <form ref={form} onSubmit={submit} className={styles.panel}>
      <div className={styles.three}>
        <label className={styles.input}>
          Code
          <input name="code" placeholder="WELCOME10" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={30} className={styles.upper} />
        </label>
        <label className={styles.input}>
          Takes off
          <select name="kind" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>
            <option value="percent">A percentage</option>
            <option value="amount">An amount in pounds</option>
          </select>
        </label>
        <label className={styles.input}>
          {kind === 'percent' ? 'Percentage' : 'Pounds off, including VAT'}
          <input name="value" inputMode="decimal" placeholder={kind === 'percent' ? '10' : '25'} autoComplete="off" />
        </label>
        <label className={styles.input}>
          <span>Smallest basket in pounds <i>(optional)</i></span>
          <input name="minimum" inputMode="decimal" autoComplete="off" />
        </label>
        <label className={styles.input}>
          <span>Last day it works <i>(optional)</i></span>
          <input name="ends" type="date" />
        </label>
        <label className={styles.input}>
          <span>Times it can be used <i>(optional)</i></span>
          <input name="maxUses" inputMode="numeric" autoComplete="off" />
        </label>
      </div>
      <label className={styles.tickbox}>
        <input type="checkbox" name="once" />
        Each customer can only use it once
      </label>
      <p className={styles.quiet}>Codes work on payment links, not on monthly plans. The most a percentage can take off is {MAX_PERCENT}%.</p>
      <div className={styles.actions}>
        <button className={styles.primary} disabled={!ready || busy}>{busy ? 'Saving' : 'Make the code'}</button>
        <p role="status" className={state.ok ? styles.good : styles.bad}>{state.message}</p>
      </div>
    </form>
  );
}
