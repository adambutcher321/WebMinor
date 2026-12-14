import type { MetadataRoute } from "next";
import { towns } from "@/data/towns";
import { publishedCaseStudies } from "@/data/case-studies";
import { posts } from "@/data/blog";
import { tradePages } from "@/data/tradePages";
import { CONTENT_DATES } from "@/data/contentDates";

const BASE_URL = "https://www.webminor.co.uk";

/* Every URL carries a lastmod, and every lastmod is the day that page's words
   last changed (src/data/contentDates.ts), never the build time: a date that
   moves on every deploy tells Google nothing. */

const day = (d: string) => new Date(`${d}T12:00:00Z`);

type Freq = NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>;

const page = (path: string, changeFrequency: Freq, priority: number) => ({
  url: `${BASE_URL}${path}`,
  lastModified: day(CONTENT_DATES[path]),
  changeFrequency,
  priority,
});

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    page("/", "weekly", 1.0),
    page("/services", "monthly", 0.8),
    page("/pricing", "monthly", 0.8),
    page("/free-website-review", "monthly", 0.9),
    page("/about", "monthly", 0.5),
    page("/contact", "monthly", 0.5),
    page("/case-studies", "monthly", 0.6),
    page("/case-studies/printminor", "monthly", 0.6),
    page("/case-studies/sw-food-waste", "monthly", 0.6),
    page("/case-studies/eye-love-frames", "monthly", 0.6),
    page("/case-studies/artisan-seamstress", "monthly", 0.6),
    page("/blog", "weekly", 0.7),
    page("/services/web-design", "monthly", 0.7),
    page("/services/local-seo", "monthly", 0.7),
    page("/services/google-business-profile", "monthly", 0.7),
    page("/services/lead-generation", "monthly", 0.7),
    page("/web-design-for", "monthly", 0.7),
    page("/compare/free-website-design-vs-pay-monthly-vs-diy", "monthly", 0.7),
    page("/privacy", "yearly", 0.2),
    page("/terms", "yearly", 0.2),
    page("/cookies", "yearly", 0.2),
  ];

  // Individual case studies from the data file — only rows that have passed
  // the publish gate; the detail route 404s the rest.
  const caseStudyPages: MetadataRoute.Sitemap = publishedCaseStudies.map((cs) => ({
    url: `${BASE_URL}/case-studies/${cs.slug}`,
    lastModified: day(CONTENT_DATES["/case-studies"]),
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const townPages: MetadataRoute.Sitemap = towns.map((town) => ({
    url: `${BASE_URL}/web-design/${town.slug}`,
    lastModified: day(CONTENT_DATES["/web-design/[town]"]),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const tradeUrls: MetadataRoute.Sitemap = tradePages.map((trade) => ({
    url: `${BASE_URL}/web-design-for/${trade.slug}`,
    lastModified: day(trade.updated),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  const blogPages: MetadataRoute.Sitemap = posts.map((post) => ({
    url: `${BASE_URL}/blog/${post.slug}`,
    lastModified: day(post.updated ?? post.date),
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...blogPages, ...caseStudyPages, ...townPages, ...tradeUrls];
}
