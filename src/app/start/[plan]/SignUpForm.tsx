'use client';

import { useEffect, useState, type FormEvent } from 'react';
import Link from 'next/link';
import styles from '../start.module.css';

export default function SignUpForm({ plan }: { plan: string }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'error'>('idle');

  // Pressing Back from the bank details page can restore this page exactly as
  // it was left, with the button still busy.
  useEffect(() => {
    const ready = () => setStatus('idle');
    window.addEventListener('pageshow', ready);
    return () => window.removeEventListener('pageshow', ready);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setStatus('sending');
    try {
      const res = await fetch('/api/direct-debit/sign-up', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan,
          business: form.get('business'),
          name: form.get('name'),
          email: form.get('email'),
          agreed: form.get('agreed') === 'on',
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      const { url } = await res.json();
      window.location.assign(url);
    } catch {
      setStatus('error');
    }
  }

  return (
    <form onSubmit={submit} className={styles.form}>
      <label>
        Business name
        <input name="business" required maxLength={120} autoComplete="organization" />
      </label>
      <label>
        Your name
        <input name="name" required maxLength={80} autoComplete="name" />
      </label>
      <label>
        Email
        <input name="email" type="email" required maxLength={200} autoComplete="email" />
      </label>
      <label className={styles.tick}>
        <input name="agreed" type="checkbox" required />
        <span>
          This is for my business, and I agree to the{' '}
          <Link href="/terms/monthly-plans" target="_blank">monthly plan terms</Link>.
        </span>
      </label>
      <button type="submit" className={styles.go} aria-busy={status === 'sending'}>
        {status === 'sending' ? 'Opening the secure page' : 'Continue to bank details'}
      </button>
      {status === 'error' ? (
        <p role="alert" className={styles.error}>
          That didn&rsquo;t go through, and nothing has been set up. Try again, or ring me on{' '}
          <a href="tel:01752845258">01752 845258</a>.
        </p>
      ) : (
        <p className={styles.quiet}>
          You enter your sort code and account number on Stripe&rsquo;s secure page. This website never sees them.
        </p>
      )}
    </form>
  );
}
