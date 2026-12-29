import type { Metadata } from 'next';
import styles from '../admin.module.css';
import SignIn from './SignIn';

export const metadata: Metadata = { title: 'Sign in', robots: { index: false, follow: false }, referrer: 'no-referrer' };

export default function SignInPage() {
  return (
    <main className={`${styles.page} ${styles.narrow}`}>
      <h1 className={styles.title}>Direct Debits</h1>
      <p className={styles.lead}>There&rsquo;s no password. A link goes to the WebMinor inbox and works for 15 minutes.</p>
      <SignIn />
    </main>
  );
}
