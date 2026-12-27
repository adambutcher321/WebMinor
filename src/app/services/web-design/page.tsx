import type { Metadata } from "next";
import { services } from "@/data/services";
import ServicePage from "@/components/services/ServicePage";

const service = services.find((s) => s.slug === "web-design-for-trades")!;

export const metadata: Metadata = {
  // Written for the search result, not copied from the on-page subheading.
  title: "Website design for local businesses",
  description:
    "Websites for local businesses and trades, designed and built in Saltash. Three pages for £50 a month + VAT, no design fee, and you see the home page first.",
};

export default function WebDesignPage() {
  return (
    <ServicePage
      service={service}
      route="web-design"
      crumb="Web design"
      hero="/world/svc-web-design-hero.webp"
      offers={{
        "@type": "Offer",
        name: "Essential website",
        description:
          "A home page, a contact page and an about page, with no design fee. £50 a month plus VAT including hosting; the domain name is paid for separately and changes after launch start at £25 plus VAT.",
        url: "https://www.webminor.co.uk/pricing",
        priceSpecification: [
          { "@type": "PriceSpecification", name: "Design and build", price: 0, priceCurrency: "GBP" },
          {
            "@type": "UnitPriceSpecification",
            name: "Hosting",
            price: 50,
            priceCurrency: "GBP",
            unitText: "month",
            valueAddedTaxIncluded: false,
          },
        ],
      }}
    />
  );
}
