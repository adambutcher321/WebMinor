import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import LegalPageLayout, { type LegalSection } from '@/components/legal/LegalPageLayout';
import { DIRECT_DEBIT_ON } from '@/lib/directDebit/plans';

/* Approved by Adam on 28 December 2026. Any change to these words needs a new
   PLAN_TERMS_VERSION in src/lib/directDebit/plans.ts. */

export const metadata: Metadata = { title: 'Monthly Plan Terms', robots: { index: false, follow: false } };

const sections: LegalSection[] = [
  {
    title: 'Who this is between',
    body: (
      <p>
        You, the business named on the sign-up form, and Able Print Limited, trading as WebMinor (company number
        05143261). These plans are for businesses only, not for people buying for private use.
      </p>
    ),
  },
  {
    title: 'What you pay, and when',
    body: (
      <p>
        You pay the monthly fee, and any set-up fee, shown when you signed up. VAT at 20% is added. Nothing is taken
        until you have approved your home page. Your first payment is the set-up fee, if there is one, and your first
        month. After that the monthly fee is taken once a month.
      </p>
    ),
  },
  {
    title: 'If the home page isn’t for you',
    body: <p>Tell me before you approve it. I&rsquo;ll cancel the Direct Debit and you&rsquo;ll have paid nothing.</p>,
  },
  {
    title: 'How long it runs',
    body: (
      <p>
        Essential, Starter and the website and social media plan run month to month. Growth and Dominate have a
        three-month minimum, counted from your first payment, and run month to month after that. To stop, give 30
        days&rsquo; notice by email. On Growth and Dominate it can&rsquo;t end before the three months are up.
      </p>
    ),
  },
  {
    title: 'Your Direct Debit',
    body: (
      <p>
        Stripe collects the payments for WebMinor and emails you before each one. You are covered by the Direct Debit
        Guarantee. You can cancel the Direct Debit with your bank at any time, but that only stops the payments. It
        doesn&rsquo;t end this agreement, so anything due up to the end of your notice or minimum term is still owed.
      </p>
    ),
  },
  {
    title: 'What’s included',
    body: (
      <p>
        What each plan includes is listed on the <Link href="/pricing" className="underline">pricing page</Link> on the day you signed up. On Essential, your
        domain name is paid for separately, and changes after launch are £25 + VAT for a small one or £50 an hour + VAT
        for bigger work, quoted first. Google Ads spend is separate and agreed with you beforehand.
      </p>
    ),
  },
  {
    title: 'Who owns the website',
    body: (
      <p>
        On Essential, and on the website and social media plan, the site stays WebMinor&rsquo;s, because the hosting
        pays for the design. On the other plans, ownership is set out in the written agreement for your project.
      </p>
    ),
  },
];

export default function MonthlyPlanTermsPage() {
  if (!DIRECT_DEBIT_ON) notFound();
  return (
    <LegalPageLayout
      eyebrow="Legal"
      title="Monthly plan"
      titleAccent="terms"
      intro="What you agree to when you set up a Direct Debit."
      lastUpdated="28 December 2026"
      sections={sections}
    />
  );
}
