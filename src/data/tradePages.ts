/* The /web-design-for/<trade> pages. Each says what a website for that kind
   of business has to do, the searches its customers make, and which of the
   plans on /pricing fits. Nothing here describes work WebMinor has done for a
   client in that trade or promises a result: there are no such case studies
   yet, and the pages say how Adam would approach the job, not what it earned
   someone. Prices come from src/data/pricing.ts through `plan`. */

export type PlanSlug = "free" | "starter" | "growth" | "dominate" | "bundle";

export interface TradePage {
  slug: string;
  /** "Plumbers", as a heading and in the nav. */
  name: string;
  /** "plumber", inside a sentence. */
  singular: string;
  /** What the lead form's "Your business" box starts with. */
  formLabel: string;
  /** One line on the town-page card. */
  cardLine: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string[];
  needsHeading: string;
  needs: string[];
  /** The parts of the site that do the work, each with why. */
  features: { title: string; body: string }[];
  searchesIntro: string;
  /** Example searches, written as people type them. */
  searches: string[];
  searchesNote: string;
  plan: { slug: PlanSlug; why: string };
  /** A second plan for a different kind of business in the same trade. */
  altPlan?: { slug: PlanSlug; why: string };
  questions: { q: string; a: string }[];
  /** A blog post that goes further for this trade, if there is one. */
  readMore?: { href: string; title: string };
  /** The day the words on the page last changed. */
  updated: string;
}

