import type { Metadata } from "next";
import { services } from "@/data/services";
import ServicePage from "@/components/services/ServicePage";

const service = services.find((s) => s.slug === "local-seo")!;

export const metadata: Metadata = {
  // Written for the search result, not copied from the on-page subheading.
  title: "Local SEO in Cornwall and Devon",
  description:
    "How local SEO works for businesses in Cornwall and Devon: the map results, your Business Profile, reviews and AI answers. Part of Growth, £99/mo + VAT.",
};

export default function LocalSeoPage() {
  return (
    <ServicePage
      service={service}
      route="local-seo"
      crumb="Local SEO"
      hero="/world/svc-local-seo-hero.webp"
    />
  );
}
