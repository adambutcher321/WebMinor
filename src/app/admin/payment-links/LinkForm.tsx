'use client';

import Link from 'next/link';
import { useState, useTransition } from 'react';
import { type ItemRow, MAX_ITEMS, type VatChoice, money, pence, withVatChoice } from '@/lib/pay/basket';
import { useReady } from '@/lib/useReady';
import styles from '../admin.module.css';
import CopyLink from '../CopyLink';
import { type SaveState, save } from './actions';

interface Row extends ItemRow {
  key: number;
}
const BLANK: ItemRow = { name: '', details: '', amount: '', vat: 'plus', optional: false };
const numbered = (rows: ItemRow[]): Row[] => rows.map((r, key) => ({ ...r, key }));

const VAT: [VatChoice, string][] = [
  ['plus', 'Plus 20% VAT'],
  ['includes', 'VAT already in it'],
  ['none', 'No VAT'],
];

/** What a row comes to, or null while the price isn't a price yet. */
const comesTo = (r: ItemRow) => {
  const amount = pence(r.amount);
  return amount === null ? null : withVatChoice(amount, r.vat);
};

interface Props {
  /** Changing a link that's already out there. */
  id?: string;
  initial?: { items: ItemRow[]; name: string; email: string };
}

export default function LinkForm({ id, initial }: Props) {
  const [rows, setRows] = useState(() => numbered(initial?.items ?? [BLANK]));
  const [who, setWho] = useState({ name: initial?.name ?? '', email: initial?.email ?? '' });
  const [state, setState] = useState<SaveState>({ ok: false, message: '', made: null });
  const [busy, start] = useTransition();
  const ready = useReady();

  const change = (key: number, more: Partial<ItemRow>) => setRows(rows.map((r) => (r.key === key ? { ...r, ...more } : r)));
  const totals = rows.map(comesTo);
  const total = totals.reduce<number>((sum, t) => sum + (t ?? 0), 0);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const result = await save(id ?? null, { ...who, items: rows });
      setState(result);
      if (result.made) {
        setRows(numbered([BLANK]));
        setWho({ name: '', email: '' });
      }
    });
  }

  return (
    <form onSubmit={submit} className={styles.panel}>
      <ol className={styles.rows}>
        {rows.map((r, i) => (
          <li key={r.key}>
            {rows.length > 1 && (
              <div className={styles.bar}>
                <h3>Item {i + 1}</h3>
                <button type="button" className={styles.plain} onClick={() => setRows(rows.filter((x) => x.key !== r.key))}>Remove<span className={styles.srOnly}> item {i + 1}</span></button>
              </div>
            )}
            <label className={styles.input}>
              What it&rsquo;s for
              <input value={r.name} onChange={(e) => change(r.key, { name: e.target.value })} maxLength={120} placeholder="Logo design" autoComplete="off" />
            </label>
            <label className={styles.input}>
              <span>Details <i>(optional, they&rsquo;ll see this)</i></span>
              <textarea value={r.details} onChange={(e) => change(r.key, { details: e.target.value })} maxLength={300} rows={2} />
            </label>
            <div className={styles.three}>
              <label className={styles.input}>
                Price in pounds
                <input value={r.amount} onChange={(e) => change(r.key, { amount: e.target.value })} inputMode="decimal" placeholder="250" autoComplete="off" />
              </label>
              <label className={styles.input}>
                VAT
                <select value={r.vat} onChange={(e) => change(r.key, { vat: e.target.value as VatChoice })}>
                  {VAT.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                </select>
              </label>
              <p className={styles.pays}>They pay <strong>{totals[i] === null ? '–' : money(totals[i])}</strong></p>
            </div>
            <label className={styles.tickbox}>
              <input type="checkbox" checked={r.optional} onChange={(e) => change(r.key, { optional: e.target.checked })} />
              Optional: they can take it out of the basket
            </label>
          </li>
        ))}
      </ol>
      {rows.length < MAX_ITEMS && (
        <button type="button" className={styles.secondary} onClick={() => setRows([...rows, { ...BLANK, key: Math.max(-1, ...rows.map((r) => r.key)) + 1 }])}>Add another item</button>
      )}

      <div className={styles.two}>
        <label className={styles.input}>
          <span>Customer&rsquo;s name <i>(optional)</i></span>
          <input value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} maxLength={100} autoComplete="off" />
        </label>
        <label className={styles.input}>
          <span>Customer&rsquo;s email <i>(optional)</i></span>
          <input type="email" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} maxLength={200} autoComplete="off" />
        </label>
      </div>
      <p className={styles.quiet}>These fill in their form for them. You need the email if you want the website to send the link for you.</p>

      <div className={styles.actions}>
        <button className={styles.primary} disabled={!ready || busy}>{busy ? 'Saving' : id ? 'Save changes' : total ? `Make a link for ${money(total)}` : 'Make the link'}</button>
        <p role="alert" className={state.ok ? styles.good : styles.bad}>{state.message}</p>
      </div>

      {state.made && (
        <div role="status" className={styles.ready}>
          <p><strong>Your link is ready</strong><span>{state.made.url}</span></p>
          <div>
            <CopyLink url={state.made.url} className={styles.primary} />
            <Link href={`/admin/payment-links/${state.made.id}`} prefetch={false} className={styles.plain}>Open it to email it</Link>
          </div>
        </div>
      )}
    </form>
  );
}
