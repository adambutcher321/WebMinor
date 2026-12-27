import type { Service } from "@/types";
import { WEBSITE_REVIEW_OFFER } from "@/data/offers";

/* Fix brief 7.2: the four pages used to be one page written four times —
   an intro, "What's included", exactly six bullets, the same form. Each now
   runs to the length its subject needs, names real places, and only claims
   what the pricing page already commits to. */

export const services: Service[] = [
  {
    slug: "web-design-for-trades",
    name: "Web design",
    shortDescription:
      "A three-page website, designed in Saltash, for £50 a month + VAT. No design fee, and you see the home page first.",
    body: [
      "I design your home page first and send it to you as a private link, so you can see it before you pay for it. If it isn't for you, you've paid nothing. The contact and about pages follow, and the site is usually live within seven working days of me getting your words and photos.",
      "There's no design fee because you stay for the hosting: £50 a month plus VAT, which covers the server and the security certificate. That only works for me if the site is good enough that you want to keep it, which is a useful thing for a web designer to be stuck with.",
      "It's built for the phone first, because that's where someone in Torpoint with a leaking tap is looking. Your number sits at the top of every page and rings when it's tapped.",
    ],
    included: {
      heading: "On the three pages",
      items: [
        "A home page that says what you do, where you do it and how to get hold of you",
        "A contact page with your number, your email and the towns you cover",
        "An about page, so people know who's turning up",
      ],
    },
    steps: [
      {
        title: "Ring or send a message",
        body: "Call 01752 845258 or use the contact form. You speak to the person who will design and build the site.",
      },
      {
        title: "Send your words and photos",
        body: "What you do, where you work, how people reach you, and pictures of your work. The seven working days count from here.",
      },
      {
        title: "See your home page first",
        body: "Designed around your business: your colours, your images, and a video or a still picture at the top. It's sent to you as a private link, so you can see where it's heading before the rest is built.",
      },
      {
        title: "The contact and about pages follow",
        body: "The site is usually live within seven working days of me getting your words and photos, and it's £50 a month + VAT from there.",
      },
    ],
    questions: [
      {
        q: "What do I get?",
        a: "Three pages: a home page, a contact page and an about page. They're designed from scratch the way you want them, in your colours, with your images, and with a video or a still picture at the top of the home page. There's no design or set-up fee on this plan.",
      },
      {
        q: "What will I pay?",
        a: "£50 a month plus VAT for hosting, which covers the server and the SSL certificate. You also pay for your domain name. Changes after the site is live are £25 + VAT for a small one, such as new wording or a photo swap, and £50 an hour + VAT for anything bigger, quoted before we start.",
      },
      {
        q: "What isn't included?",
        a: "SEO, extra pages and Google Ads. Basic SEO starts on Starter, at £149 + VAT to set up and £69 a month + VAT; more pages start on Growth and Google Ads on Dominate. Changes after launch are charged too, from £25 + VAT. Online shops are quoted per job, because forty products and four thousand are different builds.",
      },
      {
        q: "Why is there no design fee?",
        a: "Because you stay for the hosting. The £50 a month is where I earn my keep, so it only works if the site is good enough that you want to keep it.",
      },
      {
        q: "What happens if I want to leave?",
        a: "Give 30 days' notice. The site stays with me, because the hosting is what pays for the design.",
      },
      {
        q: "Who is it for?",
        a: "Local businesses in Cornwall and Devon: trades, shops, cafés, salons and anyone else whose customers are nearby. I'm in Saltash and cover Saltash, Plymouth, Torpoint, Callington, Liskeard, Tavistock, Truro, Looe, Newquay and Wadebridge.",
      },
    ],
    price: "£50 a month + VAT, no design fee",
    planNote:
      "Want basic SEO and a contact form from the start? Starter is £149 to set up and £69 a month + VAT, rolling monthly. More than three pages starts on Growth.",
    offer: {
      ...WEBSITE_REVIEW_OFFER,
      heading: "How’s your current site doing?",
      lede: "Type in your address for a free score and the three things I’d fix first. No website yet? Ring 01752 845258 and I’ll start with your home page.",
    },
    icon: "Monitor",
  },
  {
    slug: "local-seo",
    name: "Local SEO",
    shortDescription:
      "Turning up when someone in Saltash, Liskeard or Plymouth searches for what you do.",
    body: [
      "Search for an electrician in Callington and Google shows three businesses on a map before it shows a single website. Local SEO is the work of getting into those three, and onto the first page underneath them, for the towns you actually cover.",
      "Google says it ranks local results on three things: relevance, distance and prominence. Relevance is how well your profile and your website match what was searched. Distance is how far you are from the person searching, which nobody can change. Prominence is how well known you are, which Google reads from your reviews, from other sites that mention you and from your own website's standing in search. Local SEO works on the first and third, and is honest about the second.",
      "Most of it is unglamorous: making sure your name, address and number are written the same way everywhere Google looks, giving each service and each town its own page, choosing the right categories on your Google profile, and asking customers for reviews, politely and often.",
      "The same groundwork now decides whether AI answers mention you. Google's AI Overviews, AI Mode and the Ask Maps chat in Google Maps, along with ChatGPT and other assistants, build their local answers from Business Profiles, reviews, directories and websites that state plainly what a business does and where. A site that says 'emergency call-outs in Saltash and Torpoint, evenings and weekends' gives them something to quote. One that says 'quality service across the region' doesn't.",
      "It takes months rather than weeks, which is why Growth has a three-month minimum. Every month you get a short report in plain English: where you rank for the searches that matter, and what changed.",
    ],
    included: {
      heading: "Every month",
      items: [
        "Where you rank for your trade in each town you cover, checked the way a customer searches",
        "Service and town pages written for the searches people actually make",
        "Your Google Business Profile kept accurate: hours, services, photos and replies to reviews",
        "A report on one page, with no jargon in it",
      ],
    },
    steps: [
      {
        title: "See where you stand",
        body: "We search for your main services in each town you cover, the way a customer would, and note where you appear on the map and in the results. We also check your Google Business Profile, your website and the directories that list you, so we know what Google is reading.",
      },
      {
        title: "Make every listing agree",
        body: "Your business name, address, phone number and hours written identically on your website, your Business Profile and the directories. Small differences, such as an old number on a directory or 'Rd' in one place and 'Road' in another, make it harder for Google to be sure they're all you.",
      },
      {
        title: "Give each service and town its own page",
        body: "A page for boiler repairs and a page for bathroom fitting will rank where one 'Services' page won't. Towns get named where you genuinely work, with something real to say about each, not a hundred copies with the name swapped, which Google treats as spam.",
      },
      {
        title: "Set up the Business Profile properly",
        body: "The right main category, the extra categories that fit, your services listed, your service area, accurate hours including holidays, and photos of real work. If the profile isn't verified yet, we'll see it through verification.",
      },
      {
        title: "Ask for reviews the right way",
        body: "A short link and a habit of sending it to every customer once the job's done. No discounts for reviews, no asking customers to name a member of staff, and no reviews from family: those break Google's rules and, since April 2025, UK consumer law.",
      },
      {
        title: "Report and adjust each month",
        body: "Where you rank, what changed and what we're doing next, on one page. If a page isn't working after a few months, it gets rewritten.",
      },
    ],
    questions: [
      {
        q: "How long does local SEO take to work in Cornwall?",
        a: "Usually a few months before rankings move, and longer in Plymouth or Truro than in Callington or Looe, because more businesses compete there. A newly verified Business Profile can start bringing calls sooner. That's why Growth has a three-month minimum and rolls monthly after that.",
      },
      {
        q: "Can you guarantee I'll be in the top three on the map?",
        a: "No, and be wary of anyone who does. Distance from the person searching is one of the things Google ranks on, so a firm in Saltash will rarely top the map for someone searching from the middle of Plymouth, however good its profile. What we can do is make sure you show wherever you reasonably should, and tell you plainly each month where that is.",
      },
      {
        q: "I work from home. Do I need a public address?",
        a: "No. A business that visits its customers can run its Business Profile as a service-area business, with the address hidden and the towns it covers listed instead. Google still needs to verify you, usually by phone, email or a short video.",
      },
      {
        q: "Does local SEO help with ChatGPT and Google's AI answers?",
        a: "Yes, because they draw on the same sources: your Business Profile, your reviews, directories and websites that state facts plainly. There's no separate trick for AI. Pages that say exactly what you do, where and for how much are the ones they quote.",
      },
      {
        q: "What does it cost?",
        a: "Local SEO is part of Growth: £299 to set up and £99 a month + VAT, which also covers a five-page website and your Google Business Profile. Three months minimum, then rolling monthly with 30 days' notice. If you only want the Business Profile sorted, ring 01752 845258 and we'll price that on its own.",
      },
    ],
    price: "Part of Growth, £99 a month + VAT",
    planNote:
      "Local SEO is part of Growth: £299 to set up and £99 a month + VAT. Three months minimum, then rolling monthly.",
    offer: {
      ...WEBSITE_REVIEW_OFFER,
      heading: "Is your site ready to rank?",
      lede: "The free health check reads your pages the way Google does: titles, headings, descriptions, sitemap, links and speed. You get a score and the fixes that matter most.",
    },
    icon: "Search",
  },
  {
    slug: "google-business-profile",
    name: "Google Business Profile set-up",
    shortDescription:
      "The listing that shows on Google Maps, set up properly and kept that way.",
    body: [
      "Search for a plumber in Saltash and, before any website appears, Google shows a map with three businesses on it: their hours, their reviews, and a button that rings them. That's the Google Business Profile. It costs nothing to have, and for plenty of people it's the only part of Google they look at before they ring.",
      "It's easy to get subtly wrong. Pick the wrong main category and you won't show for your own trade. Share an address with another business, as we do with PrintMinor, and Google can suspend the pair of you as duplicates. Verification can mean a phone call, a postcard or a short video of your signage and tools, and it can take the best part of a week.",
      "We claim or create the listing, see it through verification, choose the categories, write the description, add your services and the towns you cover, and put up photos of real work. Then we set up a short link your customers can use to leave a review, which is what fills the listing out over time.",
    ],
    price: "Part of Growth, £99 a month + VAT",
    planNote:
      "Included in Growth, £99 a month + VAT. If the profile is all you need, ring 01752 845258 and we'll price it on its own.",
    offer: {
      ...WEBSITE_REVIEW_OFFER,
      heading: "Does your website back up your listing?",
      lede: "Google weighs your website alongside your profile. The free check shows whether your site tells Google your business details, loads fast on a phone and makes you easy to ring.",
    },
    icon: "MapPin",
  },
  {
    slug: "lead-generation-ppc",
    name: "Google Ads",
    shortDescription:
      "Paid adverts at the top of Google, shown only to people in the towns you cover.",
    body: [
      "SEO takes months. Google Ads can put you at the top of the page within days, and you pay only when someone clicks. The catch is how easy it is to pay for the wrong clicks: clicks from people 50 miles away or searching for something you don't do.",
      "So the area comes first. Your ads show to people in Saltash, Torpoint, Plymouth or wherever you work, and nowhere else. We block the searches that waste money, send each click to a page about that one service, and count the enquiries that come from it, so you can see what each one cost.",
      "You agree the monthly budget before a penny is spent. The ad spend is separate from our fee, and you can turn it down whenever you like.",
    ],
    included: {
      heading: "Every month",
      items: [
        "Your area and budget, agreed before anything goes live",
        "The list of wasted searches, blocked and kept up to date",
        "A landing page for each service you advertise",
        "A cost per enquiry, not just a count of clicks",
      ],
    },
    price: "Part of Dominate, £199 a month + VAT",
    planNote:
      "Google Ads management is part of Dominate: £499 to set up and £199 a month + VAT, plus the ad spend you agree. Three months minimum, then rolling monthly.",
    offer: {
      ...WEBSITE_REVIEW_OFFER,
      heading: "Is your site worth paying to send people to?",
      lede: "Ads send people to your website. If it’s slow or hard to ring you from, you pay for clicks that go nowhere. Check it free before spending a penny.",
    },
    icon: "TrendingUp",
  },
];
