'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { type DiscountRule, type LinkItem, type Payer, chosenItems, money, priceBasket, readPayer, takesOff } from '@/lib/pay/basket';
import { useReady } from '@/lib/useReady';
import styles from '../pay.module.css';

interface Props {
  id: string;
  reference: string;
  items: LinkItem[];
  name: string;
  email: string;
}

const post = async (url: string, body: unknown): Promise<{ ok: boolean; json: Record<string, unknown> }> => {
  const res = await fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => null);
  const json = await res?.json().catch(() => null);
  return { ok: Boolean(res?.ok), json: json ?? { error: 'That didn’t go through. Check your connection and try again.' } };
};

const FIELDS: { key: keyof Payer; label: string; optional?: boolean; type?: string; autoComplete: string; hint?: string }[] = [
  { key: 'name', label: 'Your name', autoComplete: 'name' },
  { key: 'business', label: 'Business name', optional: true, autoComplete: 'organization', hint: 'This goes on your receipt.' },
  { key: 'email', label: 'Email', type: 'email', autoComplete: 'email', hint: 'Your receipt goes here.' },
];

export default function Basket({ id, reference, items, name, email }: Props) {
  const router = useRouter();
  const ready = useReady();
  const [removed, setRemoved] = useState<number[]>([]);
  const [payer, setPayer] = useState<Payer>({ name, business: '', email });
  const [errors, setErrors] = useState<Partial<Record<keyof Payer, string>>>({});
  const [typed, setTyped] = useState('');
  const [rule, setRule] = useState<DiscountRule | null>(null);
  const [codeError, setCodeError] = useState('');
  const [checking, setChecking] = useState(false);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState('');
  const details = useRef<HTMLFormElement>(null);

  // Coming back from Stripe with the browser's back button shows this page as it was left.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => e.persisted && setPaying(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);

  const kept = chosenItems(items, removed);
  const withCode = rule ? priceBasket(kept, rule) : null;
  const basket = withCode?.ok ? withCode : priceBasket(kept);
  const code = withCode?.ok && rule ? rule.code : '';
  const codeProblem = codeError || (withCode && !withCode.ok ? withCode.error : '');

  async function applyCode(e: React.FormEvent) {
    e.preventDefault();
    if (checking) return;
    setChecking(true);
    setCodeError('');
    const { ok, json } = await post(`/api/pay/${id}/discount`, { code: typed, email: payer.email });
    setRule(ok ? (json as unknown as DiscountRule) : null);
    if (!ok) setCodeError(String(json.error));
    setChecking(false);
  }

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    if (paying || !basket.ok) return;
    const check = readPayer({ ...payer }).errors;
    setErrors(check);
    setError('');
    const wrong = FIELDS.find((f) => check[f.key]);
    if (wrong) {
      details.current?.querySelector<HTMLInputElement>(`[name="${wrong.key}"]`)?.focus();
      return;
    }
    setPaying(true);
    const { ok, json } = await post(`/api/pay/${id}`, { ...payer, removed, code, expected: basket.total });
    if (ok && typeof json.url === 'string') {
      window.location.assign(json.url);
      return;
    }
    setPaying(false);
    if (json.errors) setErrors(json.errors as typeof errors);
    setError(String(json.error));
    if (json.reload) {
      setRemoved([]);
      router.refresh();
    }
  }

  return (
    <div className={styles.split}>
      <div>
        <h1 className={styles.title}>Your basket</h1>
        <ul className={styles.items}>
          {items.map((item, i) => {
            const out = item.optional && removed.includes(i);
            return (
              <li key={i} data-out={out}>
                <div>
                  <h2>{item.name}</h2>
                  {item.details && <p className={styles.details}>{item.details}</p>}
                  {item.optional && (
                    <button type="button" className={styles.plain} onClick={() => setRemoved(out ? removed.filter((n) => n !== i) : [...removed, i])}>
                      {out ? 'Add back' : 'Remove'}
                      <span className={styles.srOnly}> {item.name}</span>
                    </button>
                  )}
                </div>
                <p className={styles.itemPrice}>
                  {money(item.price)}
                  <span>{out ? 'Not in your basket' : item.vat ? 'Includes VAT' : 'No VAT'}</span>
                </p>
              </li>
            );
          })}
        </ul>

        <form id="details" method="post" ref={details} onSubmit={pay} noValidate className={styles.form}>
          <h2 className={styles.heading}>Your details</h2>
          {FIELDS.map(({ key, label, optional, type = 'text', autoComplete, hint }) => (
            <div key={key} className={styles.field}>
              <label htmlFor={key}>{label} {optional && <span>(optional)</span>}</label>
              <input
                id={key}
                name={key}
                type={type}
                autoComplete={autoComplete}
                value={payer[key]}
                onChange={(e) => { setPayer({ ...payer, [key]: e.target.value }); setErrors({ ...errors, [key]: undefined }); }}
                aria-invalid={Boolean(errors[key])}
                aria-describedby={`${key}-note`}
              />
              <p id={`${key}-note`} className={errors[key] ? styles.error : styles.quiet}>{errors[key] ?? hint}</p>
            </div>
          ))}
        </form>
      </div>

      <section aria-label="Total and payment" className={styles.summary}>
        <form method="post" onSubmit={applyCode} className={styles.code}>
          <label htmlFor="code">Discount code</label>
          {code && rule ? (
            <div className={styles.applied}>
              <p role="status"><strong>{code}</strong> takes off {takesOff(rule)}</p>
              <button type="button" className={styles.plain} onClick={() => { setRule(null); setTyped(''); }}>Remove<span className={styles.srOnly}> discount code</span></button>
            </div>
          ) : (
            <div className={styles.codeRow}>
              <input id="code" value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} aria-invalid={Boolean(codeProblem)} aria-describedby="code-note" />
              <button disabled={!ready || checking}>{checking ? 'Checking' : 'Apply'}</button>
            </div>
          )}
          <p id="code-note" role="alert" className={styles.error}>{codeProblem}</p>
        </form>

        {basket.ok ? (
          <dl className={styles.sums}>
            <div>
              <dt>{kept.length === 1 ? '1 item' : `${kept.length} items`}</dt>
              <dd>{money(basket.subtotal)}</dd>
            </div>
            {basket.discount > 0 && (
              <div data-saving="true">
                <dt>Discount</dt>
                <dd>-{money(basket.discount)}</dd>
              </div>
            )}
            <div data-total="true">
              <dt>Total to pay</dt>
              <dd aria-live="polite">{money(basket.total)}</dd>
            </div>
            <div>
              <dt>{basket.vat ? 'VAT included in that' : 'VAT'}</dt>
              <dd>{basket.vat ? money(basket.vat) : 'None'}</dd>
            </div>
          </dl>
        ) : (
          <p className={styles.error}>{basket.error}</p>
        )}

        <button form="details" className={styles.go} aria-busy={paying} disabled={!ready || !basket.ok}>
          {paying ? 'Opening Stripe' : basket.ok ? `Pay ${money(basket.total)} by card` : 'Pay by card'}
        </button>
        <p role="alert" className={styles.error}>{error}</p>
        <p className={styles.quiet}>
          You pay on Stripe&rsquo;s secure page, so I never see your card number. By paying you agree to the <Link href="/terms" target="_blank">terms of service</Link>. The <Link href="/privacy" target="_blank">privacy policy</Link> says how your details are used. Reference {reference}.
        </p>
      </section>
    </div>
  );
}
