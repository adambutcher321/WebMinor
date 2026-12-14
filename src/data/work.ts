import type { WorkProject } from "@/types";

/**
 * Live client websites built by WebMinor.
 * Details here are drawn from the published sites themselves — keep them in
 * sync if a client site is rebranded or restructured.
 */
export const workProjects: WorkProject[] = [
  {
    slug: "sw-food-waste-collection",
    clientName: "SW Food Waste Collection",
    sector: "Commercial waste",
    location: "Plymouth, Devon",
    url: "https://swfoodwastecollection.co.uk/",
    displayUrl: "swfoodwastecollection.co.uk",
    year: "2026",
    headline: "Collected today. Power tomorrow.",
    summary:
      "A B2B waste service that had to explain new legislation, quote a price and win the job — all before the visitor scrolled twice.",
    brief:
      "From April 2027 every business in England has to separate its food waste, and most small operators still don’t know it. The site had to do two jobs at once: make the rule change land, then convert that concern into a booked collection at a price the owner could see for themselves.",
    delivered: [
      "Interactive price builder",
      "Live kWh energy calculator",
      "Seven-town coverage map",
      "2027 legislation explainer",
      "Waste-transfer paperwork guide",
      "Click-to-call quoting",
    ],
    highlights: [
      { label: "Entry price", value: "£9 + VAT / month" },
      { label: "Towns covered", value: "Seven" },
      { label: "Quote to booking", value: "No forms" },
    ],
    palette: [
      { name: "Bone", hex: "#F3F0E6" },
      { name: "Deep teal", hex: "#04252D" },
      { name: "Power lime", hex: "#A6C11A" },
    ],
    typefaces: ["Big Shoulders", "Instrument Sans", "JetBrains Mono"],
    image: "/images/work/sw-food-waste-card.jpg",
    imageAlt:
      "SW Food Waste Collection homepage — a kerbside food caddy at dusk beneath the headline Collected Today, Power Tomorrow",
  },
  {
    slug: "the-artisan-seamstress",
    clientName: "The Artisan Seamstress",
    sector: "Soft furnishings",
    location: "Wembury, near Plymouth",
    url: "https://www.theartisanseamstress.co.uk/",
    displayUrl: "theartisanseamstress.co.uk",
    year: "2026",
    headline: "Hand-finished curtains",
    summary:
      "A two-person workroom making made-to-measure curtains, blinds and lampshades — sold on craft rather than price.",
    brief:
      "Sarah and Emma hand-finish every piece, and the old site gave no sense of that. The rebuild had to feel like the product: considered, tactile and unhurried, with the work itself carrying the sell and a home visit as the only call to action.",
    delivered: [
      "Five-panel product carousel",
      "Workroom process story",
      "Curtains, blinds, cushions, lampshades",
      "Theatre commissions section",
      "Home-visit booking flow",
      "Client makes gallery",
    ],
    highlights: [
      { label: "Product ranges", value: "Five" },
      { label: "Primary CTA", value: "Book a home visit" },
      { label: "Specialism", value: "Theatre commissions" },
    ],
    palette: [
      { name: "Deep plum", hex: "#3D1A2E" },
      { name: "Blush", hex: "#FBE7EF" },
      { name: "Dusty rose", hex: "#C4798C" },
    ],
    typefaces: ["Bebas Neue", "Archivo"],
    image: "/images/work/artisan-seamstress-card.jpg",
    imageAlt:
      "The Artisan Seamstress homepage — a pleated pink curtain on a blush background beside the headline Hand-Finished Curtains",
  },
  {
    slug: "eye-love-frames",
    clientName: "Eye Love Frames",
    sector: "Independent optician",
    location: "Saltash, Cornwall",
    url: "https://www.eyeloveframes.co.uk/",
    displayUrl: "eyeloveframes.co.uk",
    year: "2026",
    headline: "Expert care. Sustainable choice.",
    summary:
      "An independent eyewear studio competing with the high-street chains on expertise and turnaround rather than discounts.",
    brief:
      "Stewart Iddon fits every pair himself, and same-day single vision lenses are the hook that beats the chains. The site needed to lead with that promise, then carry the patient education — prescriptions, lens thinning, bifocals, varifocals — that turns a browser into a booked consultation.",
    delivered: [
      "Same-day service hero",
      "Frame and lens catalogue",
      "Prescription upload",
      "Four patient guides",
      "Treatments explainer",
      "Online consultation booking",
    ],
    highlights: [
      { label: "Single vision lenses", value: "Same day" },
      { label: "Patient guides", value: "Four" },
      { label: "Frame labels", value: "Five brands" },
    ],
    palette: [
      { name: "Midnight navy", hex: "#0D1B2A" },
      { name: "Coral", hex: "#F8AEB0" },
      { name: "Slate", hex: "#B0BEC5" },
    ],
    typefaces: ["Sora", "DM Sans"],
    image: "/images/work/eye-love-frames-card.jpg",
    imageAlt:
      "Eye Love Frames homepage — a close-up of spectacle frames against a dark navy background with the headline Standard Single Vision Lenses, Same Day Service",
  },
];
