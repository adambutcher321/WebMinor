import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ArticleSchema, BreadcrumbSchema } from "@/components/seo/JsonLd";
import s from "../case-studies.module.css";

/* PrintMinor case study. Every fact on this page was supplied by Adam on
   26 November 2026 or is visible on printminor.com itself. The screenshots
   were re-taken from the live site on 14 December 2026, at 1440px and 390px
   wide, because the shop runs a seasonal offer on its home page and the
   originals still showed the Christmas cards one after it had ended. All
   five were re-taken together, so they agree with each other. The rankings
   are a separate, older check and keep their own 26 November date: they
   have not been re-run.
   No sales figures and no customer quotes: none have been signed off.
   PrintMinor is a sister business, and the page says that first. */

const PATH = "/case-studies/printminor";
const PUBLISHED = "2026-11-26";

export const metadata: Metadata = {
  title: "PrintMinor Case Study: An Online Print Shop Built in Saltash",
  description:
    "How WebMinor built printminor.com for its sister business: about 70 products priced live from each customer's options, Stripe checkout and 3D proofs.",
  openGraph: {
    type: "article",
    locale: "en_GB",
    siteName: "WebMinor",
    title: "PrintMinor: an online print shop built in Saltash | WebMinor",
    description:
      "About 70 print products priced live from each customer's options, a basket, Stripe checkout, artwork upload with 3D proofs, and an inc/ex VAT switch.",
    url: `https://www.webminor.co.uk${PATH}`,
    publishedTime: PUBLISHED,
  },
};

const spec = [
  { term: "Live since", value: "15 October 2026" },
  { term: "Built with", value: "Next.js" },
  { term: "Products", value: "About 70" },
  { term: "Site", value: "printminor.com" },
];

const builds = [
  {
    title: "A price for every combination",
    body: "Print is priced by size, material, finish, quantity and how fast you want it. A printed price list can't cover all of that, so each of the shop's products works its price out live from the options the customer picks, and shows it before they've typed anything in. Change the size or the quantity and the price changes with it.",
  },
  {
    title: "Inc or ex VAT, the customer's choice",
    body: "Trade buyers think in prices before VAT and the public thinks in prices with it. A switch in the header flips the prices between the two, so neither has to do sums.",
  },
  {
    title: "Basket and checkout without an account",
    body: "Customers can add several products to one basket and pay through Stripe. Guest checkout means nobody has to make an account to buy a box of business cards.",
  },
  {
    title: "Artwork, proofs and a design service",
    body: "Customers upload their artwork with the order and can check it as a 3D proof, or a booklet proof for booklets, before it goes to print. Anyone without artwork can ask for it to be designed instead.",
  },
  {
    title: "Built to be found",
    body: "Every category and every product has its own page at its own address, so a search for PVC banners can land on the PVC banners page, with its options and prices, rather than on the home page.",
  },
];

const results = [
  { value: "#2", label: "In Google’s map results, and again in its web results, for “printing saltash”" },
  { value: "#1", label: "In Google’s web results for “pvc banners cornwall”" },
  { value: "First", label: "Business Google AI Mode names when asked for the “best online printer based in cornwall or devon”" },
];

function Shot({ src, alt, caption, w, h, sizes, preload }: { src: string; alt: string; caption: string; w: number; h: number; sizes: string; preload?: boolean }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-2xl border border-[#F5F7FA]/10 bg-[#151A21]">
        <Image src={src} alt={alt} width={w} height={h} sizes={sizes} preload={preload} className="block h-auto w-full" />
      </div>
      <figcaption className={`${s.micro}`} style={{ marginTop: 14, letterSpacing: "0.08em" }}>
        {caption}
      </figcaption>
    </figure>
  );
}

