export interface BlogPostData {
  slug: string;
  title: string;
  /** Shorter title for search results when `title` runs past ~50 characters. */
  metaTitle?: string;
  excerpt: string;
  /** The day it went up, YYYY-MM-DD. Never backdated. */
  date: string;
  /** The day the content last changed, when that differs from `date`. */
  updated?: string;
  readingTime: string;
  content: string;
}

/* Newest first. Two posts can share a day (October's and November's round-ups
   both went up on 26 November 2026, because October's was late), so the array
   order breaks the tie: whichever is listed first here shows first. */
const ARCHIVE: BlogPostData[] = [
  {
    slug: "google-changes-local-businesses-november-2026",
    title: "What changed on Google for local businesses in November 2026",
    metaTitle: "Google changes for local businesses: Nov 2026",
    excerpt:
      "A core update ran from 10 to 24 November, Ask Maps reached the UK and Search Console now counts AI impressions. What each means for a local business.",
    date: "2026-11-26",
    readingTime: "5 min read",
    content: `<p>November's big change was a core update, which Google finished two days before I wrote this. Ask Maps also reached the UK, Search Console has a report on AI answers that's worth understanding before you rely on it, and Google's rules on reviews and the UK's consumer law now line up. As usual, I've said which of these Google has confirmed and which have only been reported, and linked the source for each.</p>

<h2>A core update ran from 10 to 24 November</h2>

<p>Google started its November core update on 10 November and said on 24 November that it had finished, just inside the two weeks it gave at the start. <a href="https://www.searchenginejournal.com/google-november-2026-core-update-complete/598751/">Search Engine Journal reported the completion</a>, and the dates are on Google's own <a href="https://status.search.google.com/">Search Status Dashboard</a>. Some consultants saw the biggest movement around 13 and 14 November.</p>

<p>A core update isn't aimed at spam or at any one kind of site. It's a change to how Google ranks everything, so positions move both ways, and there's nothing to "fix" in the way there is after a spam update. Google has also said a December core update is coming, <a href="https://maccus.fr/en/google-core-update-december-2026/">according to reports from the week the November one finished</a>, but it hasn't given a date.</p>

<p>If your enquiries or Search Console clicks changed in the second half of November, compare the days before 10 November with the days after 24 November rather than with the rollout itself, and expect another shuffle when December's update lands.</p>

<h2>Ask Maps has reached the UK</h2>

<p>On 16 November Google announced that Ask Maps, the Gemini chat inside Google Maps, is coming to more than 30 European countries, the UK among them. <a href="https://gagadget.com/en/734517-googles-ask-maps-reaches-the-uk-but-without-the-calling-feature/">UK users get trip planning and search across their saved places</a>. The American features for finding appointments and having the AI ring a business for you aren't included. It's arriving in stages, so plenty of people won't have it yet.</p>

<p>Ask Maps builds its answers from Business Profiles, reviews and websites, and <a href="https://www.leannewong.co/google-ai-features-local-seo-gbp/">links to the sources it used</a>. Someone asking for a plumber in Saltash who does weekend call-outs gets an answer put together from what's written about each plumber. If your profile and your website don't say you work weekends, it has nothing to go on.</p>

<h2>Search Console counts AI impressions, not clicks</h2>

<p>Search Console now has a Generative AI report. It launched in June, first for some UK sites, and <a href="https://www.quattr.com/blog/search-console-generative-ai-report">several guides say it has been available everywhere since 31 August</a>. It shows how often your pages appeared in AI Overviews and AI Mode.</p>

<p>It doesn't show clicks, and AI Mode isn't separated from AI Overviews. <a href="https://crawlraven.com/blog/gsc-ai-performance-reports">Clicks from AI Mode are counted in the ordinary Web totals</a> of the usual Performance report. So the report tells you whether Google's AI is showing you, not whether it's bringing you work. Count calls and enquiries alongside it, and ask new customers how they found you.</p>

<h2>Reviews: Google's rules and UK law now say the same thing</h2>

<p>Google tightened its review rules in April. You can still ask customers for reviews, but you can't ask them to name a member of staff, and you can't give staff review targets. <a href="https://launchcodex.com/blog/seo-geo-ai/google-business-profile-review-policy-update/">The penalties</a> now include pausing new reviews, hiding existing ones and a public warning on your profile.</p>

<p>UK law covers the same ground through the Digital Markets, Competition and Consumers Act: no fake reviews, no staff reviews passed off as customers', and no rewards for reviews without saying so. The Competition and Markets Authority opened its first five fake-review investigations in March. <a href="https://www.tlt.com/insights-and-events/insight/cma-steps-up-its-crackdown-on-fake-and-misleading-reviews">One of them is into a meal company alleged to have offered discounts for five-star reviews</a>, and the CMA has said it will update on all five this winter. It can fine a business up to 10% of its worldwide turnover without going to court.</p>

<p>One honest process covers both. Ask every customer, the same way, with the review link from your Business Profile, and don't offer anything in return.</p>

<h2>What I'd do before Christmas</h2>

<p>Write down the dates 10 to 24 November, so you don't blame the wrong thing for a change in December. Set your Christmas opening hours on your Business Profile: in Whitespark's survey of local search specialists, <a href="https://whitespark.ca/local-search-ranking-factors/">being open at the time of the search</a> ranks among the biggest factors in who appears on the map. Ask your last few customers for a review. The <a href="/free-website-review">free website check</a> will show whether your site tells Google the same things your profile does, and if you'd like me to look at the profile too, ring me on <a href="tel:01752845258">01752 845258</a>.</p>`,
  },
  {
    slug: "google-changes-local-businesses-october-2026",
    title: "What changed on Google for local businesses in October 2026",
    metaTitle: "Google changes for local businesses: Oct 2026",
    excerpt:
      "The spam update finished, Google tested ID checks for Business Profiles, paused reviews on some listings and changed links in AI Mode.",
    date: "2026-11-26",
    readingTime: "5 min read",
    content: `<p>This one is late: I'm writing it in the last week of November. October was quieter than September. One update finished, Google tested a new check on who owns a Business Profile, some owners found their reviews paused, and the UK's consumer watchdog issued its first fine under the law that now covers fake reviews. I've said which of these Google has confirmed and which have only been reported, and linked the source for each.</p>

<h2>The September spam update finished on 8 October</h2>

<p>The spam update that started on 24 September finished on 8 October, according to Google's <a href="https://status.search.google.com/">Search Status Dashboard</a>. At just under fourteen days it was the longest spam update of the year. Google called it a normal spam update with no new spam policies, and told <a href="https://www.seroundtable.com/google-september-2026-spam-update-done-42235.html">Search Engine Roundtable</a> it wasn't aimed at link spam.</p>

<p>If your visits from Google dropped in the last week of September or the first week of October, this is the likeliest reason, though not the only possible one. Google's guidance is that a site hit by a spam update recovers <a href="https://keywordseverywhere.com/news/google-algorithm-updates/september-2026-spam-update/">over a period of months</a> after it stops breaking the rules. Waiting for the next update doesn't do it.</p>

<h2>Google is testing ID checks for Business Profiles</h2>

<p>On 20 October Search Engine Roundtable reported Google testing a new way to verify a Business Profile: uploading a photo of a government ID. <a href="https://khatootech.com/google-business-profile-changes-october-2026/">Khatoo Tech summarised it</a> with the month's other profile changes. It's a test, so not everyone is offered it. It joins September's photo-of-your-sign test and the short video that many new listings are now asked for.</p>

<p>Changing your business name, address, categories or owner can also trigger <a href="https://www.jxtgroup.com/google-business-profile-verification-in-2026-new-warnings-video-requirements-how-to-stay-compliant/">a fresh verification</a>. If you have a few of those to change, do them together rather than one a week.</p>

<h2>Some profiles had reviews removed and new ones paused</h2>

<p>Through September and October, business owners shared notices from Google saying it had found an unusual surge of fake reviews on their profile, removed them, and paused new reviews for a while. <a href="https://khatootech.com/google-business-profile-changes-october-2026/">Khatoo Tech collected examples</a>. This sits on top of rules Google tightened in April: you can ask customers for reviews, but not ask them to name a member of staff, and not set staff targets. <a href="https://launchcodex.com/blog/seo-geo-ai/google-business-profile-review-policy-update/">The penalties</a> include a public warning on your profile.</p>

<p>The safe way is the dull one. Ask each customer once, with your review link, when the job's done, and let reviews arrive at the pace the work does. A dozen in one afternoon is the kind of pattern these notices describe.</p>

<h2>AI Mode changed how it shows links</h2>

<p>Google changed how links appear in AI Overviews and AI Mode in October, adding <a href="https://latitude60.net/news/google-ai-mode-link-carousels-local-businesses/">carousels of source links in AI Mode</a>. There's <a href="https://aiwiz.uk/blog/ai-overviews-links-ai-mode-clicks/">no data yet on whether this sends more visits</a> to the sites it cites. For a local business the useful point is that the links go to websites. An AI answer about a café in Looe with outdoor seating can only link to yours if your site says you have outdoor seating.</p>

<h2>The first fine under the UK's new consumer law</h2>

<p>The Digital Markets, Competition and Consumers Act lets the Competition and Markets Authority fine a business directly, up to 10% of its worldwide turnover, and fake reviews and undisclosed rewards for reviews are among the things it covers. <a href="https://change-allies.com/insights/cma-enforcement-dmcc-open-investigations-oct2026/">A round-up published in October</a> counted about fifteen open investigations under the Act and its first fine: £473,000 to Euro Car Parks, for not answering the CMA's information notices rather than for anything to do with reviews. The CMA's five fake-review investigations, opened in March, are <a href="https://www.tlt.com/insights-and-events/insight/cma-steps-up-its-crackdown-on-fake-and-misleading-reviews">due an update this winter</a>.</p>

<p>None of this is aimed at small firms in Cornwall, but the law applies to everyone. A discount for a five-star review, or reviews from family and staff, is now a legal risk as well as a Google one.</p>

<h2>What I'd do now</h2>

<p>If Google visits dipped in late September, look at which pages lost them before you change anything. Read any notice Google has sent about your profile's reviews. Make a list of the details you might change on the profile and do them in one go. And check that your website describes what you do today, because AI answers now link to it. The <a href="/free-website-review">free website check</a> will show whether your site gives Google the same business details as your profile, and you can ring me on <a href="tel:01752845258">01752 845258</a> if you'd like me to look at the profile itself.</p>`,
  },
  {
    slug: "google-changes-local-businesses-september-2026",
    title: "What changed on Google for local businesses in September 2026",
    metaTitle: "Google changes for local businesses: Sept 2026",
    excerpt:
      "Six September changes for local businesses on Google: suggested edits, posts, Maps reviews, AI listing summaries, photo verification and a spam update.",
    date: "2026-10-02",
    readingTime: "4 min read",
    content: `<p>Google changes something most weeks, and most of it doesn't matter to a plumber in Plymouth or a café in Looe. September had six changes that do. Some are official policy, some are tests and one has only been spotted by people who watch Google closely, so I've said which is which and linked the source for each.</p>

<h2>You have four days to answer a suggested edit</h2>

<p>Anyone can suggest a change to your Google Business Profile: new opening hours, a different phone number, a closed sign. Google updated its help pages in September to say that once you're notified, you have four days to accept or reject the suggestion. If you don't, Google may publish it anyway, particularly if it finds something online that seems to back it up. <a href="https://www.seroundtable.com/google-business-profiles-4-days-42139.html">Search Engine Roundtable covered the change</a>.</p>

<p>In practice that means reading the emails Google sends about your profile, not leaving them for the end of the month. It also means keeping your website's hours and phone number the same as your profile's, since your website is one of the places Google checks.</p>

<h2>Posts can't carry contact details Google hasn't verified</h2>

<p>Google's <a href="https://support.google.com/business/answer/7342169">rules for posts on your profile</a> now say that posts with unverified phone numbers, email addresses or social media handles may be rejected or removed. If you've been putting a mobile number or a Facebook name in the text of your posts, stop, and use the post's button to send people to your website or to call the number already on your profile.</p>

<h2>Reading all your reviews on Maps now needs a Google account</h2>

<p>Since around 30 September, Google Maps has asked people to sign in before they can read all of a business's reviews, sort them or leave one. Google hasn't announced this; it was <a href="https://www.seroundtable.com/google-maps-account-reviews-42186.html">spotted by several people in the local search industry</a>. Most of your customers will already be signed in on their phone, but it is one more step between a happy customer and a review. Sending them the direct review link from your Business Profile is now worth doing every time.</p>

<h2>Google is testing an AI summary of your listing</h2>

<p>Some searches now show a business's knowledge panel as an AI Overview, with a "Show more" button that opens into a chat. It's a test, <a href="https://www.seroundtable.com/google-local-knowledge-panel-ai-overview-42105.html">reported on 17 September</a>, and the summary draws on what's published about you across the web, old pages included. Search Engine Roundtable found its own summary repeating out-of-date wording from an old company page. If your website still describes a service you stopped offering three years ago, Google's AI may tell people you offer it.</p>

<h2>A new way to verify a profile: a photo of your sign</h2>

<p>Google is <a href="https://www.seroundtable.com/google-business-profiles-business-photo-verification-42019.html">testing verification by photo</a>: one picture showing the whole front of your premises, with the business name on permanent signage. It sits alongside the existing postcard, phone, email and video options. Google hasn't added it to its help pages yet, so not everyone will be offered it. But it says something about what Google wants to see from a business with a physical address, which is a name on the building. A banner tied to the railings doesn't count as permanent.</p>

<h2>A spam update that hit near-identical pages</h2>

<p>Google started a spam update on 24 September and said it would take about two weeks to roll out. Google never says exactly what an update targets, but the people who track rankings <a href="https://www.seroundtable.com/google-september-2026-spam-update-weekend-impact-42174.html">reported</a> big drops for sites built from templated pages, such as one page for every town or phone area code with only the name swapped. If someone sold you a hundred "plumber in [town]" pages that all say the same thing, that's the pattern. One good page about the area you actually cover is worth more than a hundred like that.</p>

<h2>What I'd do this month</h2>

<p>Check your Business Profile for suggested edits, make sure your hours and phone number match your website, take contact details out of your posts, and send your review link to your next few customers. The <a href="/free-website-review">free website check</a> will show whether your site gives Google the same business details as your profile. If you'd like me to look over the profile itself, ring me on <a href="tel:01752845258">01752 845258</a>.</p>`,
  },
  {
    slug: "website-cost-cornwall-devon",
    title: "How much does a website cost in Cornwall and Devon in 2026?",
    metaTitle: "Website costs in Cornwall and Devon (2026)",
    excerpt:
      "What a small business website costs to build and to keep running in 2026: freelancers, agencies, DIY builders and a no-design-fee plan, with every figure sourced.",
    date: "2026-09-27",
    updated: "2026-12-27",
    readingTime: "6 min read",
    content: `<p>A small business website in Cornwall or Devon usually costs somewhere between a few hundred pounds and a few thousand to build, then £5 to £50 a month to keep online. A freelancer typically charges £300 to £3,000 for a site of around five pages, and an agency more. A DIY builder such as Squarespace starts at £12 a month plus VAT, but you build it yourself. A fourth option is a designer who charges no design fee and earns from the hosting instead, which is how my own Essential plan works.</p>

<h2>Where these figures come from</h2>

<p>I couldn't find an independent survey of what UK websites cost, from the Federation of Small Businesses, Which? or anyone else. Every price guide I found was written by someone who sells websites, and this one is too, so I've named each source and linked it for you to check. Where a company publishes its own prices, I've used those. They were checked in September 2026.</p>

<h2>Paying a freelancer or an agency</h2>

<p>ExpertSure, a UK comparison site, puts a <a href="https://www.expertsure.com/uk/web-design/website-design-costs-guide/">standard five to ten page business site</a> at £1,500 to £3,000 from a freelancer and £3,000 to £30,000 or more from an agency, with regional agencies averaging £3,000 to £8,000. Duport's <a href="https://www.duport.co.uk/blog/small-business-website-cost-uk/">2026 guide</a> has a four or five page freelance site at £1,200 to £2,000, plus £100 to £300 a year for maintenance. Closer to home, Cribbar Creative in Cornwall <a href="https://cribbarcreative.co.uk/blog/website-design-cost-cornwall">estimates</a> £300 to £900 for entry-level freelancers, £1,500 to £5,000 for the middle of the market and £5,000 and up for agencies.</p>

<p>The spread is that wide because the price follows the work. More pages cost more, and so does having the designer write your words or build something from scratch rather than adapting a template. An online shop or a booking system adds to it again.</p>

<h2>Building it yourself</h2>

<p>Squarespace's <a href="https://www.squarespace.com/pricing">own pricing</a> is £12 a month for Basic, £17 for Core and £29 for Plus if you pay for a year up front, or £16, £24 and £36 if you pay monthly. Those prices <a href="https://support.squarespace.com/hc/en-us/articles/206951427">exclude VAT</a>. Wix and GoDaddy sell plans in a similar range, and both change their plans often, so check their UK pages before you sign up.</p>

<p>The subscription is the cheap part. The real cost is your time: choosing a template, writing every page, sorting the photos and learning enough about Google to be found. If you enjoy that and your business needs a few simple pages, it's a sound choice.</p>

<h2>The running costs people forget</h2>

<p>A website has costs every year, not only when it's built.</p>

<p><strong>Domain name.</strong> A .co.uk costs registrars £3.90 a year wholesale from <a href="https://registrars.nominet.uk/uk-namespace/managing-account/payments/fee-schedule/">Nominet</a>, and they charge you more. 123-reg sells the <a href="https://www.123-reg.co.uk/domain-names/">first year for £3.99</a> and IONOS for <a href="https://www.ionos.co.uk/domains/co-uk-domain">£1, rising to £10</a>, both plus VAT. The renewal price is the one you'll keep paying, so check it.</p>

<p><strong>Hosting.</strong> GoDaddy's UK shared hosting is <a href="https://www.godaddy.com/resources/uk/smallbusiness/what-website-hosting-costs-in-the-uk">£3.99 to £7.49 a month</a>. Krystal, a UK host, pitches its £19 a month plan (VAT included) at <a href="https://krystal.io/web-hosting">small businesses</a>. Security certificates, the padlock in the address bar, now usually come free with hosting.</p>

<p><strong>Changes.</strong> Unless you can edit the site yourself, whoever built it will charge to change it. New prices, opening hours and photos all count.</p>

<p><strong>Email.</strong> An address at your own domain is usually a separate subscription, which Duport puts at £3 to £10 a month.</p>

<h2>What a website costs with WebMinor</h2>

<p>All my prices are listed on the <a href="/pricing">pricing page</a> and exclude VAT at 20%.</p>

<div style="overflow-x:auto">
<table>
<thead><tr><th>Plan</th><th>To build</th><th>Each month</th><th>What it covers</th></tr></thead>
<tbody>
<tr><td>Essential</td><td>£0</td><td>£50</td><td>Home, about and contact pages, hosting and security certificate</td></tr>
<tr><td>Starter</td><td>£149</td><td>£69</td><td>Three pages, basic SEO, a contact form and support</td></tr>
<tr><td>Growth</td><td>£299</td><td>£99</td><td>Five pages, local SEO and your Google Business Profile</td></tr>
<tr><td>Dominate</td><td>£499</td><td>£199</td><td>As many pages as you need, Google Ads, copywriting and monthly updates</td></tr>
</tbody>
</table>
</div>

<p>On the Essential plan you see your home page as a private link before you pay anything, and the site is usually live within seven working days of me getting your content. The terms are worth knowing before you choose it. The domain name is paid for separately, changes after launch start at £25, and you can cancel with 30 days' notice. The site stays mine for as long as you host it with me, because the hosting is what pays for the design.</p>

<p>That makes Essential the cheapest way to start, but not always the cheapest over time. A year costs £600 plus VAT, and four years £2,400. A £1,500 freelance site with £10 a month of hosting comes to £1,980 over the same four years, and you'd own it. Essential makes sense if paying a lump sum up front is the problem, or if you'd rather someone else looked after the hosting, security and changes. If owning the site outright matters to you, a paid plan or a one-off build fits better.</p>

<h2>Which option suits you</h2>

<p>Build it yourself if you have the time and only need a few simple pages. Pay a freelancer if you want to own the site and have £1,000 to £3,000 to spend. Go to an agency if you need a shop, a booking system or a lot of pages. If the cost up front is what's stopping you, the Essential plan gets you a designed site for £50 a month.</p>

<p>If you're a business in Cornwall or Devon and want a figure for your own site, ring me on <a href="tel:01752845258">01752 845258</a>.</p>`,
  },
  {
    slug: "plumbers-plymouth-local-jobs",
    title: "How Plymouth plumbers get more local jobs from Google",
    metaTitle: "How Plymouth plumbers win local jobs from Google",
    excerpt:
      "If you're a plumber in Plymouth and your phone isn't ringing from Google, you're leaving money on the table. Here's exactly what you need to fix.",
    date: "2026-06-10",
    readingTime: "5 min read",
    content: `<p>If you're a plumber working in and around Plymouth, there's a good chance you're getting most of your work from word-of-mouth, the odd Checkatrade lead, and maybe a few repeat customers. That's fine — until the phone goes quiet.</p>

<p>Every day, people in Plymouth search Google for a plumber. "Plumber Plymouth," "emergency plumber near me," "boiler repair Plymouth" — these are real searches, made by real people, who need someone right now. If your business isn't showing up, someone else's is. And they're getting the call instead of you.</p>

<h2>Why most plumber websites don't work</h2>

<p>A lot of plumbers either don't have a website at all, or they've got one that was built years ago and hasn't been touched since. It might look alright, but it's not doing anything — it's not ranking on Google, it's not converting visitors into calls, and it's certainly not paying for itself.</p>

<p>The problem usually comes down to three things:</p>

<ul>
<li><strong>No local SEO.</strong> The site isn't optimised for Plymouth-specific searches, so Google doesn't know where you work or what you do.</li>
<li><strong>No Google Business Profile.</strong> Or it's set up but not optimised — no photos, no reviews, no posts. It's basically invisible.</li>
<li><strong>No clear call to action.</strong> People land on the site and don't know what to do next. There's no phone number in the header, no contact form, no reason to pick up the phone.</li>
</ul>

<h2>What actually works</h2>

<p>Getting more plumbing jobs from Google isn't complicated, but it does need to be done properly. Here's the approach we'd take:</p>

<ol>
<li><strong>A website built for your area.</strong> Service pages targeting the specific areas you cover — Plymouth, Saltash, Ivybridge, Tavistock. Each page tells Google exactly where you work and what you offer.</li>
<li><strong>A fully optimised Google Business Profile.</strong> Photos of your work, regular posts, and a system for collecting reviews. This is what gets you into the map pack — the three results that show up at the top of local searches.</li>
<li><strong>Proper on-page SEO.</strong> Title tags, meta descriptions, heading structure, schema markup — the technical stuff that tells Google what your site is about.</li>
<li><strong>A site that converts.</strong> Click-to-call buttons, contact forms, trust signals like accreditations and reviews. When someone lands on your site, they should feel confident enough to call you.</li>
</ol>

<h2>The bottom line</h2>

<p>If you're a plumber in Plymouth and you're not getting regular enquiries from your website, something's wrong. It's not that online marketing doesn't work for plumbers — it's that your current setup isn't doing its job.</p>

<p>We design websites for local businesses in Cornwall and Devon, plumbers included, from £50 a month plus VAT with no design fee. If you want to know what's holding your website back, get in touch for a free review.</p>`,
  },
  {
    slug: "electricians-website-guide-2026",
    title: "5 things every South West electrician's website needs in 2026",
    metaTitle: "What an electrician's website needs in 2026",
    excerpt:
      "Your website is your shopfront. If it's not doing these five things, it's costing you work. A practical checklist for electricians who want more enquiries.",
    date: "2026-06-17",
    readingTime: "6 min read",
    content: `<p>If you're an electrician in the South West, your website is probably one of two things: either it's a basic page you threw together years ago and haven't touched since, or it's something a mate built that "does the job." Either way, it's probably not bringing in the work it should be.</p>

<p>In 2026, people expect more. They're checking you out on their phone before they call. They're comparing you to three other electricians. And if your site doesn't tick the right boxes in about five seconds, they're gone.</p>

<p>Here are the five things your website needs to be doing right now.</p>

<h2>1. Mobile-first design</h2>

<p>Plenty of people looking for an electrician are doing it on their phone, often standing next to the fault. If your site doesn't look right, load fast, and work smoothly on mobile, you're losing most of your potential customers before they even see what you offer. This isn't optional anymore — it's the baseline.</p>

<h2>2. Service-specific pages</h2>

<p>Don't just list your services on one page. You need dedicated pages for each core service — EICRs, rewiring, consumer unit upgrades, new builds, emergency call-outs. Why? Because Google ranks pages, not websites. If someone searches "EICR inspection Plymouth," you want a page that's specifically about EICR inspections in Plymouth, not a generic "services" page that mentions it in a bullet point.</p>

<h2>3. Trust signals front and centre</h2>

<p>You're asking people to let you into their home and work on their electrics. They need to trust you. Your website should prominently display:</p>

<ul>
<li>Your NICEIC, NAPIT, or ELECSA registration</li>
<li>Public liability insurance</li>
<li>Google reviews (and a link to leave one)</li>
<li>Photos of your actual work — not stock photos</li>
<li>Your real name and face</li>
</ul>

<p>People hire people, not logos. If they can see who they're calling, they're far more likely to actually call.</p>

<h2>4. Local SEO foundations</h2>

<p>Your website needs to tell Google three things: what you do, where you do it, and why you're the right choice. That means:</p>

<ul>
<li>Your town or city in your page titles and headings</li>
<li>A Google Business Profile that's fully filled out and regularly updated</li>
<li>Consistent NAP (name, address, phone) across your website, Google profile, and directory listings</li>
<li>Schema markup so Google can read your business information properly</li>
</ul>

<p>Plenty of electricians' websites have none of this. That's why they don't rank.</p>

<h2>5. A clear path to contact</h2>

<p>Every page on your site should make it dead easy to get in touch. That means:</p>

<ul>
<li>A phone number in the header that you can tap to call on mobile</li>
<li>A simple contact form (name, phone, what they need — that's it)</li>
<li>A WhatsApp button for people who'd rather message</li>
<li>Your response time — "We get back to you within 2 hours" builds confidence</li>
</ul>

<p>If someone has to scroll around looking for how to contact you, you've already lost them.</p>

<h2>The takeaway</h2>

<p>Your website isn't a brochure — it's a tool. If it's not bringing in enquiries, it's not doing its job. These five things aren't nice-to-haves; they're the minimum your site needs to compete in 2026.</p>

<p>If you want to know how your current site stacks up, we'll review it for free. No sales pitch, no obligation — just a straight assessment of what's working and what isn't.</p>`,
  },
];

/** Every post, newest first. Ties keep their order in ARCHIVE. */
export const posts: BlogPostData[] = [...ARCHIVE].sort((a, b) => b.date.localeCompare(a.date));

/** The share image for a post, generated by its opengraph-image route. */
export function postImage(slug: string): string {
  return `/blog/${slug}/opengraph-image`;
}
