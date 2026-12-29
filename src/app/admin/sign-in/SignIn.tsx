'use client';

import { useActionState, useSyncExternalStore } from 'react';
import styles from '../admin.module.css';
import { sendLink, signIn } from './actions';

const none = { ok: false, message: '' };
const watch = (f: () => void) => {
  window.addEventListener('hashchange', f);
  return () => window.removeEventListener('hashchange', f);
};

export default function SignIn() {
  const token = useSyncExternalStore(watch, () => location.hash.slice(1), () => '');
  const [sent, send, sending] = useActionState(sendLink, none);
  const [tried, enter, entering] = useActionState(signIn, none);

  // A button and not an instant sign-in, so an email scanner opening the link does nothing.
  return (
    <>
      {token && (
        <form action={enter} className={styles.stack}>
          <input type="hidden" name="token" value={token} />
          <button className={styles.primary} disabled={entering}>Sign in</button>
          <p role="alert" className={styles.bad}>{tried.message}</p>
        </form>
      )}
      <form action={send} className={styles.stack}>
        <button className={token ? styles.secondary : styles.primary} disabled={sending}>
          {token ? 'Email me a new link' : 'Email me a sign-in link'}
        </button>
        <p role="status" className={sent.ok ? styles.good : styles.bad}>{sent.message}</p>
      </form>
    </>
  );
}
