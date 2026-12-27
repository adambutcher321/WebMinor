import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import PricingCards from "./PricingCards";
import GoogleReviews from "@/components/sections/GoogleReviews";
import LeadCaptureForm from "@/components/forms/LeadCaptureForm";
import { FAQPageSchema, PricingSchema } from "@/components/seo/JsonLd";
import { HOME_PAGE_OFFER } from "@/data/offers";
import { pricingTiers, socialBundle, socialBundleMonthly } from "@/data/pricing";

export const metadata: Metadata = {
  title: "Website Prices: £50 a Month, No Design Fee",
  description: `A three-page website for £${socialBundle.hostingFee} a month + VAT with no design fee, or £${socialBundleMonthly} with ${socialBundle.postsPerWeek} social posts a week. Bigger plans from £69 to £199 a month + VAT.`,
};

const faqs = [
  {
    question: "What exactly do I get for £50 a month?",
    answer:
      "Three pages: a home page, a contact us page and an about us page. They're designed and built the way you want them: your colours, your images, and a video or a still picture at the top of the home page. There's no design fee. It's £50 a month plus VAT, which covers the server and the security certificate. You also pay for your domain name. Changes after the site is live are £25 + VAT for a small one, such as new wording or a photo swap, and £50 an hour + VAT for anything bigger, quoted before I start. SEO starts on Starter, extra pages on Growth and Google Ads on Dominate.",
  },
  {
    question: "Why is there no design fee?",
    answer:
      "Because you stay for the hosting. The £50 a month plus VAT is where I earn my keep, so it only works if the site is good enough that you want to keep it. Your home page is designed first and sent to you as a private link. If it isn't for you, you've paid nothing.",
  },
  {
    question: "Can you look after my social media as well?",
    answer: `Yes. Add ${socialBundle.postsPerWeek} posts a week on your ${socialBundle.platforms} to the Essential website and it's £${socialBundleMonthly} a month plus VAT altogether: the £${socialBundle.hostingFee} hosting and £${socialBundle.socialFee} for the posts. You send photos of your work and a few notes, and the posts are written, designed and scheduled for you. It runs month to month with 30 days' notice, on the same terms as Essential. Social media on its own, without a website, is quoted separately.`,
  },
  {
    question: "Are there any hidden costs or setup fees I should know about?",
    answer:
      "No hidden costs, ever. The setup fee and monthly fee are clearly listed for each plan. Hosting, SSL, and support are all included in your monthly fee. On Essential, your domain name is paid for separately, and changes after launch are £25 + VAT for a small one or £50 an hour + VAT for bigger work, always quoted first. The only optional extra is Google Ads spend if you're on the Dominate plan — and we'll agree a budget with you before spending a penny.",
  },
  {
    question: "Can I upgrade or downgrade my plan later?",
    answer:
      "Yes. You can move up a plan at any time, so if you start on Starter and want SEO or Google Ads later, we'll upgrade you. Moving down from Growth or Dominate is fine once their 3-month minimum is up.",
  },
  {
    question: "What happens if I cancel?",
    answer:
      "You can cancel any time with 30 days' notice. On Essential the site stays with me, because the hosting is what pays for the design. On paid plans, what you take with you is set out in the written agreement for your project.",
  },
  {
    question: "Do I own my website?",
    answer:
      "On Essential, no. There's no design fee, and in return the site stays mine while you pay to host it. On paid plans, ownership is set out in the written agreement for your project, before any work starts.",
  },
  {
    question: "How quickly will I get my website?",
    answer:
      "Essential sites are usually live within 7 working days of receiving your content, and most Starter and Growth sites within 5. Dominate builds with custom copywriting and multi-page sites typically take 10–14 days. We'll give you a clear timeline before we start.",
  },
  {
    question: "Is there a contract or minimum term?",
    answer:
      "No long-term contracts. Essential and Starter are rolling monthly. Growth and Dominate have a 3-month minimum, because SEO and ads take a few months to start working, and are rolling monthly after that. Whichever plan you are on, you can cancel with 30 days' notice once any minimum term is up.",
  },
];