export const tradePages: TradePage[] = [
  {
    slug: "plumbers",
    name: "Plumbers",
    singular: "plumber",
    formLabel: "Plumber",
    cardLine: "Emergency call-outs, boiler work and the towns you'll drive to.",
    metaTitle: "Websites for Plumbers in Cornwall and Devon",
    metaDescription:
      "What a plumber's website needs: a number that rings in one tap, a page per service, your Gas Safe details and the towns you cover. Design free, hosting £50/mo + VAT.",
    h1: "Websites for plumbers",
    intro: [
      "Most people find a plumber in one of two moods. Either water is coming through the ceiling and they want someone today, or they're planning a bathroom or a new boiler and they're comparing three firms over a week. A plumber's website has to work for both, and the first one decides more jobs than the second.",
      "I design plumbing websites from Saltash for firms across Cornwall and Devon. The three-page design is free and hosting is £50 a month plus VAT, or there are plans with more pages and local SEO if you want to be found beyond your own name.",
    ],
    needsHeading: "What a plumber's website has to do",
    needs: [
      "Someone with a burst pipe is on their phone, often with wet hands, and they'll ring the first plumber who looks real and answers. So your number goes at the top of every page and rings when it's tapped, and the page says plainly whether you take emergency calls, when, and roughly where you'll drive to. If you don't do emergencies, say so: it saves you the calls you'd turn down anyway.",
      "The planned work is where a website earns its keep over time. Someone choosing who fits their boiler or bathroom reads more, looks at photos and checks who you are. That's where separate pages for each service, photos of finished jobs and your registration details do the work a business card can't.",
    ],
    features: [
      {
        title: "A page for each service you want more of",
        body: "Boiler installs, bathroom fitting, leak repairs, unblocking drains and landlord gas safety certificates are different searches made by different people. One page each, with the towns you cover written in, gives Google something specific to show for each.",
      },
      {
        title: "Your Gas Safe details, where people can check them",
        body: "Anyone working on gas appliances in the UK has to be on the Gas Safe Register, and careful customers check. Put your registration number on the site and link to the register so they can look you up without ringing first.",
      },
      {
        title: "The towns you'll actually travel to",
        body: "Write them as place names, not a radius. Saltash, Torpoint, Plympton and Liskeard are what people type; '20 miles from PL12' isn't.",
      },
      {
        title: "Photos of real jobs",
        body: "A finished bathroom or a tidy boiler cupboard says more than any stock photo of a smiling plumber. Phone photos are fine if they're sharp and well lit.",
      },
      {
        title: "Click-to-call and WhatsApp",
        body: "Some customers would rather send a photo of the leak than describe it. A WhatsApp button lets them, and you see what you're walking into before you set off.",
      },
    ],
    searchesIntro:
      "These are the kinds of searches local customers type. I don't quote search volumes here because the free tools that give them are unreliable at the size of a Cornish town.",
    searches: [
      "plumber Saltash",
      "emergency plumber Plymouth",
      "boiler repair Liskeard",
      "blocked drain Torpoint",
      "bathroom fitter Tavistock",
      "plumber near me",
      "landlord gas safety certificate Plymouth",
    ],
    searchesNote:
      "'Near me' searches are answered mostly from Google Business Profiles, so the profile matters as much as the site for those. The service-and-town searches are where a page on your own site can rank.",
    plan: {
      slug: "growth",
      why: "Growth suits a plumber who wants work from Google rather than only from word of mouth: five pages, so each main service gets its own, local SEO, your Google Business Profile set up and managed, click-to-call and WhatsApp, and a gallery for finished jobs.",
    },
    altPlan: {
      slug: "free",
      why: "If you're already busy from recommendations and just need somewhere for people to check you're real, the free three-page design does that: what you do, where you work, who you are and how to ring you.",
    },
    questions: [
      {
        q: "Will a website get me emergency call-outs?",
        a: "It helps, but the map results matter more for urgent searches, and those come from your Google Business Profile. The two work together: Google checks that your website and your profile agree on your name, number, hours and area. Growth includes setting up and managing the profile alongside the site.",
      },
      {
        q: "I'm on Checkatrade. Do I still need my own site?",
        a: "Directory profiles are useful, but you share the page with your competitors and the leads with whoever answers fastest. Your own site sends people straight to you, and you can link to your directory reviews from it.",
      },
      {
        q: "How long before it brings in work?",
        a: "I won't promise a number. A verified Business Profile can bring calls soon after it's live, and pages on your own site usually take a few months to rank, longer in Plymouth than in a smaller town. Growth has a three-month minimum for that reason.",
      },
    ],
    readMore: { href: "/blog/plumbers-plymouth-local-jobs", title: "How Plymouth plumbers get more local jobs from Google" },
    updated: "2026-11-26",
  },
  {
    slug: "electricians",
    name: "Electricians",
    singular: "electrician",
    formLabel: "Electrician",
    cardLine: "EICRs, rewires and consumer units, each with its own page.",
    metaTitle: "Websites for Electricians in Cornwall and Devon",
    metaDescription:
      "What an electrician's website needs: a page per service, your scheme registration, landlord EICRs and the towns you cover. Design free, hosting £50/mo + VAT.",
    h1: "Websites for electricians",
    intro: [
      "People hiring an electrician are letting someone into their home to work on something that can hurt them, so they want to see who you are and that you're registered before they ring. A good electrician's website answers those questions in the first screen and then gets out of the way.",
      "I design electricians' websites from Saltash for firms in Cornwall and Devon. The three-page design is free with hosting at £50 a month plus VAT, and the bigger plans add pages for each service and local SEO.",
    ],
    needsHeading: "What an electrician's website has to do",
    needs: [
      "Most electrical jobs are searched for by name: an EICR, a consumer unit change, a rewire, an extra socket, an outside light, an EV charger. A single 'Services' page that lists them all ranks for none of them. Each job you want more of needs its own page saying what it involves, roughly how long it takes and where you do it.",
      "Landlords are worth a page of their own. In England, private landlords must have the electrics in a rented home inspected and tested at least every five years and give tenants a copy of the report. That's steady, repeat work, and landlords and letting agents search for it differently from homeowners.",
    ],
    features: [
      {
        title: "Your competent person scheme, shown properly",
        body: "Most domestic electrical work in England has to meet Part P of the Building Regulations, and registered electricians can self-certify it through schemes such as NICEIC, NAPIT or ELECSA. Show the scheme logo and your registration, and link to the scheme's own search so people can check.",
      },
      {
        title: "Domestic and commercial kept apart",
        body: "A homeowner wanting a new circuit and a shop owner needing an inspection read different pages. If you do both, give each its own section so neither has to wade through the other.",
      },
      {
        title: "Insurance and guarantees in plain words",
        body: "Say that you carry public liability insurance and what guarantee comes with your work. It's one sentence and it's one of the things people look for.",
      },
      {
        title: "A quote form that asks the right questions",
        body: "Property type, what needs doing, roughly when, and a photo if they have one. You get fewer wasted site visits and they get a faster answer.",
      },
    ],
    searchesIntro:
      "Electrical searches are usually specific. These are the kind people in Cornwall and Devon type:",
    searches: [
      "electrician Saltash",
      "EICR Plymouth",
      "landlord electrical certificate Truro",
      "consumer unit replacement Liskeard",
      "rewire cost Plymouth",
      "EV charger installer Cornwall",
      "emergency electrician Plymouth",
    ],
    searchesNote:
      "Searches with a job and a town in them are the ones a page on your own site can win. 'Electrician near me' is decided mostly by your Google Business Profile and its reviews.",
    plan: {
      slug: "growth",
      why: "Growth fits most electricians: five pages, enough for your main services and a landlord page, plus local SEO, a managed Google Business Profile, click-to-call and WhatsApp.",
    },
    altPlan: {
      slug: "dominate",
      why: "If you do domestic and commercial work across several towns, Dominate has no page limit, includes the writing for every page and adds Google Ads for the jobs you want to fill quickly.",
    },
    questions: [
      {
        q: "Can you put my NICEIC or NAPIT logo on the site?",
        a: "Yes, as long as you're registered and the scheme's rules allow it. Most schemes publish logo guidelines for members. I'll also link to their member search so customers can check you.",
      },
      {
        q: "Do I need a separate page for EICRs?",
        a: "If you want EICR work, yes. It's searched for on its own, often by landlords and letting agents, and a page that explains what the inspection covers and how long it takes gives Google something specific to show.",
      },
      {
        q: "What will it cost me?",
        a: "The three-page design is free and hosting is £50 a month plus VAT. Growth, with five pages and local SEO, is £299 to set up and £99 a month plus VAT, with a three-month minimum. Every price is on the pricing page.",
      },
    ],
    readMore: { href: "/blog/electricians-website-guide-2026", title: "5 things every South West electrician's website needs in 2026" },
    updated: "2026-11-26",
  },
  {
    slug: "roofers",
    name: "Roofers",
    singular: "roofer",
    formLabel: "Roofer",
    cardLine: "Storm repairs now, new roofs later, and photos that prove the work.",
    metaTitle: "Websites for Roofers in Cornwall and Devon",
    metaDescription:
      "What a roofer's website needs: storm-repair calls, photos of finished roofs, the roof types you do and where you work. Design free, hosting £50/mo + VAT.",
    h1: "Websites for roofers",
    intro: [
      "In Cornwall and Devon roofing work comes in waves. A winter gale brings a week of slipped slates and leaking valleys, and the rest of the year is re-roofs, flat roofs, chimneys and guttering that people plan and compare. A roofer's website has to catch the first and win the second.",
      "I design roofers' websites from Saltash. The three-page design is free with hosting at £50 a month plus VAT, and the bigger plans add a page for each kind of roof and local SEO.",
    ],
    needsHeading: "What a roofer's website has to do",
    needs: [
      "Roofing has a trust problem that isn't your fault: everyone has heard about the cold caller who found 'loose tiles' and wanted cash. The best answer is the plainest one. Your name, your face, your address, your insurance, your guarantee and lots of photos of roofs you've finished, ideally with the town they're in.",
      "After a storm, people search on their phones and ring whoever looks established and answers. Your number at the top of every page, a line saying whether you take urgent repairs, and a way to send a photo of the damage are what turn that search into a call.",
    ],
    features: [
      {
        title: "A gallery sorted by job type",
        body: "Slate, tile, flat roofs, lead work, chimneys, fascias and guttering. Someone wanting a flat roof replaced wants to see flat roofs, not a mixed scroll of everything.",
      },
      {
        title: "Pages for the roofs you want more of",
        body: "A page for flat roofs that explains the materials you use, felt, EPDM rubber or GRP fibreglass, and a page for re-roofs, will rank for those jobs in a way a single 'roofing services' page won't.",
      },
      {
        title: "Memberships and guarantees",
        body: "If you belong to a trade body such as the NFRC, or are registered with a scheme like Competent Roofer, show it and link to it. If you guarantee your work, say for how long.",
      },
      {
        title: "A photo upload on the enquiry form",
        body: "A picture of the damage, from the ground or the loft, lets you price a small repair without a wasted trip up the A38.",
      },
    ],
    searchesIntro: "Roofing searches mix urgent and planned work. Examples of what local customers type:",
    searches: [
      "roofer Saltash",
      "roof repair Plymouth",
      "flat roof replacement Liskeard",
      "emergency roof repair Cornwall",
      "chimney repair Tavistock",
      "guttering Torpoint",
      "roofers near me",
    ],
    searchesNote:
      "Urgent searches lean heavily on the map results, so your Google Business Profile and its reviews do much of the work there. Planned work like flat roofs and re-roofs is where your own pages can rank.",
    plan: {
      slug: "growth",
      why: "Growth gives you five pages for your main kinds of roofing, a gallery, local SEO, a managed Google Business Profile, and click-to-call and WhatsApp for storm weeks.",
    },
    altPlan: {
      slug: "starter",
      why: "If most of your work comes through builders and you want a smart site for them to check you on, Starter gives you three pages, a contact form and basic SEO for £149 to set up and £69 a month plus VAT.",
    },
    questions: [
      {
        q: "I get most work from builders. Is a website worth it?",
        a: "Builders vet subcontractors too, and a site with your finished roofs on it does that job for you. It also gives you a way to take work direct from homeowners, so you're not relying on one or two firms.",
      },
      {
        q: "Can I update the gallery myself?",
        a: "Send me the photos and I'll add them; small changes are £25 plus VAT on the free plan. On Dominate, monthly updates are part of the plan.",
      },
      {
        q: "Will you write the pages about flat roofs and so on?",
        a: "On Dominate the copywriting is included. On the other plans I'll shape and tidy what you send, so it helps if you tell me in your own words how you do each job.",
      },
    ],
    updated: "2026-11-26",
  },
  {
    slug: "builders",
    name: "Builders",
    singular: "builder",
    formLabel: "Builder",
    cardLine: "Extensions, conversions and renovations, shown project by project.",
    metaTitle: "Websites for Builders in Cornwall and Devon",
    metaDescription:
      "What a builder's website needs: project pages with photos, the work you want more of, and the towns you build in. Design free, hosting £50/mo + VAT.",
    h1: "Websites for builders",
    intro: [
      "Nobody hires a builder for an extension after one look at a website. They read, they compare, they ask around and they come back to your site two or three times before they ring. That makes a builder's website less about grabbing a call and more about showing, project by project, what you've done and how you work.",
      "I design builders' websites from Saltash for firms across Cornwall and Devon. The three-page design is free with hosting at £50 a month plus VAT, and the bigger plans have room for project pages and local SEO.",
    ],
    needsHeading: "What a builder's website has to do",
    needs: [
      "Say what you actually build. 'General builder' tells a homeowner nothing about whether you do the kind of extension they're planning. If most of your work is extensions, loft and garage conversions and renovations, those words belong in your headings, each with its own page.",
      "Then show it. Projects with a few photos, the town, roughly how long it took and what was involved are the strongest thing a builder's site can have, far stronger than a list of services. A homeowner planning a kitchen extension in Plympton wants to see one you built nearby.",
    ],
    features: [
      {
        title: "Project pages, not just a gallery",
        body: "Before and after photos with a short write-up: what the client wanted, what you built, anything awkward about the site. It answers the questions people would otherwise ring to ask.",
      },
      {
        title: "How you work, start to finish",
        body: "Site visit, quote, planning and building control if needed, start date, how you handle changes, and how you leave the site. A clear process page puts people at ease before they've met you.",
      },
      {
        title: "Memberships, insurance and guarantees",
        body: "If you're a member of the Federation of Master Builders or TrustMark registered, show it with a link to your listing. Say what insurance you carry and what guarantee you give.",
      },
      {
        title: "An enquiry form for planned work",
        body: "Type of job, rough budget, when they'd like to start and whether they have drawings yet. You'll know which enquiries to visit first.",
      },
    ],
    searchesIntro: "Building searches are slower and more specific. Examples of what people type:",
    searches: [
      "builder Saltash",
      "house extension Plymouth",
      "loft conversion Plymouth",
      "garage conversion Liskeard",
      "renovation builder Truro",
      "kitchen extension cost Cornwall",
      "local builders near me",
    ],
    searchesNote:
      "Cost questions like 'kitchen extension cost Cornwall' are often answered by AI summaries now, which quote pages that give real figures. A page that explains what drives the price of your kind of work, honestly, is one of the few ways to be the source they quote.",
    plan: {
      slug: "dominate",
      why: "Dominate suits a builder who wants a page for every kind of project and every case study: unlimited pages, the writing done for you, monthly updates as projects finish, local SEO across several towns and Google Ads if you want them.",
    },
    altPlan: {
      slug: "growth",
      why: "If you have three or four kinds of work and a good set of photos, Growth's five pages, gallery, local SEO and managed Google Business Profile cover it for £99 a month plus VAT.",
    },
    questions: [
      {
        q: "I've got hundreds of photos. Can you use them?",
        a: "Yes. Send them over and I'll pick the strongest for each project. Phone photos are fine if they're sharp; a few of the same room before and after are worth more than dozens of random shots.",
      },
      {
        q: "Should I put prices on my website?",
        a: "Exact prices rarely work for building, but a range for the jobs you do most, and what pushes a job to the top or bottom of it, helps people decide whether to ring. It's also the kind of passage search engines and AI answers quote.",
      },
      {
        q: "Can the site cover all the towns I build in?",
        a: "Yes. Dominate includes multi-town local SEO, so the places you work get their own mentions and, where there's enough to say, their own pages.",
      },
    ],
    updated: "2026-11-26",
  },
  {
    slug: "cafes",
    name: "Cafés",
    singular: "café",
    formLabel: "Café",
    cardLine: "Opening hours that match Google, and a menu people can read.",
    metaTitle: "Websites for Cafés in Cornwall and Devon",
    metaDescription:
      "What a café's website needs: opening hours that match Google, a menu as text not a PDF, directions and your Instagram. Design free, hosting £50/mo + VAT.",
    h1: "Websites for cafés",
    intro: [
      "A café's customers mostly want three things from its website: are you open, what's on the menu, and how do I get there. Visitors to Looe, Newquay or Wadebridge ask those questions on their phones, often from the car park or the beach, and pick whoever answers fastest.",
      "I design café websites from Saltash for independents across Cornwall and Devon. The three-page design is free with hosting at £50 a month plus VAT, and there's a plan that adds your social media for £89 a month plus VAT altogether.",
    ],
    needsHeading: "What a café's website has to do",
    needs: [
      "Opening hours come first, and they have to match your Google Business Profile exactly, including winter hours and bank holidays. Google cross-checks the two, and a customer who turns up to a closed door because your site said 'open till 5' won't trust either again.",
      "The menu should be on the page as text, not a photo of a printed menu or a PDF. Text loads quickly on a weak signal, can be read without pinching and zooming, and can be read by Google, so a search for 'vegan breakfast Looe' can find your vegan breakfast.",
    ],
    features: [
      {
        title: "Hours, address and a map on the first screen",
        body: "With seasonal hours written out, so nobody has to guess whether you're open in February.",
      },
      {
        title: "A menu as text, with dietary notes",
        body: "Vegetarian, vegan and gluten-free marked clearly, prices included, and a line on how to ask about allergens.",
      },
      {
        title: "Photos of your food and your room",
        body: "People choose a café on how it looks. Real photos of your counter, your tables and your best plates beat anything from a stock library.",
      },
      {
        title: "Your Instagram, linked and kept current",
        body: "If your specials go on Instagram, link to it from the site. If keeping it going is the problem, the website and social media plan writes and schedules three posts a week from the photos you send.",
      },
      {
        title: "Dogs, children, accessibility, parking",
        body: "The questions people ring to ask. One short section answers them all.",
      },
    ],
    searchesIntro:
      "Café searches are often made close by, on a phone, and many are answered on Google Maps. Examples:",
    searches: [
      "café Saltash",
      "breakfast Looe",
      "coffee near me",
      "dog friendly café Wadebridge",
      "brunch Plymouth Barbican",
      "vegan café Truro",
      "cream tea Looe",
    ],
    searchesNote:
      "Most of these are decided on Google Maps, by your Business Profile, its photos and reviews, and whether you're open at the time. The website backs the profile up and answers the questions the profile can't, such as the full menu.",
    plan: {
      slug: "bundle",
      why: "The website and social media plan suits most cafés: the free three-page design, hosted, plus three posts a week on your Facebook and Instagram, written, designed and scheduled from the photos and notes you send. It's £89 a month plus VAT altogether, month to month.",
    },
    altPlan: {
      slug: "free",
      why: "If you already handle your own social media, the free design on its own gives you a home page with your hours and menu, an about page and a contact page for £50 a month plus VAT.",
    },
    questions: [
      {
        q: "Can I change the menu myself?",
        a: "On the free plan, send me the changes and a small one is £25 plus VAT. If your menu changes every week, it's better to keep a core menu on the site and put the specials on Instagram, which the site links to.",
      },
      {
        q: "Should I display my food hygiene rating?",
        a: "In England you don't have to display it online, but if it's good, it's worth showing with a link to your listing on the Food Standards Agency's ratings site.",
      },
      {
        q: "Can people book a table through the site?",
        a: "If you already use a booking service, the site can link to it from every page. A booking system built into the site is a bigger job and is quoted separately.",
      },
    ],
    updated: "2026-11-26",
  },
  {
    slug: "salons",
    name: "Hair and beauty salons",
    singular: "salon",
    formLabel: "Hair or beauty salon",
    cardLine: "A price list, a booking button and your work on show.",
    metaTitle: "Websites for Hair and Beauty Salons in Cornwall and Devon",
    metaDescription:
      "What a salon's website needs: a clear price list, a booking button that goes to your booking system, and your work on show. Design free, hosting £50/mo + VAT.",
    h1: "Websites for hair and beauty salons",
    intro: [
      "A salon's website has one job above the rest: get someone from 'I need a cut' to a booked appointment with as few taps as possible. Most clients look at your prices and your work, then want a button that books them in.",
      "I design salon websites from Saltash for hairdressers, barbers, nail and beauty salons across Cornwall and Devon. The three-page design is free with hosting at £50 a month plus VAT, and there's a plan that adds your social media for £89 a month plus VAT altogether.",
    ],
    needsHeading: "What a salon's website has to do",
    needs: [
      "Prices are the first thing new clients look for, and the thing most salon sites hide. A clear price list, with 'from' prices where length or time changes the cost, saves you the phone calls and the awkward conversations at the till.",
      "If you already take bookings online through a booking app, the site's job is to send people there, with a 'Book now' button on every page. Clients book with whoever makes it easy. If you take bookings by phone, the number goes at the top and rings when it's tapped.",
    ],
    features: [
      {
        title: "A price list people can read on a phone",
        body: "Grouped by service, with how long each takes and a note on what changes the price.",
      },
      {
        title: "A booking button on every page",
        body: "Linking to the booking system you already use, so there's nothing new for you or your clients to learn.",
      },
      {
        title: "Your work, and your team",
        body: "Photos of real cuts, colours, nails or brows, and the people who do them. Clients choose a stylist as much as a salon.",
      },
      {
        title: "Your policies in plain words",
        body: "Patch tests for colour and tints, deposits and cancellations. Saying them up front saves a difficult conversation later.",
      },
    ],
    searchesIntro: "Salon searches are local and specific. Examples of what clients type:",
    searches: [
      "hairdresser Saltash",
      "barber Plymouth",
      "nail salon Liskeard",
      "balayage Truro",
      "lash lift Plymouth",
      "beauty salon near me",
      "mens haircut Torpoint",
    ],
    searchesNote:
      "Treatment-and-town searches like 'balayage Truro' are where a page on your own site helps. 'Near me' searches lean on your Google Business Profile, its photos and its reviews.",
    plan: {
      slug: "bundle",
      why: "The website and social media plan suits most salons: the free three-page design, hosted, plus three posts a week on your Facebook and Instagram made from the photos of your work you send. £89 a month plus VAT altogether, month to month.",
    },
    altPlan: {
      slug: "starter",
      why: "If you want a full services page listing every treatment, a contact form and basic SEO, Starter is £149 to set up and £69 a month plus VAT, rolling monthly. Growth, at £99 a month plus VAT, gives each main treatment its own page.",
    },
    questions: [
      {
        q: "Can the site take bookings itself?",
        a: "The simplest and most reliable way is a button to the booking system you already use. A booking system built into the site is a bigger job and is quoted separately.",
      },
      {
        q: "Should I put prices on the website?",
        a: "Yes. New clients look for them first, and a 'from' price is fine where the cost depends on hair length or time. A clear price list also saves you phone calls.",
      },
      {
        q: "I work alone from home. Is it still worth it?",
        a: "Yes, and you can keep your address private: the site can show the area you work in rather than your street, and your Google Business Profile can be set up the same way.",
      },
    ],
    updated: "2026-11-26",
  },
];

export function findTradePage(slug: string): TradePage | undefined {
  return tradePages.find((t) => t.slug === slug);
}
