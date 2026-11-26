import { getGoogleProfileLinks } from '@/lib/reviews/google';
import { towns } from '@/data/towns';
import type { PricingTier, SocialBundle } from '@/types';

const SITE = 'https://www.webminor.co.uk';

/* Two nodes, two ids. The Organization (#organization) is WebMinor as a
   brand of Able Print Limited and is on every page, so every Service, the
   WebSite and every Article points at it. The ProfessionalService
   (#business) is the premises in Saltash, with hours and map position; it
   appears on the home and contact pages and names the Organization as its
   parent. They used to share one @id, which merged two different types into
   one node and left the phone number on only one of them. */
export const ORG_ID = `${SITE}/#organization`;
const ORG_REF = { '@id': ORG_ID };
const BUSINESS_ID = `${SITE}/#business`;

/** Adam, as the author of every post and the person on the about page. */
export const PERSON_ID = `${SITE}/about#adam`;

/** One format everywhere, so no parser reads two numbers. */
const TELEPHONE = '+441752845258';

/** PL12 6TW's own centroid (postcodes.io), on Gilston Road beside the
 *  business park. The contact page prints the same pair. */
export const GEO = { latitude: 50.41761, longitude: -4.23139 };

/** The ten towns in the footer and on /web-design/[town]. */
const AREA_SERVED = towns.map((t) => ({ '@type': 'City', name: t.displayName }));

/** Able Print Limited's public register entry; WebMinor is its trading name. */
const COMPANIES_HOUSE_URL =
  'https://find-and-update.company-information.service.gov.uk/company/05143261';

interface OrganizationSchemaProps {
  url?: string;
}

export function OrganizationSchema({ url = 'https://www.webminor.co.uk' }: OrganizationSchemaProps) {
  const google = getGoogleProfileLinks();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORG_ID,
    legalName: 'Able Print Limited',
    vatID: 'GB432542811',
    identifier: {
      '@type': 'PropertyValue',
      propertyID: 'Companies House company number',
      value: '05143261',
    },
    name: 'WebMinor',
    url,
    logo: `${url}/images/w-mark-768.png`,
    description: 'Free website design, local SEO and Google Business Profile set-up for local businesses in Cornwall and Devon, from a one-person studio in Saltash.',
    founder: { '@id': PERSON_ID, '@type': 'Person', name: 'Adam Butcher', url: `${SITE}/about` },
    telephone: TELEPHONE,
    email: 'hello@webminor.co.uk',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Unit 3, Gwel Avon Business Park, Gilston Road',
      addressLocality: 'Saltash',
      addressRegion: 'Cornwall',
      postalCode: 'PL12 6TW',
      addressCountry: 'GB',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: TELEPHONE,
      contactType: 'sales',
      availableLanguage: 'English',
    },
    // Only profiles that exist; the Google listing joins by itself once
    // GOOGLE_PLACE_ID is set.
    sameAs: [
      'https://www.facebook.com/profile.php?id=61594867971057',
      'https://www.instagram.com/webminor/',
      COMPANIES_HOUSE_URL,
      ...(google ? [google.maps] : []),
    ],
    areaServed: AREA_SERVED,
    knowsAbout: ['Web Design', 'Local SEO', 'Google Business Profile', 'Google Ads'],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface ServiceSchemaProps {
  name: string;
  description: string;
  url: string;
  /** Only prices that are printed on the same page. */
  offers?: object;
}

export function ServiceSchema({ name, description, url, offers }: ServiceSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description,
    url,
    provider: ORG_REF,
    areaServed: AREA_SERVED,
    ...(offers ? { offers } : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

/**
 * Every plan on /pricing as an Offer with its setup and monthly price, so a
 * search engine quoting WebMinor's prices reads them from the cards themselves.
 */
export function PricingSchema({ tiers, bundle }: { tiers: PricingTier[]; bundle: SocialBundle }) {
  const bundleOffer = {
    '@type': 'Offer',
    name: bundle.name,
    description: `The free website design with ${bundle.postsPerWeek} posts a week on ${bundle.platforms}. Month to month, 30 days' notice.`,
    url: `${SITE}/pricing`,
    priceCurrency: 'GBP',
    price: 0,
    priceSpecification: [
      {
        '@type': 'PriceSpecification',
        name: 'Design and build',
        price: 0,
        priceCurrency: 'GBP',
        valueAddedTaxIncluded: false,
      },
      {
        '@type': 'UnitPriceSpecification',
        name: 'Hosting and social posts',
        price: bundle.hostingFee + bundle.socialFee,
        priceCurrency: 'GBP',
        unitText: 'month',
        valueAddedTaxIncluded: false,
      },
    ],
  };

  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: 'Website design and hosting',
        serviceType: 'Web design',
        url: `${SITE}/pricing`,
        provider: ORG_REF,
        areaServed: AREA_SERVED,
        offers: tiers.map((tier) => ({
          '@type': 'Offer',
          name: tier.name,
          description: tier.note ?? tier.tagline,
          url: `${SITE}/pricing`,
          priceCurrency: 'GBP',
          price: tier.setupFee,
          priceSpecification: [
            {
              '@type': 'PriceSpecification',
              name: tier.freeBuild ? 'Design and build' : 'Setup fee',
              price: tier.setupFee,
              priceCurrency: 'GBP',
              valueAddedTaxIncluded: false,
            },
            {
              '@type': 'UnitPriceSpecification',
              name: tier.freeBuild ? 'Hosting' : 'Monthly plan',
              price: tier.monthlyFee,
              priceCurrency: 'GBP',
              unitText: 'month',
              valueAddedTaxIncluded: false,
            },
          ],
        })).concat(bundleOffer),
      }}
    />
  );
}