export default function PricingPage() {
  return (
    <main className="pb-20">
      <FAQPageSchema faqs={faqs} />
      <PricingSchema tiers={pricingTiers} bundle={socialBundle} />
      {/* Hero */}
      <section className="relative overflow-hidden mb-16">
        <div className="relative h-[46vh] min-h-[340px] max-h-[560px] w-full">
          <Image
            src="/world/pricing-hero.webp"
            alt=""
            fill
            priority
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/60 to-[#0B0D10]/10" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0B0D10] via-transparent to-transparent h-24" />
        </div>
        <div className="relative -mt-24 px-6 text-center max-w-5xl mx-auto">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-4">
            — Pricing
          </p>
          <h1 className="font-[family-name:var(--font-sora)] text-4xl sm:text-5xl font-bold text-white mb-6">
            Simple, transparent{" "}
            <span className="text-[#40E0FF]">pricing</span>
          </h1>
          <p className="text-lg text-[#9AA3AF] max-w-2xl mx-auto leading-relaxed">
            Every price is on this page. Whichever one you choose, your
            home page is designed first and sent to you as a private link.
            Essential and Starter run month to month, and Growth and Dominate
            have a three-month minimum.
          </p>
        </div>
      </section>

      <div className="px-6">

      {/* Pricing Cards */}
      <PricingCards />

      {/* Website and social bundle */}
      <section className="max-w-7xl mx-auto -mt-16 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-2xl border border-[#40E0FF]/25 bg-[#40E0FF]/[0.04] px-7 py-6">
        <div>
          <h2 className="font-[family-name:var(--font-sora)] text-lg font-semibold text-white mb-1">
            Your website and your social media,{" "}
            <span className="text-[#40E0FF]">
              £{socialBundleMonthly} a month + VAT
            </span>
          </h2>
          <p className="text-[#9AA3AF] text-base leading-relaxed max-w-2xl">
            {`The Essential website, plus ${socialBundle.postsPerWeek} posts a week on your ${socialBundle.platforms}, written, designed and scheduled from the photos and notes you send. That's the £${socialBundle.hostingFee} hosting and £${socialBundle.socialFee} for the posts. Month to month with 30 days' notice, on the same terms as Essential.`}
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <a
            href="https://wa.me/447894331253"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-xl bg-[#40E0FF] px-5 py-3 font-[family-name:var(--font-sora)] text-base font-semibold text-[#0B0D10] transition-colors hover:bg-[#7AEAFF]"
          >
            WhatsApp me
          </a>
        </div>
      </section>

      {/* Custom work */}
      <section className="max-w-7xl mx-auto mb-24 flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-7 py-6">
        <div>
          <h2 className="font-[family-name:var(--font-sora)] text-lg font-semibold text-white mb-1">
            Bigger project?
          </h2>
          <p className="text-[#9AA3AF] text-base leading-relaxed max-w-2xl">
            Online shops, bespoke builds, automation and CRM set-ups, and
            brand work are quoted per job. The work page has live client
            sites and eleven concept builds to click through first.
          </p>
        </div>
        <div className="flex shrink-0 gap-3">
          <Link
            href="/case-studies"
            className="rounded-xl border border-white/[0.1] bg-white/[0.04] px-5 py-3 font-[family-name:var(--font-sora)] text-base font-semibold text-white transition-colors hover:bg-white/[0.08]"
          >
            See the work
          </Link>
          <Link
            href="/contact#enquiry"
            className="rounded-xl bg-[#40E0FF] px-5 py-3 font-[family-name:var(--font-sora)] text-base font-semibold text-[#0B0D10] transition-colors hover:bg-[#7AEAFF]"
          >
            Talk it through
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="max-w-4xl mx-auto mb-24">
        <div className="text-center mb-12">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
            — FAQ
          </p>
          <h2 className="font-[family-name:var(--font-sora)] text-3xl sm:text-4xl font-bold text-white">
            Common questions about{" "}
            <span className="text-[#40E0FF]">pricing</span>
          </h2>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div
              key={i}
              className="bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl p-6"
            >
              <h3 className="font-[family-name:var(--font-sora)] text-base font-semibold text-white mb-3">
                {faq.question}
              </h3>
              <p className="text-[#9AA3AF] text-[16px] leading-relaxed">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Full-bleed: cancels the px-6 wrapper so the cards run off the screen edge. */}
      <div className="-mx-6 mb-24">
        <GoogleReviews />
      </div>

      {/* Lead Capture */}
      <section className="max-w-4xl mx-auto bg-[#0B0D10]/80 border border-[#40E0FF]/20 rounded-2xl p-10 sm:p-14 shadow-[0_0_60px_rgba(64,224,255,0.06)]">
        <div className="text-center mb-8">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
            — Get Started
          </p>
          <h2 className="font-[family-name:var(--font-sora)] text-3xl sm:text-4xl font-bold text-white mb-4">
            Ready to see{" "}
            <span className="text-[#40E0FF]">yours?</span>
          </h2>
          <p className="text-[#9AA3AF] max-w-xl mx-auto">
            Tell me about your business and I&apos;ll design your home page
            first and send it as a private link. If it isn&apos;t for you,
            you&apos;ve paid nothing. Not sure which plan? Say so and
            I&apos;ll suggest one.
          </p>
        </div>
        <LeadCaptureForm offer={HOME_PAGE_OFFER} />
      </section>
      </div>
    </main>
  );
}
