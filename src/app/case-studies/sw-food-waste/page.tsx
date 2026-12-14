import type { Metadata } from "next";
import ClientStudy from "../ClientStudy";

/* SW Food Waste Collection case study. Every fact here is visible on
   swfoodwastecollection.co.uk itself; the screenshots were captured from the
   live site on 14 December 2026 with Playwright driving Chromium, at 1440px
   and 390px wide. The page count came from the site's own links the same day,
   and the waste carrier licence number is printed on the site and checkable
   on the Environment Agency public register.

   Deliberately not shown or quoted here: the monthly prices. The site's own
   price builder still footnotes them as illustrative, so this page describes
   the decision to publish prices at all rather than restating a figure, and
   the screenshots skip that panel. Revisit once the live wording is settled.

   No customer numbers, no tonnages and no customer quotes: none have been
   signed off. */

const PATH = "/case-studies/sw-food-waste";
const PUBLISHED = "2026-12-14";
const SITE = "https://swfoodwastecollection.co.uk/";

export const metadata: Metadata = {
  title: "SW Food Waste Case Study: A Trade Waste Website in Plymouth",
  description:
    "How WebMinor built swfoodwastecollection.co.uk: a site that explains the 2027 food waste law to small businesses, prices the service in the open and maps where the waste goes.",
  openGraph: {
    type: "article",
    locale: "en_GB",
    siteName: "WebMinor",
    title: "SW Food Waste Collection: a trade waste website built in Plymouth | WebMinor",
    description:
      "A countdown to the 2027 micro-business deadline, a build-your-own price panel, a drag-and-drop sorter and a page for each of seven towns.",
    url: `https://www.webminor.co.uk${PATH}`,
    publishedTime: PUBLISHED,
  },
};

export default function SwFoodWasteCaseStudy() {
  return (
    <ClientStudy
      path={PATH}
      published={PUBLISHED}
      eyebrow="Case study · Client"
      title="SW Food Waste Collection, a trade waste website in Plymouth"
      intro="We designed and built swfoodwastecollection.co.uk for a food waste collection round serving Plymouth and six towns around it, where every load ends at the Langage anaerobic digester."
      spec={[
        { term: "Sector", value: "Trade waste collection" },
        { term: "Where", value: "Plymouth & South Devon" },
        { term: "Pages", value: "Ten" },
        { term: "Site", value: "swfoodwastecollection.co.uk" },
      ]}
      hero={{
        src: "/work/sw-food-waste/home-desktop.webp",
        alt: "The SW Food Waste home page: the words Collected today, Power tomorrow in large type over a dusk street scene, with a kitchen caddy of peelings in the foreground",
        caption: "swfoodwastecollection.co.uk home page, captured 14 December 2026",
        w: 1600,
        h: 1000,
      }}
      job={[
        "This is a service most small businesses don't know they're about to need. From 31 March 2027 every business in England with fewer than ten full-time staff has to keep food waste separate; larger firms have had to since 2025. The buyer isn't searching for a food waste collector, because they don't yet know the rule applies to them.",
        "So the site had three jobs at once: explain a piece of law without sounding like the law, prove the service is legitimate, and put a price in front of someone before they have to ring anyone. Nobody else collecting round here publishes their prices, which left an obvious gap to walk into.",
      ]}
      builds={[
        {
          title: "The deadline does the selling",
          body: "The home page carries a countdown to 31 March 2027 and says plainly who it catches: under ten staff, this means you. A date someone can't argue with does more work than any amount of copy about being green, and it gives a reason to act this year rather than eventually.",
        },
        {
          title: "Prices in the open, built by the customer",
          body: "A panel lets someone pick their container, how often they want collecting and how many they need, with a lined service option and a switch between prices with and without VAT, and shows the monthly figure as they go. The competition makes you ring for a quote. Publishing filters out the tyre-kickers and wins the ones who hate being quoted at.",
        },
        {
          title: "A sorter that teaches the rule",
          body: "Ten things — tea bags, chicken bones, eggshells, a cheese rind, an out-of-date steak — get dragged into the caddy or left out, with a tap-and-choose version for phones and keyboards. Contamination is the commonest reason a collection gets refused, so teaching it on the website is cheaper than fixing it on the round.",
        },
        {
          title: "Where it actually goes, on a map",
          body: "Seven towns — Plymouth, Tavistock, Ivybridge, Liskeard, Heathfield, Newton Abbot and Torquay — drawn as routes converging on the Langage anaerobic digester east of Plymouth, where the waste becomes electricity and biofertiliser. Each town has its own page at its own address, so a search for food waste collection in Tavistock has somewhere to land.",
        },
        {
          title: "The boring bit, done properly",
          body: "Upper tier registered waste carrier, licence number CBDU603715 printed on the site and on every waste transfer note, with a link to check it on the Environment Agency public register. One transfer note covers twelve months of the same regular collection. Duty of care spelled out. This is the section that turns a cheap quote into a signed one.",
        },
        {
          title: "A checker for the law itself",
          body: "A separate Simpler Recycling page walks someone through three questions to tell them whether the rules apply to their business. It answers the search that happens before anyone looks for a collector, which means the site can be found a year ahead of the buying decision.",
        },
      ]}
      shots={[
        {
          src: "/work/sw-food-waste/areas-desktop.webp",
          alt: "The Seven towns, one destination section: a dark map of south Devon and east Cornwall with labelled routes from seven towns converging on Langage",
          caption: "Seven towns, seven pages, one destination",
          w: 1600,
          h: 1000,
        },
      ]}
      phones={[
        {
          src: "/work/sw-food-waste/home-mobile.webp",
          alt: "The SW Food Waste home page on a phone",
          caption: "Home page on a phone",
          w: 780,
          h: 1688,
        },
        {
          src: "/work/sw-food-waste/sorter-mobile.webp",
          alt: "The drag-and-drop caddy sorter on a phone",
          caption: "The sorter, with a tap version for phones",
          w: 780,
          h: 1688,
        },
      ]}
      note="Screenshots are of the live site on 14 December 2026. We're not publishing customer numbers, tonnages or quotes here, and we've left the monthly prices to the site itself rather than repeating figures that may move."
      schema={{
        headline: "SW Food Waste Collection: a trade waste website built in Plymouth",
        description:
          "How WebMinor designed and built swfoodwastecollection.co.uk for a food waste collection round serving Plymouth and six surrounding towns.",
        siteName: "SW Food Waste Collection",
        siteUrl: SITE,
      }}
      visit={{ label: "Visit swfoodwastecollection.co.uk", url: SITE }}
      cta={{
        heading: "Selling something people don't know they need yet?",
        body: "If a rule change or a deadline creates your market, the site has to explain it before it sells anything. For most local businesses the three-page website design is free, with hosting at £50 a month + VAT.",
      }}
    />
  );
}
