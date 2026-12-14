import type { Metadata } from "next";
import ClientStudy from "../ClientStudy";

/* The Artisan Seamstress case study. Every fact here is visible on
   theartisanseamstress.co.uk itself; the screenshots were captured from the
   live site on 14 December 2026 with Playwright driving Chromium, at 1440px
   and 390px wide. The page count and the framework were checked the same day
   against the site's own links and response headers. No enquiry numbers, no
   sales figures and no customer quotes: none have been signed off. */

const PATH = "/case-studies/artisan-seamstress";
const PUBLISHED = "2026-12-14";
const SITE = "https://www.theartisanseamstress.co.uk/";

export const metadata: Metadata = {
  title: "The Artisan Seamstress Case Study: A Workroom Website in Wembury",
  description:
    "How WebMinor built theartisanseamstress.co.uk for a hand-finishing curtain and blind workroom near Plymouth: a page for each craft, and home visits as the way in.",
  openGraph: {
    type: "article",
    locale: "en_GB",
    siteName: "WebMinor",
    title: "The Artisan Seamstress: a workroom website built near Plymouth | WebMinor",
    description:
      "Hand-finished curtains, Roman blinds, cushions and lampshades, each with its own page, and a booking flow built around the home visit.",
    url: `https://www.webminor.co.uk${PATH}`,
    publishedTime: PUBLISHED,
  },
};

export default function ArtisanSeamstressCaseStudy() {
  return (
    <ClientStudy
      path={PATH}
      published={PUBLISHED}
      eyebrow="Case study · Client"
      title="The Artisan Seamstress, a workroom website in Wembury"
      intro="We designed and built theartisanseamstress.co.uk for Sarah and Emma, who make curtains, blinds, cushions and lampshades to measure in their workroom just outside Plymouth."
      spec={[
        { term: "Sector", value: "Curtains, blinds & soft furnishings" },
        { term: "Where", value: "Wembury, near Plymouth" },
        { term: "Pages", value: "Eight" },
        { term: "Site", value: "theartisanseamstress.co.uk" },
      ]}
      hero={{
        src: "/work/artisan-seamstress/home-desktop.webp",
        alt: "The Artisan Seamstress home page: the words Hand-finished curtains in large type beside a pleated pink curtain hanging over a dusty rose circle",
        caption: "theartisanseamstress.co.uk home page, captured 14 December 2026",
        w: 1600,
        h: 1000,
      }}
      job={[
        "Sarah and Emma sell skill rather than stock. A hand-interlined curtain and a hand-bound lampshade are worth more than the machine-run version, but only if you can see the difference, and a photograph of a finished room doesn't show it. The job was a site that puts the making in front of you.",
        "The other half of the job was practical. Nothing can be quoted properly until someone has measured the actual windows, so every route through the site has to end at a booked home visit rather than a price.",
      ]}
      builds={[
        {
          title: "A page for each thing they make",
          body: "Curtains, Roman blinds, cushions and covers, and lampshades each have their own page at their own address, with what's possible and what isn't set out plainly: every curtain heading except eyelet and tab top, box cushions and loose covers, traditional and laminated shades. Someone searching for Roman blinds lands on the Roman blinds page, not the home page.",
        },
        {
          title: "The workroom, shown rather than described",
          body: "The home page opens on a run of five pieces that changes as you move through it, and the sections below it are shot on the bench: shears, thread and a tape measure, a bare frame becoming a lampshade. It's the work that justifies the price, so it goes above the sales copy.",
        },
        {
          title: "The home visit is the main road through the site",
          body: "Book a visit sits in the header on every page and closes each craft page, because measuring happens at the customer's windows. There's no quote form pretending a price can be given without seeing the room.",
        },
        {
          title: "The fabric houses named, and your own fabric welcomed",
          body: "The site lists the houses they work from — Designers Guild, Sanderson, Prestigious Textiles, Osborne & Little, Jane Churchill, Warwick, ILIV, Ada & Ina and Pavilion — and says just as clearly that you can bring your own. People shop for fabric by brand, so the names are on the page.",
        },
        {
          title: "Theatre work kept in its own room",
          body: "Stage curtains, swags and tails, soft props and covers for theatre and prop companies, including TR2, ROC Props and Lily Molgaard Props, have their own page. It's a different buyer with a different budget, and it would only confuse someone pricing curtains for a front room.",
        },
        {
          title: "Reviews asked for properly",
          body: "A short section near the foot of the home page asks customers who were happy with their work to leave a Google review, and links straight to the form. Reviews near Plymouth are worth more to a workroom this size than anything we could write about them.",
        },
      ]}
      shots={[
        {
          src: "/work/artisan-seamstress/what-we-make-desktop.webp",
          alt: "The What we make section: four cards for curtains, Roman blinds, cushions and covers, and lampshades, each in its own colour",
          caption: "Four crafts, four pages, four colours",
          w: 1600,
          h: 1000,
        },
      ]}
      phones={[
        {
          src: "/work/artisan-seamstress/home-mobile.webp",
          alt: "The Artisan Seamstress home page on a phone",
          caption: "Home page on a phone",
          w: 780,
          h: 1688,
        },
        {
          src: "/work/artisan-seamstress/curtains-mobile.webp",
          alt: "The curtains page on a phone",
          caption: "The curtains page on a phone",
          w: 780,
          h: 1688,
        },
      ]}
      note="Screenshots are of the live site on 14 December 2026. We're not publishing enquiry numbers, sales figures or customer quotes here: those belong to Sarah and Emma, and we'd need their sign-off to use them."
      schema={{
        headline: "The Artisan Seamstress: a workroom website built near Plymouth",
        description:
          "How WebMinor designed and built theartisanseamstress.co.uk for a hand-finishing curtain, blind and lampshade workroom in Wembury, near Plymouth.",
        siteName: "The Artisan Seamstress",
        siteUrl: SITE,
      }}
      visit={{ label: "Visit theartisanseamstress.co.uk", url: SITE }}
      cta={{
        heading: "Sell a skill rather than a price list?",
        body: "If what you do is worth more than the cheap version, the site has to show the difference. For most local businesses the three-page website design is free, with hosting at £50 a month + VAT.",
      }}
    />
  );
}
