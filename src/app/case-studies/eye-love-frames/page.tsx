import type { Metadata } from "next";
import ClientStudy from "../ClientStudy";

/* Eye Love Frames case study. Every fact here is visible on
   eyeloveframes.co.uk itself; the screenshots were captured from the live
   site on 14 December 2026 with Playwright driving Chromium, at 1440px and
   390px wide. The page count was taken from the site's own sitemap the same
   day. No patient numbers, no sales figures and no customer quotes: none
   have been signed off, and eye care is a regulated field where a claim we
   can't stand up would land on Stewart, not on us. */

const PATH = "/case-studies/eye-love-frames";
const PUBLISHED = "2026-12-14";
const SITE = "https://www.eyeloveframes.co.uk/";

export const metadata: Metadata = {
  title: "Eye Love Frames Case Study: An Eyewear Studio Website in Saltash",
  description:
    "How WebMinor built eyeloveframes.co.uk for an independent eyewear studio in Saltash: five frame collections, published price lists and prescription uploads.",
  openGraph: {
    type: "article",
    locale: "en_GB",
    siteName: "WebMinor",
    title: "Eye Love Frames: an eyewear studio website built in Saltash | WebMinor",
    description:
      "Five frame collections with their own pages, frame and lens price lists in the open, prescription uploads and plain-English patient guides.",
    url: `https://www.webminor.co.uk${PATH}`,
    publishedTime: PUBLISHED,
  },
};

export default function EyeLoveFramesCaseStudy() {
  return (
    <ClientStudy
      path={PATH}
      published={PUBLISHED}
      eyebrow="Case study · Client"
      title="Eye Love Frames, an eyewear studio website in Saltash"
      intro="We designed and built eyeloveframes.co.uk for Stewart Iddon's independent eyewear studio in Saltash, where every pair is fitted in person and standard single vision lenses are often ready the same day."
      spec={[
        { term: "Sector", value: "Independent eyewear" },
        { term: "Where", value: "Saltash, Cornwall" },
        { term: "Pages", value: "Fourteen" },
        { term: "Site", value: "eyeloveframes.co.uk" },
      ]}
      hero={{
        src: "/work/eye-love-frames/home-desktop.webp",
        alt: "The Eye Love Frames home page: the words Standard Single Vision Lenses, Same Day Service over a dark photograph of a pair of glasses in bokeh light",
        caption: "eyeloveframes.co.uk home page, captured 14 December 2026",
        w: 1600,
        h: 1000,
      }}
      job={[
        "An independent optician is up against chains that advertise nationally and price on volume. Stewart's two advantages are that he fits and advises on every pair himself, with decades behind him, and that standard single vision lenses are often ready the same day rather than in a fortnight.",
        "So the site had to lead with those two things rather than with frames, and then do the unglamorous work: publish what things cost, let someone send their prescription over before they visit, and answer the questions people don't like asking in a shop.",
      ]}
      builds={[
        {
          title: "Same day, said first",
          body: "The home page headline is the turnaround, not the brand. Someone who has broken their glasses and needs replacements this week is the easiest customer to win, and they're searching for how fast, not for how stylish.",
        },
        {
          title: "Five collections, a page each",
          body: "Range Rover, Defender, Cocoa Mint, Zips and Arhlo each get their own page with the kind of face and the kind of wearer they suit. Frame brands are searched by name, so each name needs an address of its own to land on.",
        },
        {
          title: "Prices published, frames and lenses apart",
          body: "There's a frames price list and a separate lens price list, both public. Most opticians make you come in to find out. Publishing it filters out the people who were never going to buy and reassures the ones who were.",
        },
        {
          title: "Send the prescription before you come in",
          body: "A prescription can be uploaded from the site, so the work can be started before the appointment. That's what makes a same-day promise keepable rather than a slogan.",
        },
        {
          title: "Guides for the questions people don't ask in the shop",
          body: "Plain-English pages on reading your own prescription, lens thinning, bifocals and varifocals, plus a treatments page and an FAQ. They answer real searches, and they mean nobody has to admit in person that they don't know what their numbers mean.",
        },
        {
          title: "Booking, and WhatsApp for the rest",
          body: "Consultations are booked from the site, and the studio's WhatsApp number sits in the header strip for the quick questions that would otherwise never get asked.",
        },
      ]}
      shots={[
        {
          src: "/work/eye-love-frames/frames-desktop.webp",
          alt: "The Our Frames Collection section: four frame photographs on dark cards, labelled Range Rover, Defender, Cocoa Mint and Zips",
          caption: "Each collection on its own card, and its own page behind it",
          w: 1600,
          h: 1000,
        },
      ]}
      phones={[
        {
          src: "/work/eye-love-frames/home-mobile.webp",
          alt: "The Eye Love Frames home page on a phone",
          caption: "Home page on a phone",
          w: 780,
          h: 1688,
        },
        {
          src: "/work/eye-love-frames/frames-mobile.webp",
          alt: "The frames page on a phone",
          caption: "The frames page on a phone",
          w: 780,
          h: 1688,
        },
      ]}
      note="Screenshots are of the live site on 14 December 2026. We're not publishing patient numbers, sales figures or customer quotes here: those are Stewart's to share, and in a regulated field we'd want them signed off before they went on our website."
      schema={{
        headline: "Eye Love Frames: an eyewear studio website built in Saltash",
        description:
          "How WebMinor designed and built eyeloveframes.co.uk for an independent eyewear studio in Saltash, Cornwall.",
        siteName: "Eye Love Frames",
        siteUrl: SITE,
      }}
      visit={{ label: "Visit eyeloveframes.co.uk", url: SITE }}
      cta={{
        heading: "Competing with a chain on something other than price?",
        body: "If your advantage is that a real person does the work, the site has to say so above the fold. For most local businesses the three-page website design is free, with hosting at £50 a month + VAT.",
      }}
    />
  );
}
