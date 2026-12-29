'use client';

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import Link from 'next/link';
import { type FieldErrors, type SignUpInput, LIMITS, agreementErrors, detailErrors, readInput } from '@/lib/directDebit/fields';
import type { Fact } from '@/lib/directDebit/plans';
import { type Point, encodeSignature } from '@/lib/directDebit/signature';
import styles from '../start.module.css';
import SignaturePad from './SignaturePad';

const STEPS = ['Your details', 'What you’ll pay', 'Check and agree', 'Bank details'];

const EMPTY: SignUpInput = {
  business: '', firstName: '', lastName: '', email: '', phone: '', sole: '',
  agreedDebit: false, agreedAuthority: false, agreedTerms: false,
  signMethod: 'typed', signName: '', signature: '',
};

interface Props {
  plan: string;
  facts: Fact[];
  authority: string;
  instruction: { title: string; text: string };
  /** Drawn on the server, which knows whether the logo has been approved. */
  guarantee: ReactNode;
}

type TextField = 'business' | 'firstName' | 'lastName' | 'email' | 'phone' | 'signName';

export default function SignUpForm({ plan, facts, authority, instruction, guarantee }: Props) {
  const [step, setStep] = useState(0);
  const [v, setV] = useState(EMPTY);
  const [strokes, setStrokes] = useState<Point[][]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'error' | 'practice' | 'busy'>('idle');
  const form = useRef<HTMLFormElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const attempt = useRef('');
  const sending = useRef(false);

  // Pressing Back from the bank details page can restore this page exactly as
  // it was left, with the button still busy.
  useEffect(() => {
    const ready = () => {
      sending.current = false;
      setStatus('idle');
    };
    window.addEventListener('pageshow', ready);
    return () => window.removeEventListener('pageshow', ready);
  }, []);

  useEffect(() => {
    if (moved.current) {
      heading.current?.focus({ preventScroll: true });
      form.current?.scrollIntoView({ block: 'start' });
    }
    moved.current = true;
  }, [step]);

  const clean = () => readInput({ ...v, signature: v.signMethod === 'drawn' ? encodeSignature(strokes) : '' });
  const set = <K extends keyof SignUpInput>(key: K, value: SignUpInput[K]) => {
    setV((old) => ({ ...old, [key]: value }));
    // An error goes as soon as it's put right, and only appears once they've left the box.
    setErrors((old) => ({ ...old, [key]: undefined }));
  };
  const check = (key: keyof SignUpInput) => {
    if (v[key]) setErrors((old) => ({ ...old, [key]: detailErrors(clean())[key] }));
  };

  const showErrors = (found: FieldErrors) => {
    setErrors(found);
    const first = Object.keys(found)[0];
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus());
  };

  async function submit(e: FormEvent) {
    e.preventDefault();
    const input = clean();
    if (step === 0) {
      const found = detailErrors(input);
      if (Object.keys(found).length) return showErrors(found);
      if (input.sole === 'no') return;
    }
    if (step < 2) return setStep(step + 1);

    const found = agreementErrors(input);
    if (Object.keys(found).length) return showErrors(found);
    if (sending.current) return;
    sending.current = true;
    setStatus('sending');
    // Kept for a second try, so a dropped connection can't make two sign-ups.
    attempt.current ||= crypto.randomUUID();
    try {
      const res = await fetch('/api/direct-debit/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, plan, attempt: attempt.current }),
      });
      const answer = await res.json().catch(() => ({}));
      if (res.ok) return window.location.assign(answer.url);
      sending.current = false;
      if (res.status === 400 && answer.errors) {
        setStatus('idle');
        const fields = answer.errors as FieldErrors;
        if (Object.keys(detailErrors(input)).length || fields.email || fields.sole) setStep(0);
        return showErrors(fields);
      }
      setStatus(res.status === 503 ? 'practice' : res.status === 429 ? 'busy' : 'error');
    } catch {
      sending.current = false;
      setStatus('error');
    }
  }

  const problem = (key: keyof SignUpInput) => errors[key] && <span id={`${key}-error`} className={styles.error}>{errors[key]}</span>;
  const aria = (key: keyof SignUpInput) => ({
    'data-field': key,
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `${key}-error` : undefined,
  });

  const text = (key: TextField, label: ReactNode, more: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <div className={styles.field}>
      <label htmlFor={key}>{label}</label>
      <input id={key} name={key} value={v[key]} maxLength={LIMITS[key]} onChange={(e) => set(key, e.target.value)} onBlur={() => check(key)} {...aria(key)} {...more} />
      {problem(key)}
    </div>
  );

  const tick = (key: 'agreedDebit' | 'agreedAuthority' | 'agreedTerms', label: ReactNode) => (
    <div className={styles.field}>
      <label className={styles.tick}>
        <input type="checkbox" checked={v[key]} onChange={(e) => set(key, e.target.checked)} {...aria(key)} />
        <span>{label}</span>
      </label>
      {problem(key)}
    </div>
  );

  const factList = (list: Fact[]) => (
    <dl className={styles.facts}>
      {list.map((f) => (
        <div key={f.label}>
          <dt>{f.label}</dt>
          <dd>{f.value}</dd>
        </div>
      ))}
    </dl>
  );

  const phone = <a href="tel:01752845258">01752 845258</a>;
  const c = clean();

  return (
    <form ref={form} onSubmit={submit} className={styles.form} noValidate>
      <ol className={styles.steps} aria-label="Progress">
        {STEPS.map((name, i) => (
          <li key={name} aria-current={i === step ? 'step' : undefined} data-done={i < step || undefined}>
            <span className={styles.srOnly}>{i < step ? 'Done: ' : ''}</span>
            {name}
          </li>
        ))}
      </ol>
      <h2 ref={heading} tabIndex={-1} className={styles.formTitle}>{STEPS[step]}</h2>

      {step === 0 && (
        <>
          {text('business', 'Business name', { autoComplete: 'organization' })}
          <div className={styles.pair}>
            {text('firstName', 'First name', { autoComplete: 'given-name' })}
            {text('lastName', 'Surname', { autoComplete: 'family-name' })}
          </div>
          {text('email', 'Email', { type: 'email', autoComplete: 'email', inputMode: 'email' })}
          {text('phone', <>Phone <span className={styles.optional}>(optional)</span></>, { type: 'tel', autoComplete: 'tel', inputMode: 'tel' })}
          <fieldset className={styles.field}>
            <legend>Can you approve payments from the business bank account on your own?</legend>
            <div className={styles.choices}>
              {(['yes', 'no'] as const).map((x) => (
                <label key={x}>
                  <input type="radio" name="sole" checked={v.sole === x} onChange={() => set('sole', x)} {...(x === 'yes' ? aria('sole') : {})} />
                  {x === 'yes' ? 'Yes, just me' : 'No, it needs two of us'}
                </label>
              ))}
            </div>
            {problem('sole')}
          </fieldset>
          {v.sole === 'no' ? (
            <div role="status" className={styles.notice}>
              <strong>This account can&rsquo;t be set up online</strong>
              <p>A Direct Debit from it needs everyone&rsquo;s approval, and the online form only takes one. Ring me on {phone} and we&rsquo;ll sort out another way to pay.</p>
            </div>
          ) : (
            <button type="submit" className={styles.go}>Continue</button>
          )}
          <p className={styles.quiet}>
            Your billing address and bank details come last, on Stripe&rsquo;s secure page. The{' '}
            <Link href="/privacy" target="_blank">privacy policy</Link> says how your details are used.
          </p>
        </>
      )}

      {step === 1 && (
        <>
          {factList(facts)}
          <div className={styles.notice}>
            <strong>The plan and the Direct Debit are two separate things</strong>
            <p>
              The <Link href="/terms/monthly-plans" target="_blank">plan terms</Link> are your agreement with me. The Direct Debit is only how you pay. Your bank will
              cancel a Direct Debit whenever you ask, but that doesn&rsquo;t end the plan, so tell me too.
            </p>
          </div>
          <button type="submit" className={styles.go}>Continue</button>
          <button type="button" className={styles.back} onClick={() => setStep(0)}>Back to your details</button>
        </>
      )}

      {step === 2 && (
        <>
          <div className={styles.review}>
            <h3>Your details</h3>
            <button type="button" onClick={() => setStep(0)}>Change<span className={styles.srOnly}> your details</span></button>
            {factList([
              { label: 'Business', value: c.business },
              { label: 'Name', value: `${c.firstName} ${c.lastName}` },
              { label: 'Email', value: c.email },
              ...(c.phone ? [{ label: 'Phone', value: c.phone }] : []),
            ])}
          </div>
          <div className={styles.review}>
            <h3>Your payments</h3>
            <Link href="/pricing">Change plan</Link>
            {factList(facts)}
          </div>
          <div className={styles.review}>
            <h3>{instruction.title}</h3>
            <p className={styles.quiet}>{instruction.text}</p>
          </div>
          {guarantee}

          <h3 className={styles.subhead}>Tick each one to agree</h3>
          {tick('agreedDebit', 'I want to pay WebMinor by Direct Debit, collected by Stripe.')}
          {tick('agreedAuthority', authority)}
          {tick('agreedTerms', <>This is for my business, and I agree to the <Link href="/terms/monthly-plans" target="_blank">monthly plan terms</Link>.</>)}

          <fieldset className={styles.field}>
            <legend>Sign the plan terms</legend>
            <div className={styles.choices}>
              <label>
                <input type="radio" name="signMethod" checked={v.signMethod === 'typed'} onChange={() => set('signMethod', 'typed')} />
                Type my name
              </label>
              <label>
                <input type="radio" name="signMethod" checked={v.signMethod === 'drawn'} onChange={() => set('signMethod', 'drawn')} />
                Draw my signature
              </label>
            </div>
          </fieldset>
          {v.signMethod === 'typed' ? (
            text('signName', 'Your full name', { autoComplete: 'name' })
          ) : (
            <div className={styles.field} data-field="signature" tabIndex={-1} role="group" aria-label="Draw your signature" aria-describedby={errors.signature ? 'signature-error' : undefined}>
              <SignaturePad
                strokes={strokes}
                onChange={(next) => {
                  setStrokes(next);
                  setErrors((old) => ({ ...old, signature: undefined }));
                }}
                invalid={Boolean(errors.signature)}
              />
              {problem('signature')}
            </div>
          )}

          <button type="submit" className={`${styles.go} ${styles.authorise}`} aria-disabled={status === 'sending'} aria-busy={status === 'sending'}>
            {status === 'sending' ? 'OPENING STRIPE’S SECURE PAGE' : 'AUTHORISE DIRECT DEBIT'}
          </button>
          <div role="alert" className={styles.error}>
            {status === 'error' && <p>That didn&rsquo;t go through, and nothing has been set up. Try again, or ring me on {phone}.</p>}
            {status === 'busy' && <p>There have been too many tries from your connection. Wait an hour, or ring me on {phone}. Nothing has been set up.</p>}
            {status === 'practice' && <p>Payments aren&rsquo;t connected right now, so nothing has been set up. Ring me on {phone} and I&rsquo;ll sort it out.</p>}
          </div>
          <p className={styles.quiet}>
            This opens Stripe&rsquo;s secure page, where you enter your bank details and finish. Nothing is set up until you do, and this website never sees them.
          </p>
          <button type="button" className={styles.back} onClick={() => setStep(1)}>Back to what you&rsquo;ll pay</button>
        </>
      )}
    </form>
  );
}