export function PersonSchema() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Adam Butcher',
    jobTitle: 'Founder, Designer & Developer',
    description:
      '25+ years in graphic design and web development. Founder of WebMinor, designing and building every website personally rather than through an agency team.',
    url: 'https://www.webminor.co.uk/about',
    image: 'https://www.webminor.co.uk/about/adam-butcher.jpg',
    worksFor: ORG_REF,
    knowsAbout: ['Web Design', 'Graphic Design', 'Local SEO'],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface FAQPageSchemaProps {
  faqs: { question: string; answer: string }[];
}

export function FAQPageSchema({ faqs }: FAQPageSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

interface SpeakableSchemaProps {
  url: string;
  cssSelectors: string[];
}

export function SpeakableSchema({ url, cssSelectors }: SpeakableSchemaProps) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    url,
    speakable: {
      '@type': 'SpeakableSpecification',
      cssSelector: cssSelectors,
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

function JsonLdScript({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify does not escape `<`; swap it for its unicode form so the
      // payload can never break out of the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  );
}

/** The one real premises. Only for pages about the business itself (home, contact). */
export function LocalBusinessSchema() {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'ProfessionalService',
        '@id': BUSINESS_ID,
        parentOrganization: ORG_REF,
        name: 'WebMinor',
        description:
          'Free website design for local businesses in Cornwall and Devon, with hosting at £50 a month plus VAT. A one-person studio in Saltash.',
        url: SITE,
        image: `${SITE}/images/w-mark-768.png`,
        telephone: TELEPHONE,
        email: 'hello@webminor.co.uk',
        address: {
          '@type': 'PostalAddress',
          streetAddress: 'Unit 3, Gwel Avon Business Park, Gilston Road',
          addressLocality: 'Saltash',
          addressRegion: 'Cornwall',
          postalCode: 'PL12 6TW',
          addressCountry: 'GB',
        },
        geo: { '@type': 'GeoCoordinates', ...GEO },
        hasMap: `https://www.google.com/maps?q=${GEO.latitude},${GEO.longitude}`,
        priceRange: 'Design free; hosting £50 a month + VAT',
        areaServed: AREA_SERVED,
        // Saturday is by appointment and Sunday closed, so neither is listed.
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            opens: '08:00',
            closes: '16:30',
          },
        ],
        founder: { '@id': PERSON_ID },
      }}
    />
  );
}

interface AreaServiceSchemaProps {
  name: string;
  description: string;
  /** Path from the site root, e.g. "/web-design/plymouth". */
  path: string;
  city: string;
  /** Omit when the city is its own county (Bristol). */
  county?: string;
}

/**
 * A service offered in a town where WebMinor has no premises. Google reserves
 * LocalBusiness for a real physical location, so town pages use Service + areaServed.
 */
export function AreaServiceSchema({ name, description, path, city, county }: AreaServiceSchemaProps) {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name,
        description,
        serviceType: 'Web design',
        url: `${SITE}${path}`,
        provider: ORG_REF,
        areaServed: {
          '@type': 'City',
          name: city,
          ...(county && county !== city
            ? { containedInPlace: { '@type': 'AdministrativeArea', name: county } }
            : {}),
        },
      }}
    />
  );
}

/** Names the site in search results; mounted once in the root layout. */
export function WebSiteSchema() {
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${SITE}/#website`,
        name: 'WebMinor',
        url: SITE,
        inLanguage: 'en-GB',
        publisher: ORG_REF,
      }}
    />
  );
}

/** Trail starts after Home, which is added automatically. */
export function BreadcrumbSchema({ trail }: { trail: { name: string; path: string }[] }) {
  const items = [{ name: 'Home', path: '/' }, ...trail];
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: items.map((item, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: item.name,
          item: `${SITE}${item.path === '/' ? '' : item.path}`,
        })),
      }}
    />
  );
}

interface ArticleSchemaProps {
  headline: string;
  description: string;
  /** Path from the site root, e.g. "/blog/website-cost-cornwall-devon". */
  path: string;
  /** Absolute or root-relative; made absolute here. */
  image: string;
  datePublished: string;
  dateModified?: string;
  /** What the article is about, when it is about something with its own URL. */
  about?: object;
}

/** A dated piece of writing by Adam: blog posts and the case study. */
export function ArticleSchema({ headline, description, path, image, datePublished, dateModified, about }: ArticleSchemaProps) {
  const url = `${SITE}${path}`;
  return (
    <JsonLdScript
      data={{
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline,
        description,
        url,
        mainEntityOfPage: { '@type': 'WebPage', '@id': url },
        image: image.startsWith('http') ? image : `${SITE}${image}`,
        datePublished,
        dateModified: dateModified ?? datePublished,
        inLanguage: 'en-GB',
        author: {
          '@type': 'Person',
          '@id': PERSON_ID,
          name: 'Adam Butcher',
          url: `${SITE}/about`,
        },
        publisher: ORG_REF,
        ...(about ? { about } : {}),
      }}
    />
  );
}
