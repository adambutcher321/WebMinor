import { LOGO, logoAllowed } from '@/lib/directDebit/logo';
import { GUARANTEE } from '@/lib/directDebit/official';
import styles from './start.module.css';

/** The Direct Debit logo on its own white panel, with the clear space Bacs asks for. */
const DirectDebitLogo = () =>
  logoAllowed() && (
    <svg className={styles.ddLogo} viewBox={`0 0 ${LOGO.width} ${LOGO.height}`} role="img" aria-label="Direct Debit">
      <path d={LOGO.d} fill="#000" stroke="#000" strokeWidth={LOGO.strokeWidth} strokeMiterlimit={4} />
    </svg>
  );

export default function Guarantee() {
  return (
    <section className={styles.guarantee} aria-labelledby="guarantee-title">
      <DirectDebitLogo />
      <h3 id="guarantee-title">{GUARANTEE.title}</h3>
      <ul>
        {GUARANTEE.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p>
        <a href={GUARANTEE.source} target="_blank" rel="noopener noreferrer">Open the Guarantee on its own to print or save</a>
      </p>
    </section>
  );
}
