import { pricingTiers, socialBundle, socialBundleMonthly } from '@/data/pricing';

/** The links and buttons that lead to the sign-up. Shown only where the setting is "on". */
export const DIRECT_DEBIT_SHOWN = process.env.NEXT_PUBLIC_DIRECT_DEBIT === 'on';

/** The sign-up pages themselves. "private" opens them for a real test while nothing links to them. */
export const DIRECT_DEBIT_ON = DIRECT_DEBIT_SHOWN || process.env.NEXT_PUBLIC_DIRECT_DEBIT === 'private';

/** Bump whenever the words on /terms/monthly-plans change: it is stored with every sign-up. */
export const PLAN_TERMS_VERSION = '2026-12-28';

export interface SignUpPlan {
  /** The address: /start/<slug>. */
  slug: string;
  name: string;
  /** Whole pounds, before VAT. */
  monthly: number;
  setup: number;
  minimumMonths: number;
}

const tierPlans: SignUpPlan[] = pricingTiers.map((tier) => ({
  // "free" is the old name for Essential and reads wrongly beside a Direct Debit.
  slug: tier.slug === 'free' ? 'essential' : tier.slug,
  name: tier.name,
  monthly: tier.monthlyFee,
  setup: tier.setupFee,
  minimumMonths: tier.note?.includes('3-month minimum') ? 3 : 0,
}));

export const signUpPlans: SignUpPlan[] = [
  ...tierPlans,
  { slug: 'website-and-social', name: socialBundle.name, monthly: socialBundleMonthly, setup: 0, minimumMonths: 0 },
];

export const findPlan = (slug: string) => signUpPlans.find((p) => p.slug === slug);

export const signUpPath = (tierSlug: string) => `/start/${tierSlug === 'free' ? 'essential' : tierSlug}`;

/** Pence with 20% VAT added, from whole pounds before VAT. */
export const withVat = (pounds: number) => pounds * 120;

/** 6000 → "£60", 8280 → "£82.80". */
export const money = (pence: number) =>
  `£${pence % 100 === 0 ? (pence / 100).toLocaleString('en-GB') : (pence / 100).toFixed(2)}`;
