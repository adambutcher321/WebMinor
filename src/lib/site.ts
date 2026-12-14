/**
 * Single source of truth for site-wide constants.
 *
 * SITE_URL is used for canonical URLs, the sitemap and JSON-LD structured
 * data. Getting it wrong means Google indexes the wrong hostname, so it is
 * defined once here rather than hard-coded across pages. Override per
 * environment with NEXT_PUBLIC_SITE_URL.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.webminor.co.uk"
).replace(/\/$/, "");

export const SITE_NAME = "WebMinor";

export const CONTACT = {
  phone: "01752 845258",
  phoneHref: "tel:01752845258",
  email: "hello@webminor.com",
  whatsapp: "https://wa.me/447894331253",
  address: {
    line1: "Unit 3, Gwel Avon Business Park",
    line2: "Gilston Road",
    town: "Saltash",
    county: "Cornwall",
    postcode: "PL12 6TW",
  },
} as const;

/** Last review date shown on the legal pages. */
export const LEGAL_LAST_UPDATED = "14 December 2026";
