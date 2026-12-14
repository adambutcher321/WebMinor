import type { CaseStudy } from "@/types";

/**
 * Case studies for real WebMinor clients.
 *
 * Everything here is drawn from the published client sites and is verifiable by
 * visiting them. `facts` holds project facts, never performance claims.
 *
 * `results` is deliberately absent on every entry: these are recent launches and
 * no measured outcome data exists yet. When real figures are available (Search
 * Console impressions, enquiry counts, ranking positions), add a `results` array
 * and the results section appears automatically. Do not populate it with
 * estimates — published performance claims have to be substantiated under the
 * CAP Code.
 */
export const caseStudies: CaseStudy[] = [
  {
    slug: "sw-food-waste-collection",
    clientName: "SW Food Waste Collection",
    sector: "Commercial waste",
    location: "Plymouth, Devon",
    url: "https://swfoodwastecollection.co.uk/",
    displayUrl: "swfoodwastecollection.co.uk",
    launched: "2026",
    summary:
      "A brand-new waste round that had to teach its market about a law change, then quote and close — without a salesperson.",
    problem:
      "Patrick Burnitt was starting a food waste round from nothing: no brand, no reviews, no Google presence. His market barely knew it had a problem. From 31 March 2027 every business in England with fewer than ten full-time staff has to separate food waste, and most micro-businesses — the cafés, pubs and delis he wanted to serve — had no idea it applied to them. Meanwhile every competitor in the region hid pricing behind a contact form, so a café owner had no way to find out what a weekly collection actually cost without surrendering their details to a salesperson.",
    solution:
      "We built the site around the deadline and the price. The 2027 rule change leads the page with a countdown framing, backed by a three-question checker that tells a visitor whether Simpler Recycling applies to them. Then we did the thing nobody else in the region does: published the prices. An interactive builder lets an owner pick container, frequency and quantity and watch the monthly figure assemble in front of them, so the quote happens before any conversation. A calculator turns their weekly waste volume into the electricity it generates at Langage, and a drag-and-drop sorter settles the what-goes-in question that stalls sign-ups. Seven town pages cover the collection area, and a compliance section puts the upper-tier waste carrier licence and the duty-of-care paperwork in plain sight.",
    scope: [
      "Interactive price builder",
      "Simpler Recycling eligibility checker",
      "Live kWh energy calculator",
      "Drag-and-drop caddy sorter",
      "Seven town landing pages",
      "Waste-transfer paperwork section",
      "2027 legislation explainer",
      "Click-to-call quoting",
    ],
    facts: [
      { label: "Published entry price", value: "£9 + VAT" },
      { label: "Towns covered", value: "Seven" },
      { label: "Waste carrier licence", value: "CBDU603715" },
    ],
    image: "/images/work/sw-food-waste-card.jpg",
    imageAlt:
      "SW Food Waste Collection homepage — a kerbside food caddy at dusk beneath the headline Collected Today, Power Tomorrow",
    formTrade: "other",
    formTown: "plymouth",
  },
  {
    slug: "the-artisan-seamstress",
    clientName: "The Artisan Seamstress",
    sector: "Soft furnishings",
    location: "Wembury, Devon",
    url: "https://www.theartisanseamstress.co.uk/",
    displayUrl: "theartisanseamstress.co.uk",
    launched: "2026",
    summary:
      "A two-person workroom selling on craft rather than price, speaking to homeowners, interior designers and theatre companies at once.",
    problem:
      "Sarah and Emma founded The Artisan Seamstress in 2023 and hand-finish every piece in their Wembury workroom. That is the entire proposition — and it was invisible online. Anyone comparing them to a machine-finished high-street service saw only a price difference and no reason for it. The site also had three audiences pulling in different directions: homeowners wanting curtains for a bay window, interior designers sourcing a maker they can rely on, and theatre and prop companies commissioning stage work. One generic page served none of them well.",
    solution:
      "We made the craft the argument. A five-panel carousel puts the product first, and a process sequence takes the visitor from the padded table to the finished piece, so the hand-work is shown rather than claimed. Each of the four made-to-measure ranges — curtains, Roman blinds, cushions and covers, lampshades — gets its own space. Theatre and stage work is pulled out as its own section, naming the prop companies they make for, so a commissioning producer sees relevant credentials immediately instead of hunting through domestic work. The fabric houses they buy from are shown as a credibility marker for designers. The single call to action throughout is a home visit with a tape measure, which is how this business actually wins work.",
    scope: [
      "Five-panel product carousel",
      "Four made-to-measure ranges",
      "Workroom process sequence",
      "Theatre and stage section",
      "Fabric house showcase",
      "Home-visit booking flow",
      "Maker profiles with direct numbers",
      "Google review generation",
    ],
    facts: [
      { label: "Workroom founded", value: "2023" },
      { label: "Made-to-measure ranges", value: "Four" },
      { label: "Specialism", value: "Theatre & props" },
    ],
    image: "/images/work/artisan-seamstress-card.jpg",
    imageAlt:
      "The Artisan Seamstress homepage — a pleated pink curtain on a blush background beside the headline Hand-Finished Curtains",
    formTrade: "other",
    formTown: "plymouth",
  },
  {
    slug: "eye-love-frames",
    clientName: "Eye Love Frames",
    sector: "Independent optician",
    location: "Saltash, Cornwall",
    url: "https://www.eyeloveframes.co.uk/",
    displayUrl: "eyeloveframes.co.uk",
    launched: "2026",
    summary:
      "An independent eyewear studio that needed to beat the chains on turnaround and expertise, not on discounts.",
    problem:
      "Eye Love Frames competes with national chains that can always undercut an independent on price and outspend it on advertising. Stewart Iddon's advantages are real but easy to miss: he fits every pair himself, standard single vision lenses are often ready the same day, and the frame collections are chosen for longevity rather than churn. None of that survives on a site that just lists opening hours. There was also an education gap — patients arriving unsure how to read a prescription, or what separates a bifocal from a varifocal, tend to default to the shop that feels simplest rather than the one that is best.",
    solution:
      "We led with the promise the chains struggle to match: same-day standard single vision lenses, stated in the hero before anything else. Beneath it the site builds the case for expertise over price — personal fitting, sustainable frame partners, buy-once-buy-well — and gives each of the five collections its own character rather than a grid of thumbnails. The education gap is closed with four patient guides covering prescriptions, lens thinning, bifocals and varifocals, which also earn the site search visibility for the questions patients actually type. A secure prescription upload takes under two minutes and lets the studio prepare before the patient arrives, turning the same-day claim into something operationally real.",
    scope: [
      "Same-day service hero",
      "Five frame collections",
      "Full lens range explainer",
      "Four patient guides",
      "Secure prescription upload",
      "Online consultation booking",
      "WhatsApp contact route",
      "FAQ and treatments pages",
    ],
    facts: [
      { label: "Single vision lenses", value: "Same day" },
      { label: "Frame collections", value: "Five" },
      { label: "Google rating", value: "5.0" },
    ],
    image: "/images/work/eye-love-frames-card.jpg",
    imageAlt:
      "Eye Love Frames homepage — a close-up of spectacle frames against a dark navy background with the headline Standard Single Vision Lenses, Same Day Service",
    formTrade: "other",
    formTown: "other",
  },
];
