/* The concept builds listed on the work page, newest first. Kept out of
   page.tsx so the list can be tested: a page file may only export what Next
   expects of it. */

export interface WorkEntry {
  name: string;
  href: string;
  external?: boolean;
  disciplines: string;
  summary: string;
  image: string;
  alt: string;
  /** The build's own nav wordmark in white, laid over the cover. Captured by
   *  scripts/work-logos/capture.mjs; width and height are the file's pixels. */
  logo?: { src: string; width: number; height: number };
  /** The cover's subject cut out on a transparent ground, pixel-registered with
   *  the cover, so it can rise out of the frame as the row passes. ox/oy is the
   *  subject's base as a percentage of the 16:10 frame: it grows from there.
   *  `plate` is the cover with the subject painted out; shown under the cut-out
   *  it stops the original subject peeking through gaps as the cut-out grows. */
  /** `grow` is how far the cut-out swells at full scroll, default 0.16.
   *  A subject whose top already sits near the frame's edge needs little to
   *  break out of it; one that sits low in the frame needs more. */
  pop?: { src: string; ox: number; oy: number; plate?: string; grow?: number };
  tag: string;
  spec: { term: string; value: string }[];
  cta: string;
  /** True when `image` is a screenshot of a real website rather than a
   *  photographic cover. The frame normally holds its cover 8% oversize so it
   *  can drift with the scroll without showing an edge; on a screenshot that
   *  crops 4% off every side, straight through the nav and the headline. A
   *  shot is shown whole instead, and doesn't drift. */
  shot?: boolean;
  /** The same site on a phone, leaning out of the frame's edge as the row
   *  is read. It does for a client study what the cut-out does for a
   *  concept build, and it shows the site is built for a phone — which is
   *  most of the traffic these businesses get. */
  phone?: { src: string; alt: string };
  /** One checkable line about the site for the homepage, where the full
   *  summary is too long. */
  fact?: string;
}

