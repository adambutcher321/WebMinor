'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { ListRow } from '@/lib/directDebit/admin';
import { ukDate } from '@/lib/directDebit/dates';
import { money, withVat } from '@/lib/directDebit/plans';
import { STATUS } from '@/lib/directDebit/status';
import styles from '../admin.module.css';

const FILTERS = [
  ['all', 'All'],
  ['active', 'Active'],
  ['pending', 'Waiting for the bank'],
  ['problem', 'Needs you'],
  ['cancelled', 'Cancelled'],
  ['unfinished', 'Not finished'],
] as const;
type Filter = (typeof FILTERS)[number][0];

const inFilter = (r: ListRow, f: Filter) =>
  f === 'all' ||
  (f === 'problem' && (r.failed > 0 || r.stuck || r.status === 'failed')) ||
  (f === 'unfinished' && (r.status === 'draft' || r.status === 'expired')) ||
  r.status === f;

const day = (seconds: number) => ukDate(new Date(seconds * 1000));

export default function List({ rows }: { rows: ListRow[] }) {
  const [text, setText] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = rows.filter(
    (r) => inFilter(r, filter) && words.every((w) => `${r.business} ${r.contactName} ${r.email} ${r.reference} ${r.planName}`.toLowerCase().includes(w)),
  );

  if (!rows.length) return <p className={styles.lead}>Nobody has signed up yet. New sign-ups appear here on their own.</p>;
  return (
    <>
      <div className={styles.tools}>
        <label className={styles.search}>
          Search
          <input type="search" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" placeholder="Business, name, email or reference" />
        </label>
        <div role="group" aria-label="Show" className={styles.filters}>
          {FILTERS.map(([key, label]) => {
            const count = rows.filter((r) => inFilter(r, key)).length;
            return (
              <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
                {label} {count}
              </button>
            );
          })}
        </div>
      </div>
      <p role="status" className={styles.count}>{shown.length === 1 ? '1 customer' : `${shown.length} customers`}</p>
      <ul className={styles.list}>
        {shown.map((r) => (
          <li key={r.customerId}>
            <Link href={`/admin/direct-debits/${r.customerId}`} prefetch={false}>
              <span className={styles.who}>
                <strong>{r.business}</strong>
                <span>{r.contactName}, {r.reference}</span>
              </span>
              <span className={styles.badge} data-status={r.status}>{STATUS[r.status].label}</span>
              <span className={styles.what}>
                <strong>{money(withVat(r.monthly))} a month</strong>
                <span>{r.planName}</span>
              </span>
              <span className={styles.when}>
                {r.stuck && <strong className={styles.bad}>Plan still running</strong>}
                {r.failed > 0 && <strong className={styles.bad}>{r.failed === 1 ? '1 failed payment' : `${r.failed} failed payments`}</strong>}
                <span>{r.next ? `Next ${day(r.next)}` : 'No payment due'}</span>
                <span>{r.last ? `Last ${money(r.last.amount)}, ${day(r.last.at)}` : 'Nothing taken yet'}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
