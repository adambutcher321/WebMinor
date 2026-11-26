import type { PricingTier, SocialBundle } from "@/types";

/** The free website with social posts on top. Shown as a band under the cards,
 *  not a fifth card, because it is the free plan plus an add-on. */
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
    name: "Free Website Design",
    setupFee: 0,
    monthlyFee: 50,
    freeBuild: true,
    tagline: "You see your home page first, as a private link.",
    features: [
      "Home page",
      "Contact us page",
      "About us page",
      "Hosting and SSL certificate, £50 a month + VAT",
    ],
    note: "The design is free because you stay for the hosting. Cancel with 30 days' notice. The site stays ours, your domain is paid for separately, and changes after launch start at £25 + VAT. Extra pages, SEO and ads start on Starter.",
    highlighted: true,
    cta: "Claim your free site",
  },
  {
    slug: "starter",
    name: "Starter",
    setupFee: 149,
    monthlyFee: 69,
    features: [
      "3-page professional website (Home, Services, Contact)",
      "Mobile-responsive design that works on all devices",
      "Hosting and SSL certificate included",
      "Basic on-page SEO setup",
      "Contact form with email notifications",
      "Google Analytics installed",
      "48-hour support response time",
    ],
    tagline: "A fuller site with SEO, a contact form and support.",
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
      "Click-to-call and WhatsApp integration",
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
      price: `Design free, then £${socialBundleMonthly} a month + VAT with ${socialBundle.postsPerWeek} posts a week`,
    };
  }
  const tier = pricingTiers.find((t) => t.slug === slug)!;
  if (tier.freeBuild) return { name: tier.name, price: `Design free, then £${tier.monthlyFee} a month + VAT` };
  const minimum = tier.note?.includes("3-month minimum") ? ", three-month minimum" : ", rolling monthly";
  return { name: tier.name, price: `£${tier.setupFee} to set up, then £${tier.monthlyFee} a month + VAT${minimum}` };
}
