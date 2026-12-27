import Image from 'next/image';
import Link from 'next/link';
import { clientStudies, spellCount } from '@/app/case-studies/work-entries';
import styles from '@/app/home.module.css';

/* The real sites, straight after the flight: what a visitor most wants to see
   and what the eleven concept builds can't prove. Copy comes from the work page's
   own entries, so the two can't disagree. */

export default function HomeClients() {
  return (
    <section className={styles.clients} aria-labelledby="home-clients-title">
      <p className={styles.stripLabel}>Real businesses, live now</p>
      <h2 id="home-clients-title" className={styles.howHeading}>
        {spellCount(clientStudies.length)} live sites you can visit today.
      </h2>
      <Link href="/case-studies" className={styles.workAll}>
        See all the work
      </Link>
      <ul className={styles.clientGrid}>
        {clientStudies.map((entry) => (
          <li key={entry.href}>
            <Link href={entry.href} className={styles.clientCard}>
              <span className={styles.clientFrame}>
                <span className={styles.clientShot}>
                  <Image src={entry.image} alt="" fill sizes="(max-width: 760px) 92vw, 44vw" />
                </span>
                {entry.phone && (
                  <span className={styles.clientPhone}>
                    <Image src={entry.phone.src} alt="" fill sizes="(max-width: 760px) 18vw, 9vw" />
                  </span>
                )}
              </span>
              <span className={styles.clientMeta}>
                <span className={styles.clientName}>{entry.name}</span>
                <span className={styles.clientDisc}>{entry.disciplines}</span>
                {entry.fact && <span className={styles.clientFact}>{entry.fact}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
