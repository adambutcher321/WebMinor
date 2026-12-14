/* The day each page's own words last changed, for the sitemap's lastmod and
   llms.txt. Taken from the git history of each page's source and data files.
   Update the date when you change what a page says; leave it alone for
   styling, refactors and footer changes that touch every page at once.
   Blog posts and trade pages carry their own dates in their data files. */
export const CONTENT_DATES: Record<string, string> = {
  "/": "2026-11-26",
  "/services": "2026-11-26",
  "/pricing": "2026-10-04",
  "/free-website-review": "2026-09-23",
  "/about": "2026-09-27",
  "/contact": "2026-11-26",
  "/case-studies": "2026-12-14",
  "/case-studies/printminor": "2026-12-14",
  "/case-studies/sw-food-waste": "2026-12-14",
  "/case-studies/eye-love-frames": "2026-12-14",
  "/case-studies/artisan-seamstress": "2026-12-14",
  "/blog": "2026-11-26",
  "/services/web-design": "2026-09-25",
  "/services/local-seo": "2026-11-26",
  "/services/google-business-profile": "2026-09-25",
  "/services/lead-generation": "2026-09-25",
  "/web-design-for": "2026-11-26",
  "/compare/free-website-design-vs-pay-monthly-vs-diy": "2026-11-26",
  "/privacy": "2026-09-27",
  "/terms": "2026-09-20",
  "/cookies": "2026-09-27",
  // All ten town pages share one template and change together.
  "/web-design/[town]": "2026-11-26",
};