export default function PrintMinorCaseStudy() {
  return (
    <main className="px-6 pt-28 pb-24 relative">
      <ArticleSchema
        headline="PrintMinor: an online print shop built in Saltash"
        description="How WebMinor designed and built printminor.com, an online print shop for its sister business, live since 15 October 2026."
        path={PATH}
        image="/work/printminor/home-desktop.webp"
        datePublished={PUBLISHED}
        about={{ "@type": "WebSite", name: "PrintMinor", url: "https://www.printminor.com/" }}
      />
      <BreadcrumbSchema
        trail={[
          { name: "Work", path: "/case-studies" },
          { name: "PrintMinor", path: PATH },
        ]}
      />
      <div className={s.ground} aria-hidden="true" />
      <div className="max-w-[1280px] mx-auto">
        {/* Hero */}
        <section style={{ paddingBottom: 56 }}>
          <p className={`${s.micro} ${s.microAccent}`}>— Case study · Sister business</p>
          <h1 className={s.display} style={{ marginTop: 24, maxWidth: "18ch" }}>
            PrintMinor, an online print shop built in Saltash
          </h1>
          <p className={s.body} style={{ marginTop: 32, maxWidth: "60ch" }}>
            We designed and built printminor.com, a new online shop for printing, from business cards to
            banners. It went live on 15 October 2026.
          </p>
          <hr className={s.rule} style={{ marginTop: 56 }} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-10 gap-y-8" style={{ paddingTop: 28 }}>
            {spec.map((item) => (
              <div key={item.term}>
                <p className={`${s.micro} ${s.specTerm}`}>{item.term}</p>
                <p className={`${s.micro} ${s.microInk}`} style={{ marginTop: 10 }}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ paddingBottom: 72 }}>
          <Shot
            src="/work/printminor/home-desktop.webp"
            alt="The PrintMinor home page: a calendar and wall planner offer with prices, the search bar, phone number and the inc VAT / ex VAT switch"
            caption="printminor.com home page, captured 14 December 2026"
            w={1600}
            h={1000}
            sizes="(max-width: 1280px) 92vw, 1280px"
            preload
          />
        </section>

        {/* Said first, because it changes how to read everything below */}
        <section className={s.panel} style={{ marginBottom: 72 }}>
          <div className="grid grid-cols-1 lg:grid-cols-[168px_1fr] gap-x-10 gap-y-6">
            <p className={s.micro}>Read this first</p>
            <div style={{ maxWidth: "64ch" }}>
              <p className={s.body}>
                PrintMinor isn&apos;t an outside client. WebMinor and PrintMinor are both trading names of Able Print
                Limited, company number 05143261, and work from the same unit at Gwel Avon Business Park with the same
                phone number. We built the shop for our own print business.
              </p>
              <p className={s.body} style={{ marginTop: 20 }}>
                That&apos;s why we can show you everything here, rankings included, without asking anyone&apos;s
                permission. It&apos;s also why you should read it as our own work on our own shop, not as a
                customer recommending us. We&apos;re not publishing sales figures.
              </p>
            </div>
          </div>
        </section>

        <section className={s.panel} style={{ marginBottom: 72 }}>
          <div className="grid grid-cols-1 lg:grid-cols-[168px_1fr] gap-x-10 gap-y-6">
            <p className={s.micro}>The job</p>
            <div style={{ maxWidth: "64ch" }}>
              <p className={s.body}>
                Print customers want to know the price before they ring, and print is hard to price on a web page:
                the same flyer costs different amounts on different paper, in different quantities, delivered at
                different speeds. The job was a shop where every product shows its real price as the customer
                chooses, and where someone can order, upload their artwork and pay without picking up the phone.
              </p>
            </div>
          </div>
        </section>

        <section className={s.panel} style={{ marginBottom: 56 }}>
          <div className="grid grid-cols-1 lg:grid-cols-[168px_1fr] gap-x-10 gap-y-6">
            <p className={s.micro}>The build</p>
            <dl style={{ maxWidth: "64ch" }}>
              {builds.map((b, i) => (
                <div key={b.title} style={{ marginTop: i === 0 ? 0 : 28 }}>
                  <dt className="text-[18px] font-semibold text-[#F5F7FA]">{b.title}</dt>
                  <dd className={s.body} style={{ marginTop: 8 }}>
                    {b.body}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="grid grid-cols-1 gap-10" style={{ marginBottom: 72 }}>
          <Shot
            src="/work/printminor/product-desktop.webp"
            alt="An Outdoor PVC Banners product page with size, material and finishing options"
            caption="A product page: the options come first, then the price"
            w={1600}
            h={1000}
            sizes="(max-width: 1280px) 92vw, 1280px"
          />
          <Shot
            src="/work/printminor/product-price-desktop.webp"
            alt="The same product page further down: a price for every quantity and delivery speed, and an Add to basket button"
            caption="Every quantity priced at once, VAT and delivery included"
            w={1600}
            h={1000}
            sizes="(max-width: 1280px) 92vw, 1280px"
          />
          <div className="grid grid-cols-2 gap-6 sm:gap-10 max-w-[760px]">
            <Shot
              src="/work/printminor/home-mobile.webp"
              alt="The PrintMinor home page on a phone"
              caption="Home page on a phone"
              w={780}
              h={1688}
              sizes="(max-width: 640px) 44vw, 360px"
            />
            <Shot
              src="/work/printminor/product-mobile.webp"
              alt="The PVC banners product page on a phone"
              caption="Product page on a phone"
              w={780}
              h={1688}
              sizes="(max-width: 640px) 44vw, 360px"
            />
          </div>
        </section>

        <section className={s.panel} style={{ marginBottom: 72 }}>
          <p className={s.micro} style={{ marginBottom: 32 }}>
            Where it stands
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-10 gap-y-10">
            {results.map((r) => (
              <div key={r.value + r.label}>
                <p className={s.statValue}>{r.value}</p>
                <p className={s.small} style={{ marginTop: 12 }}>
                  {r.label}
                </p>
              </div>
            ))}
          </div>
          <p className={s.small} style={{ marginTop: 40, maxWidth: "64ch" }}>
            Checked on 26 November 2026, searching from Plymouth, six weeks after launch. Rankings move from day to
            day and place to place, so treat these as one honest snapshot rather than a guarantee. The map position
            owes as much to PrintMinor&apos;s Google Business Profile and its reviews as to the website.
          </p>
        </section>

        <section className={s.panel}>
          <div className="max-w-2xl">
            <h2 className={s.section}>Selling online, or need a site that gets found?</h2>
            <p className={s.small} style={{ marginTop: 20 }}>
              Online shops are quoted per job, because forty products and four thousand are different builds. For
              most local businesses the three-page website design is free, with hosting at £50 a month + VAT.
            </p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-5" style={{ marginTop: 32 }}>
            <Link href="/contact" className={`${s.micro} ${s.textLink}`}>
              Talk to us about yours
              <ArrowRight width={14} height={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <a href="https://www.printminor.com/" target="_blank" rel="noopener" className={`${s.micro} ${s.textLink}`}>
              Visit printminor.com
              <ArrowUpRight width={14} height={14} strokeWidth={1.5} aria-hidden="true" />
            </a>
            <Link href="/case-studies" className={`${s.micro} ${s.textLink}`}>
              All work
              <ArrowRight width={14} height={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