export const conceptBuilds: WorkEntry[] = [
  {
    name: "Kerrow",
    href: "/demo/kerrow",
    external: true,
    disciplines: "Watchmaking · Luxury",
    summary:
      "A watchmaker's site built around one skeleton chronograph. Scroll and it comes apart piece by piece, down to the last wheel; scroll back and it goes home again.",
    image: "/work/covers/kerrow.webp",
    alt: "Kerrow cover — a rose gold skeleton chronograph floating in warm smoke",
    logo: { src: "/work/logos/kerrow.webp", width: 720, height: 123 },
    pop: { src: "/work/pop/kerrow.webp", ox: 50, oy: 95, plate: "/work/pop/kerrow-plate.webp", grow: 0.1 },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · 3D model · Film · Copy" },
      { term: "Watch", value: "Built and filmed in 3D" },
    ],
    cta: "View the build",
  },
  {
    name: "Burger Me",
    href: "/demo/burger-me",
    external: true,
    disciplines: "Restaurant · Smash burgers",
    summary:
      "A smash-burger restaurant whose menu is one photographic burger: it takes itself apart as you scroll, rebuilds, and changes recipe in front of you — bacon slides in, pickles leave, the price follows.",
    image: "/work/covers/burger-me.webp",
    alt: "Burger Me cover — a double smash burger floating apart layer by layer on an oxblood stage",
    logo: { src: "/work/logos/burger-me.webp", width: 828, height: 228 },
    pop: { src: "/work/pop/burger-me.webp", ox: 75.9, oy: 92.7, plate: "/work/pop/burger-me-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · Motion · Menu · Bag" },
      { term: "Burgers", value: "Five, one engine" },
    ],
    cta: "View the build",
  },
  {
    name: "Threshold",
    href: "/demo/threshold",
    external: true,
    disciplines: "Fitness · Strength studio",
    summary:
      "A coached strength studio in cold dual light: the athlete threads through the wordmark, the week is a wall of giant times you can book into, and membership is one slider that prices as it moves.",
    image: "/work/covers/threshold.webp",
    alt: "Threshold cover — the athlete sprinting out of the set position through magenta and cyan haze",
    logo: { src: "/work/logos/threshold.webp", width: 780, height: 144 },
    pop: { src: "/work/pop/threshold.webp", ox: 76.9, oy: 81.0, plate: "/work/pop/threshold-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · UI · Motion · Booking" },
      { term: "Status", value: "Live demo" },
    ],
    cta: "View the build",
  },
  {
    name: "Boucher Tailored",
    href: "/demo/boucher",
    external: true,
    disciplines: "Outerwear · Ecommerce",
    summary:
      "One cropped puffer in five colourways: a product stage where the whole page tints with the jacket, a limited hand-drawn Doodle Edition, and a working basket and wishlist.",
    image: "/work/covers/boucher.webp",
    alt: "Boucher Tailored cover — the orange puffer floating in a beam of light",
    logo: { src: "/work/logos/boucher.webp", width: 834, height: 228 },
    pop: { src: "/work/pop/boucher.webp", ox: 50.4, oy: 92.5, plate: "/work/pop/boucher-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · Logo · Product · Cart" },
      { term: "Colourways", value: "Five" },
    ],
    cta: "View the build",
  },
  {
    name: "Fernhollow",
    href: "/demo/fernhollow",
    external: true,
    disciplines: "Hospitality · Short-stay",
    summary:
      "A cabin rental brand: full-bleed photography, a booking widget that floats with the scroll, and a browsable rooms gallery.",
    image: "/work/covers/fernhollow.webp",
    alt: "Fernhollow cover — the A-frame cabin glowing on a misty lake at blue hour",
    logo: { src: "/work/logos/fernhollow.webp", width: 804, height: 168 },
    pop: { src: "/work/pop/fernhollow-v2.webp", ox: 44.5, oy: 64.9, plate: "/work/pop/fernhollow-v2-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · UI · Booking" },
      { term: "Status", value: "Live demo" },
    ],
    cta: "View the build",
  },
  {
    name: "Mindful",
    href: "/demo/mindful",
    external: true,
    disciplines: "Wellness · Coaching",
    summary:
      "A private yoga and breath coach: an interactive hero, four ways to work together, an eight-week signature programme, dated retreats, a journal and a free guide, all routed through one booking flow.",
    image: "/work/covers/mindful.webp",
    alt: "Mindful cover — Jessica in tree pose on a hilltop at golden hour",
    logo: { src: "/work/logos/mindful.webp", width: 618, height: 192 },
    pop: { src: "/work/pop/mindful.webp", ox: 48.3, oy: 91.1, plate: "/work/pop/mindful-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · Illustration · Copy · UI" },
      { term: "Pages", value: "Nine" },
    ],
    cta: "View the build",
  },
  {
    name: "ALTRIX",
    href: "/demo/altrix",
    external: true,
    disciplines: "Hardware · Outdoor",
    summary:
      "An expedition smartwatch: a dark cinematic stage, a single ember accent, and an altimeter that climbs as you scroll.",
    image: "/work/covers/altrix-dawn.webp",
    alt: "ALTRIX cover — the watch propped on a frosted granite ledge at dawn, peaks behind",
    logo: { src: "/work/logos/altrix.webp", width: 588, height: 96 },
    pop: { src: "/work/pop/altrix-dawn.webp", ox: 53.2, oy: 81.5, plate: "/work/pop/altrix-dawn-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · Product · Motion" },
      { term: "Status", value: "Live demo" },
    ],
    cta: "View the build",
  },
  {
    name: "Voltiva Electrical",
    href: "/demo/voltiva",
    external: true,
    disciplines: "Trade · Electrical contractor",
    summary:
      "A working electrician's site built to a client-supplied layout in their own brand: an eight-service grid that overlaps the hero, and a quote form that carries the job type through.",
    image: "/work/covers/voltiva.webp",
    alt: "Voltiva cover — an electrician beside a glowing EV charger on a wet street at dusk",
    logo: { src: "/work/logos/voltiva.webp", width: 786, height: 192 },
    pop: { src: "/work/pop/voltiva.webp", ox: 66.1, oy: 99.9, plate: "/work/pop/voltiva-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · UI · Copy" },
      { term: "Status", value: "Live demo" },
    ],
    cta: "View the build",
  },
  {
    name: "Crookeries",
    href: "/demo/crookeries",
    external: true,
    disciplines: "Ecommerce · Kitchenware",
    summary:
      "A sustainable kitchenware storefront: a long editorial scroll of generated photography, a four-up product grid, and a product page built from the same rules.",
    image: "/work/covers/crookeries.webp",
    alt: "Crookeries cover — enamel casseroles on dark oak, steam in a shaft of window light",
    logo: { src: "/work/logos/crookeries.webp", width: 720, height: 246 },
    pop: { src: "/work/pop/crookeries.webp", ox: 65.7, oy: 80.9, plate: "/work/pop/crookeries-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · UI · Ecommerce" },
      { term: "Status", value: "Live demo" },
    ],
    cta: "View the build",
  },
  {
    name: "Lucid",
    href: "/demo/lucid",
    external: true,
    disciplines: "Hardware · Spatial computing",
    summary:
      "A spatial headset launch page: an oversized pale wordmark behind the product, technical callouts on leader lines, and a headset that tilts and lifts with the cursor on its own layer.",
    image: "/work/covers/lucid-one.webp",
    alt: "Lucid cover — the headset on wet slate, its amber optics glowing",
    logo: { src: "/work/logos/lucid.webp", width: 768, height: 168 },
    pop: { src: "/work/pop/lucid-one.webp", ox: 53.4, oy: 85.8, plate: "/work/pop/lucid-one-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · Product · Motion" },
      { term: "Status", value: "Live demo" },
    ],
    cta: "View the build",
  },
  {
    name: "KLIK",
    href: "/demo/klik",
    external: true,
    disciplines: "Fintech · Consumer payments",
    summary:
      "A consumer payment app with attitude: oversized condensed type broken across the grid, a flocked brand character in oversized trainers, and payment flows that animate the product before the copy explains it.",
    image: "/work/covers/klik.webp",
    alt: "KLIK cover — the mascot mid-leap, flicking a glowing orange card",
    logo: { src: "/work/logos/klik.webp", width: 234, height: 234 },
    pop: { src: "/work/pop/klik.webp", ox: 48.9, oy: 80.5, plate: "/work/pop/klik-plate.webp" },
    tag: "Concept",
    spec: [
      { term: "Scope", value: "Brand · UI · Motion" },
      { term: "Status", value: "Live demo" },
    ],
    cta: "View the build",
  },
];

