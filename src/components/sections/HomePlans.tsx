import { useId } from 'react';
import Link from 'next/link';
import { pricingTiers } from '@/data/pricing';
import { ENQUIRY_PATH, HOME_PAGE_OFFER } from '@/data/offers';
import { DIRECT_DEBIT_SHOWN, signUpPath } from '@/lib/directDebit/plans';
import styles from '@/app/home.module.css';

/* Every plan and price on the homepage, read from the pricing page's data. */

export default function HomePlans() {
  // Rendered twice on the homepage (hidden copy + visible tail), so no fixed id.
  const headingId = useId();
  return (
    <section className={styles.plans} aria-labelledby={headingId}>
      <div className={styles.plansHead}>
        <p className={styles.stripLabel}>Plans and prices</p>
        <h2 id={headingId} className={styles.howHeading}>
          Start at £{pricingTiers[0].monthlyFee} a month. Move up when you need more.
        </h2>
        <div className={styles.planActions}>
          <Link href={ENQUIRY_PATH} className={styles.planCta}>
            {HOME_PAGE_OFFER.cta}
          </Link>
          <Link href="/pricing" className={styles.workAll}>
            What&rsquo;s in each plan
          </Link>
        </div>
      </div>
      <ul className={styles.planGrid} role="list">
        {pricingTiers.map((tier, i) => (
          <li key={tier.slug}>
            <h3>{tier.name}</h3>
            <p className={styles.planPrice}>
              £{tier.monthlyFee} <span>a month + VAT</span>
            </p>
            <p className={styles.planSetup}>
              {tier.setupFee > 0 ? `£${tier.setupFee} + VAT to set up` : 'No design or set-up fee'}
            </p>
            {/* One more line on each step up. The full lists are on /pricing. */}
            <ul className={styles.planLines}>
              {tier.features.slice(0, i + 2).map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
            {DIRECT_DEBIT_SHOWN && (
              <Link href={signUpPath(tier.slug)} className={styles.planDebit}>
                Set up Direct Debit
              </Link>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
