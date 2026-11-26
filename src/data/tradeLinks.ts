/* Slugs and names of the /web-design-for pages, for the footer and other
   client components that shouldn't pull the full page copy into the browser
   bundle. src/data/tradePages.test.ts keeps this in step with tradePages. */
export const tradeLinks = [
  { slug: "plumbers", name: "Plumbers" },
  { slug: "electricians", name: "Electricians" },
  { slug: "roofers", name: "Roofers" },
  { slug: "builders", name: "Builders" },
  { slug: "cafes", name: "Cafés" },
  { slug: "salons", name: "Hair and beauty salons" },
] as const;

export const COMPARE_PATH = "/compare/free-website-design-vs-pay-monthly-vs-diy";
