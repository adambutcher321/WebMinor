import type { PricingTier, SocialBundle } from "@/types";

/** The Essential website with social posts on top. Shown as a band under the
 *  cards, not a fifth card, because it is Essential plus an add-on. */
export const socialBundle: SocialBundle = {
  name: "Website and social media",
  hostingFee: 50,
  socialFee: 39,
  postsPerWeek: "three",
  platforms: "Facebook and Instagram",
};

export const socialBundleMonthly = socialBundle.hostingFee + socialBundle.socialFee;

export const pricingTiers: PricingTier[] = [
  {
    slug: "free",
    name: "Essential",
    setupFee: 0,
    monthlyFee: 50,
    freeBuild: true,
    tagline: "Three pages that say what you do, where you do it and how to reach you.",
    features: [
      "Your home page designed first and sent as a private link",
      "Three pages: home, about and contact",
      "Built for phones first, and works on every screen",
      "Your number at the top of every page, ready to tap",
      "Hosting and security certificate included",
    ],
    note: "There's no design fee because you stay for the hosting. Cancel with 30 days' notice. The site stays mine, your domain is paid for separately, and changes after launch start at £25 + VAT.",
    highlighted: true,
    cta: "Design my home page",
  },
  {
    slug: "starter",
    name: "Starter",
    setupFee: 149,
    monthlyFee: 69,
    features: [
      "Three pages: home, services and contact",
      "A contact form that emails you every enquiry",
      "Basic on-page SEO, so Google knows what you do and where",
      "Google Analytics, so you can see who's visiting",
      "Hosting and security certificate included",
      "48-hour support response time",
    ],
    tagline: "A services page, a contact form, basic SEO and support.",
    highlighted: false,
    cta: "Get started",
  },
  {
    slug: "growth",
    name: "Growth",
    setupFee: 299,
    monthlyFee: 99,
    features: [
      "5-page custom-designed website tailored to your trade",
      "Full local SEO setup and ongoing optimisation",
      "Google Business Profile creation and optimisation",
      "Monthly performance reporting with actionable insights",
      "Project gallery or portfolio section",
      "Review generation strategy and setup",
      "A WhatsApp button beside your tap-to-call number",
      "24-hour support response time",
    ],
    tagline: "Built to be found by people nearby.",
    note: "3-month minimum, because SEO takes a few months to start working. Rolling monthly after that, with 30 days' notice to cancel.",
    highlighted: false,
    badge: "Most popular",
    cta: "Start growing",
  },
  {
    slug: "dominate",
    name: "Dominate",
    setupFee: 499,
    monthlyFee: 199,
    features: [
      "Fully custom website build — unlimited pages",
      "Advanced local SEO with multi-town targeting",
      "Google Ads (PPC) setup and management included",
      "Professional copywriting for all pages and service descriptions",
      "Monthly content updates and blog posts",
      "Conversion rate optimisation and A/B testing",
      "Priority support — same-day response guaranteed",
      "Adam looks after your account himself",
      "Competitor monitoring and quarterly strategy reviews",
    ],
    tagline: "The site, the ads and the writing, all handled.",
    note: "3-month minimum, because SEO and ads take a few months to start working. Rolling monthly after that, with 30 days' notice to cancel.",
    highlighted: false,
    cta: "Dominate locally",
  },
];

/** One plan, in the words the trade and comparison pages use. */
export function planSummary(slug: "free" | "starter" | "growth" | "dominate" | "bundle"): { name: string; price: string } {
  if (slug === "bundle") {
    return {
      name: socialBundle.name,
      price: `No design fee, £${socialBundleMonthly} a month + VAT with ${socialBundle.postsPerWeek} posts a week`,
    };
  }
  const tier = pricingTiers.find((t) => t.slug === slug)!;
  if (tier.freeBuild) return { name: tier.name, price: `No design fee, £${tier.monthlyFee} a month + VAT` };
  const minimum = tier.note?.includes("3-month minimum") ? ", three-month minimum" : ", rolling monthly";
  return { name: tier.name, price: `£${tier.setupFee} to set up, then £${tier.monthlyFee} a month + VAT${minimum}` };
}
