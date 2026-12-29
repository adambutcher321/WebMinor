import { pricingTiers, socialBundle, socialBundleMonthly } from '@/data/pricing';
import { ukDate } from './dates';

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
  `£${pence % 100 === 0 ? (pence / 100).toLocaleString('en-GB') : (pence / 100).toLocaleString('en-GB', { minimumFractionDigits: 2 })}`;

/** The least a customer can end up paying on a plan with a minimum term, in pence with VAT. */
export const minimumTotal = (p: Pick<SignUpPlan, 'monthly' | 'setup' | 'minimumMonths'>) => withVat(p.setup + p.monthly * p.minimumMonths);

export interface Fact {
  label: string;
  value: string;
}

/** What a customer pays and when, in the same words on the form, the page after it, the PDF and the email. */
export function paymentFacts(p: Omit<SignUpPlan, 'slug'>, statementName: string, noticeDays: number, startedAt: Date | null = null): Fact[] {
  const vat = (pounds: number) => money(pounds * 20);
  const facts: Fact[] = [
    { label: 'What it’s for', value: `${p.name} plan from WebMinor` },
    {
      label: 'First payment',
      value:
        p.setup > 0
          ? `${money(withVat(p.setup + p.monthly))} including VAT (£${p.setup} set-up + £${p.monthly} first month + ${vat(p.setup + p.monthly)} VAT)`
          : `${money(withVat(p.monthly))} including VAT (£${p.monthly} + ${vat(p.monthly)} VAT)`,
    },
    startedAt
      ? { label: 'Payments started', value: ukDate(startedAt) }
      : { label: 'First payment date', value: 'Not set yet. It’s after you’ve approved your home page.' },
    { label: 'Then every month', value: `${money(withVat(p.monthly))} including VAT (£${p.monthly} + ${vat(p.monthly)} VAT)` },
    {
      label: 'Minimum term',
      value:
        p.minimumMonths > 0
          ? `${p.minimumMonths} months from your first payment, ${money(minimumTotal(p))} including VAT in total`
          : 'None. It runs month to month.',
    },
    { label: 'Stopping', value: '30 days’ notice by email' },
    { label: 'Notice before payments', value: `Stripe emails you ${noticeDays} working days before` },
    { label: 'On your bank statement', value: statementName },
  ];
  return facts;
}
