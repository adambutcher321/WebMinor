export type Region =
  | "Devon"
  | "Cornwall"
  | "Somerset"
  | "Dorset"
  | "Gloucestershire"
  | "Wiltshire"
  | "Avon";

export interface Trade {
  slug: string;
  displayName: string;
  pluralName: string;
  tagline: string;
  painPoints: string[];
  outcomes: string[];
  introTemplate: string;
  faq: FAQ[];
}

export interface Town {
  slug: string;
  displayName: string;
  county: string;
  nearbyTowns: string[];
  populationDescriptor: string;
  region: Region;
}

export interface Service {
  slug: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  features: string[];
  icon: string;
}

export interface PricingTier {
  slug: string;
  name: string;
  setupFee: number;
  monthlyFee: number;
  features: string[];
  highlighted: boolean;
  cta: string;
}

export interface CaseStudy {
  slug: string;
  clientName: string;
  sector: string;
  location: string;
  url: string;
  displayUrl: string;
  launched: string;
  summary: string;
  problem: string;
  solution: string;
  /** What was actually built. */
  scope: string[];
  /** Verifiable facts about the project or the client's offer. Never performance claims. */
  facts: { label: string; value: string }[];
  /**
   * Measured outcomes (traffic, enquiries, rankings). Leave undefined until real
   * figures are available — the results section is hidden when this is absent,
   * so nothing unverified is ever published.
   */
  results?: { label: string; value: string }[];
  image: string;
  imageAlt: string;
  /** Slugs used to prefill the lead form; "other" when no listed option fits. */
  formTrade: string;
  formTown: string;
}

export interface Testimonial {
  name: string;
  business: string;
  trade: string;
  town: string;
  quote: string;
  rating: number;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface BlogPost {
  slug: string;
  title: string;
  excerpt: string;
  /** ISO date, e.g. "2026-06-10". */
  date: string;
  /** Human-readable, e.g. "5 min read". */
  readingTime: string;
  /** Rendered HTML body. */
  content: string;
}

export interface WorkProject {
  slug: string;
  clientName: string;
  sector: string;
  location: string;
  url: string;
  displayUrl: string;
  year: string;
  headline: string;
  summary: string;
  brief: string;
  delivered: string[];
  highlights: { label: string; value: string }[];
  palette: { name: string; hex: string }[];
  typefaces: string[];
  image: string;
  imageAlt: string;
}
