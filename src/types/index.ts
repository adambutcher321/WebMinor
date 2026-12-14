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
  trade: string;
  town: string;
  problem: string;
  solution: string;
  stats: { label: string; value: string }[];
  image: string;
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
  content: string;
  author: string;
  publishedAt: string;
  updatedAt?: string;
  tags: string[];
  image?: string;
  readingTime: number;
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
