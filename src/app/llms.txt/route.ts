import { posts } from '@/data/blog';
import { towns } from '@/data/towns';
import { tradePages } from '@/data/tradePages';
import { pricingTiers, socialBundle, socialBundleMonthly } from '@/data/pricing';
import { COMPARE_PATH } from '@/data/tradeLinks';

/* llms.txt (llmstxt.org): a plain summary of the business and its key pages
   for AI tools. Built from the same data as the pages, so the prices, towns,
   trade pages and posts can't go stale the way the hand-written file removed
   on 2026-09-25 did. Google Search ignores it; some assistants read it. */

export const dynamic = 'force-static';

const SITE = 'https://www.webminor.co.uk';

export function GET() {
  const free = pricingTiers.find((t) => t.slug === 'free')!;
  const paid = pricingTiers.filter((t) => !t.freeBuild);

  const body = `# WebMinor

> WebMinor is a one-person web design studio at Unit 3, Gwel Avon Business Park, Gilston Road, Saltash, Cornwall PL12 6TW, run by Adam Butcher. It designs websites free for local businesses in Cornwall and Devon and charges for hosting: £${free.monthlyFee} a month + VAT. WebMinor is a trading name of Able Print Limited (company 05143261, VAT GB432542811), which also trades as PrintMinor, an online print shop.

## Key facts

- Free website design: three pages (home, about, contact), designed for the business. The home page is sent as a private link before the rest is built. Usually live within seven working days of receiving the words and photos.
- Hosting on the free plan: £${free.monthlyFee} a month + VAT, covering the server and SSL certificate. Cancel with 30 days' notice. The site stays WebMinor's while hosted; the domain is paid separately; changes after launch from £25 + VAT.
- ${socialBundle.name}: the free design plus ${socialBundle.postsPerWeek} posts a week on ${socialBundle.platforms}, £${socialBundleMonthly} a month + VAT.
${paid.map((t) => `- ${t.name}: £${t.setupFee} setup, then £${t.monthlyFee} a month + VAT. ${t.note ?? t.tagline}`).join('\n')}
- Online shops and bespoke builds are quoted per job.
- Areas covered: ${towns.map((t) => t.displayName).join(', ')}.
- Phone 01752 845258 (Monday to Friday, 08:00 to 16:30). Email hello@webminor.co.uk. WhatsApp 07894 331253.

## Main pages

- [Pricing](${SITE}/pricing): every plan and its terms
- [Website design](${SITE}/services/web-design): the free three-page design
- [Local SEO](${SITE}/services/local-seo)
- [Google Business Profile set-up](${SITE}/services/google-business-profile)
- [Google Ads](${SITE}/services/lead-generation)
- [Free website design vs pay monthly vs DIY builders](${SITE}${COMPARE_PATH}): an honest comparison
- [Free website health check](${SITE}/free-website-review)
- [Work](${SITE}/case-studies): concept builds and case studies
- [PrintMinor case study](${SITE}/case-studies/printminor): the online print shop WebMinor built for its sister business, live since 15 October 2026
- [About Adam Butcher](${SITE}/about)
- [Contact](${SITE}/contact)

## Websites by kind of business

${tradePages.map((t) => `- [Websites for ${t.name.toLowerCase()}](${SITE}/web-design-for/${t.slug}): ${t.cardLine}`).join('\n')}

## Web design by town

${towns.map((t) => `- [Web design in ${t.displayName}](${SITE}/web-design/${t.slug})`).join('\n')}

## Blog

${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}) (${p.date}): ${p.excerpt}`).join('\n')}
`;

  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