/* Real sites built for real businesses, each with its own case study page.
   PrintMinor is a sister business (both are trading names of Able Print
   Limited), and its row and page say so. */
export const clientStudies: WorkEntry[] = [
  {
    name: "SW Food Waste Collection",
    href: "/case-studies/sw-food-waste",
    disciplines: "Trade waste · Plymouth",
    summary:
      "A food waste round serving Plymouth and six towns around it: a countdown to the 2027 rule that catches small businesses, prices published where nobody else publishes them, a sorter that teaches what goes in the caddy, and a page for every town.",
    image: "/work/sw-food-waste/home-desktop.webp",
    phone: { src: "/work/sw-food-waste/home-mobile.webp", alt: "SW Food Waste Collection on a phone" },
    alt: "The SW Food Waste Collection home page on a desktop screen, captured 14 December 2026",
    fact: "Every price published, and a page of its own for each town on the round.",
    tag: "Client",
    spec: [
      { term: "Pages", value: "Ten" },
      { term: "Scope", value: "Brand · UI · Pricing · SEO" },
    ],
    cta: "Read the case study",
    shot: true,
  },
  {
    name: "Eye Love Frames",
    href: "/case-studies/eye-love-frames",
    disciplines: "Independent eyewear · Saltash",
    summary:
      "An independent eyewear studio that leads on same-day single vision lenses rather than on frames: five collections with a page each, frame and lens price lists published in the open, and prescriptions uploaded before the appointment.",
    image: "/work/eye-love-frames/home-desktop.webp",
    phone: { src: "/work/eye-love-frames/home-mobile.webp", alt: "Eye Love Frames on a phone" },
    alt: "The Eye Love Frames home page on a desktop screen, captured 14 December 2026",
    fact: "Frame and lens prices in the open, and prescriptions uploaded before the appointment.",
    tag: "Client",
    spec: [
      { term: "Pages", value: "Fourteen" },
      { term: "Scope", value: "Brand · UI · Pricing · Booking" },
    ],
    cta: "Read the case study",
    shot: true,
  },
  {
    name: "The Artisan Seamstress",
    href: "/case-studies/artisan-seamstress",
    disciplines: "Curtains & blinds · Wembury",
    summary:
      "A hand-finishing workroom near Plymouth: curtains, Roman blinds, cushions and lampshades with a page each, the making shown on the bench rather than described, and every route through the site ending at a booked home visit.",
    image: "/work/artisan-seamstress/home-desktop.webp",
    phone: { src: "/work/artisan-seamstress/home-mobile.webp", alt: "The Artisan Seamstress on a phone" },
    alt: "The Artisan Seamstress home page on a desktop screen, captured 14 December 2026",
    // The hero curtain is its own element on the live site, so it could be
    // hidden for a clean plate and matted exactly, rather than cut out by eye.
    pop: {
      src: "/work/artisan-seamstress/pop.webp",
      ox: 69.8,
      oy: 88.5,
      plate: "/work/artisan-seamstress/pop-plate.webp",
      // The curtain's top sits at 16% of the frame, so it needs more than the
      // default to clear the edge: 0.42 lifts it about 13% above it.
      grow: 0.42,
    },
    fact: "The making shown on the bench, and every page leading to a booked home visit.",
    tag: "Client",
    spec: [
      { term: "Pages", value: "Eight" },
      { term: "Scope", value: "Brand · UI · Copy · Booking" },
    ],
    cta: "Read the case study",
    shot: true,
  },
  {
    name: "PrintMinor",
    href: "/case-studies/printminor",
    disciplines: "Online print shop · Saltash",
    summary:
      "An online print shop with around seventy products, each pricing itself from the options a customer picks, with a basket, Stripe checkout, artwork upload and 3D proofs. Built for our sister business and live since 15 October 2026.",
    image: "/work/printminor/home-desktop.webp",
    phone: { src: "/work/printminor/home-mobile.webp", alt: "PrintMinor on a phone" },
    alt: "The PrintMinor home page on a desktop screen, captured 14 December 2026",
    fact: "Around seventy products that price themselves, with a basket, checkout and artwork upload. Our own print shop.",
    tag: "Sister business",
    spec: [
      { term: "Live", value: "15 Oct 2026" },
      { term: "Scope", value: "Shop · Pricing · Checkout · SEO" },
    ],
    cta: "Read the case study",
    shot: true,
  },
];

/* The work page's display statement and the homepage strip both name the
   count in words, derived from the array, so adding a build can't leave a
   hardcoded "Ten" behind. */
const COUNT_WORDS = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];

export function spellCount(n: number): string {
  return COUNT_WORDS[n] ?? String(n);
}
