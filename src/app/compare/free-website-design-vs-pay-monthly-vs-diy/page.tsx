import type { Metadata } from "next";
import Link from "next/link";
import { pricingTiers, socialBundleMonthly } from "@/data/pricing";
import { HOME_PAGE_OFFER } from "@/data/offers";
import LeadCaptureForm from "@/components/forms/LeadCaptureForm";
import { ArticleSchema, BreadcrumbSchema } from "@/components/seo/JsonLd";

/* WebMinor's no-design-fee plan vs a pay-monthly designer vs a DIY builder. WebMinor's terms come
   from src/data/pricing.ts so they can't drift from /pricing. Other providers
   are described by their model, not by name, using prices from their own public
   pages as checked on the dates given; DIY prices link to Squarespace's own
   pricing page. Nothing here says anyone else's product is bad. */

const PATH = "/compare/free-website-design-vs-pay-monthly-vs-diy";
const PUBLISHED = "2026-11-26";

const free = pricingTiers.find((t) => t.slug === "free")!;
const growth = pricingTiers.find((t) => t.slug === "growth")!;

const title = "Free website design vs £20 a month vs DIY builders";
const description =
  "An honest comparison of free website design, a pay-monthly web designer and a DIY builder like Wix or Squarespace: cost, minimum term and ownership.";

export const metadata: Metadata = {
  title: "Free Website Design vs Pay Monthly vs DIY Builders",
  description,
};

const micro = "text-[12px] font-semibold uppercase tracking-[0.14em]";
const h2 = "text-[28px] sm:text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#F5F7FA]";
const prose = "text-[16px] sm:text-[17px] leading-[1.7] text-[#C4CAD3]";
const link = "text-[#40E0FF] underline decoration-[#40E0FF]/40 underline-offset-4 transition-colors hover:decoration-[#40E0FF]";

const columns = ["WebMinor Essential", "Pay-monthly designer", "DIY builder"] as const;

const rows: { label: string; cells: [string, string, string] }[] = [
  {
    label: "Paid up front",
    cells: [
      "Nothing. You see the home page as a private link first.",
      "Often nothing; some charge a setup fee, commonly £75 to £150.",
      "Nothing beyond the first month or year of the plan.",
    ],
  },
  {
    label: "Each month",
    cells: [
      `£${free.monthlyFee} + VAT for hosting and the security certificate.`,
      "From about £20 at the cheap end, £50 to £250 for bigger plans, plus VAT where the designer charges it.",
      "About £12 to £36 + VAT for Squarespace, depending on plan and billing.",
    ],
  },
  {
    label: "Minimum term",
    cells: [
      "None. 30 days' notice.",
      "Usually 12 or 24 months.",
      "None if you pay monthly; a year if you pay annually for the lower price.",
    ],
  },
  {
    label: "Who builds it",
    cells: [
      "Adam, designed for your business, usually live within seven working days of getting your words and photos.",
      "The designer, often from a template they adapt for you.",
      "You, from the builder's templates.",
    ],
  },
  {
    label: "Who owns it",
    cells: [
      "WebMinor, while you host it. The design is paid for by the hosting.",
      "Varies. Some hand the site over after the minimum term; some keep it. Read the contract.",
      "You own your words and photos, but the site only runs on that builder's platform.",
    ],
  },
  {
    label: "Changes later",
    cells: [
      "£25 + VAT for a small change, £50 an hour + VAT for bigger work, quoted first.",
      "Varies. Some include a few changes a month; check what counts.",
      "Free, because you make them yourself.",
    ],
  },
  {
    label: "Pages",
    cells: [
      `Three: home, about and contact. More pages start on Growth at £${growth.setupFee} + £${growth.monthlyFee} a month + VAT.`,
      "Varies, from a few pages to unlimited within a fair-use limit.",
      "As many as you have time to make.",
    ],
  },
  {
    label: "Domain name",
    cells: [
      "Paid separately, a few pounds a year for a .co.uk.",
      "Sometimes included, sometimes extra.",
      "Often free for the first year on an annual plan, then paid.",
    ],
  },
];

export default function ComparePage() {
  return (
    <main className="px-5 sm:px-6 pt-28 pb-24">
      <ArticleSchema
        headline={title}
        description={description}
        path={PATH}
        image="/images/og-default.jpg"
        datePublished={PUBLISHED}
        dateModified="2026-12-27"
      />
      <BreadcrumbSchema trail={[{ name: "Free design vs pay monthly vs DIY", path: PATH }]} />

      <article>
        <header className="max-w-3xl mx-auto mb-14">
          <p className={`${micro} text-[#40E0FF]`}>— Compare your options</p>
          <h1 className="mt-5 text-[38px] sm:text-[56px] font-bold leading-[1.05] tracking-[-0.02em] text-[#F5F7FA]">
            {title}
          </h1>
          <p className="mt-4 text-[14px] text-[#9AA3AF]">
            By <Link href="/about" rel="author" className={link}>Adam Butcher</Link> ·{" "}
            <time dateTime={PUBLISHED}>26 November 2026</time>
          </p>
          <p className="mt-8 text-[18px] sm:text-[20px] leading-[1.6] text-[#F5F7FA]">
            There are three cheap ways for a small business in Cornwall or Devon to get a website without paying
            a designer a lump sum. Each suits a different business, and the cheapest monthly price isn&apos;t
            always the cheapest over a year or two.
          </p>
          <p className={`mt-5 ${prose}`}>
            I sell one of them, so read this knowing that. I&apos;ve described the other two by how they work
            rather than by company, used prices from their own public pages, and said where my own plan is the
            worse choice. Prices were checked in September and November 2026 and exclude VAT unless I say so.
          </p>
        </header>

        {/* The table. Scrolls sideways on a phone rather than squashing. */}
        <section className="max-w-5xl mx-auto mb-16">
          <h2 className={h2}>The three side by side</h2>
          <div role="region" aria-label="Comparison table" tabIndex={0} className="mt-6 overflow-x-auto rounded-2xl border border-[#F5F7FA]/10">
            <table className="w-full min-w-[720px] border-collapse text-left">
              <caption className="sr-only">Free website design compared with a pay-monthly designer and a DIY builder</caption>
              <thead>
                <tr className="bg-[#151A21]">
                  <th scope="col" className="w-[18%] p-4 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#9AA3AF]">
                    &nbsp;
                  </th>
                  {columns.map((c, i) => (
                    <th
                      key={c}
                      scope="col"
                      className={`p-4 text-[14px] font-semibold ${i === 0 ? "text-[#40E0FF]" : "text-[#F5F7FA]"}`}
                    >
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-t border-[#F5F7FA]/10 align-top">
                    <th scope="row" className="p-4 text-[14px] font-semibold text-[#F5F7FA]">
                      {row.label}
                    </th>
                    {row.cells.map((cell, i) => (
                      <td key={i} className="p-4 text-[14px] leading-relaxed text-[#C4CAD3]">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="max-w-3xl mx-auto mb-14">
          <h2 className={h2}>No design fee: how it works and what it costs</h2>
          <p className={`mt-6 ${prose}`}>
            The designer charges nothing up front and earns from the hosting instead. With WebMinor that&apos;s
            three pages, home, about and contact, designed for your business, with your home page sent as a
            private link before the rest is built. {`Hosting is £${free.monthlyFee} a month plus VAT`} and you can
            leave with 30 days&apos; notice.
          </p>
          <p className={`mt-5 ${prose}`}>
            The catch is that you don&apos;t own the site: it stays mine while you host it, because the hosting is
            what pays for the design.{" "}
            {`Over a year that's £${(free.monthlyFee * 12).toLocaleString("en-GB")} plus VAT, and over two years £${(free.monthlyFee * 24).toLocaleString("en-GB")} plus VAT,`}{" "}
            which is more than the cheapest pay-monthly offers. What the extra
            buys is no minimum term, a site designed for your business, and one person in Saltash who
            answers the phone. If you&apos;d like social media posts done too, the same plan with three posts a
            week is {`£${socialBundleMonthly} a month plus VAT`}.
          </p>
        </section>

        <section className="max-w-3xl mx-auto mb-14">
          <h2 className={h2}>Pay-monthly designers</h2>
          <p className={`mt-6 ${prose}`}>
            Several web designers in Cornwall and Devon also build sites for little or nothing up front and charge
            monthly. When I looked at their public pricing in November 2026, the cheapest was around £20 a month
            plus VAT with a 12-month minimum, and others ran from about £50 to £250 a month, some with a setup fee,
            on a 24-month minimum. Some of the 24-month plans hand the site over to you once the term ends.
          </p>
          <p className={`mt-5 ${prose}`}>
            That can be very good value, particularly at the £20 end, as long as you&apos;re sure you&apos;ll want
            the site for the whole term. Before you sign, ask four things: how long the minimum term is, what
            happens to the site and the domain if you leave, how many changes are included, and whether the
            design is yours or a template other customers share.
          </p>
        </section>

        <section className="max-w-3xl mx-auto mb-14">
          <h2 className={h2}>Doing it yourself with Wix, Squarespace or GoDaddy</h2>
          <p className={`mt-6 ${prose}`}>
            Squarespace&apos;s{" "}
            <a href="https://www.squarespace.com/pricing" className={link} rel="noopener">own pricing</a>{" "}
            starts at £12 a month for its Basic plan if you pay for the year, or £16 if you pay monthly, and{" "}
            <a href="https://support.squarespace.com/hc/en-us/articles/206951427" className={link} rel="noopener">
              those prices exclude VAT
            </a>
            . Wix and GoDaddy sell plans in a similar range and change them often, so check their UK pages on the
            day. You choose a template, write every page, sort the photos and learn enough about Google to be
            found.
          </p>
          <p className={`mt-5 ${prose}`}>
            For a business that needs a few simple pages and has someone who enjoys that kind of job, it&apos;s
            the cheapest option and a perfectly good one. The real cost is the evenings it takes, and keeping it
            up to date afterwards.
          </p>
        </section>

        <section className="max-w-3xl mx-auto mb-14">
          <h2 className={h2}>Which suits you</h2>
          <p className={`mt-6 ${prose}`}>
            <strong className="text-[#F5F7FA]">Do it yourself</strong>{" "}if you have the time, only need a few pages
            and don&apos;t mind learning the builder.{" "}
            <strong className="text-[#F5F7FA]">Choose a pay-monthly designer</strong>{" "}if the low monthly price
            matters most and you&apos;re happy to commit for a year or two.{" "}
            <strong className="text-[#F5F7FA]">Choose WebMinor Essential</strong>{" "}if you want someone else to design
            and look after it, want to see it before paying anything, and want to be able to leave on a
            month&apos;s notice.
          </p>
          <p className={`mt-5 ${prose}`}>
            If owning the site outright matters most, none of the three is the answer: a one-off build from a
            freelancer usually costs between a few hundred and a few thousand pounds, which{" "}
            <Link href="/blog/website-cost-cornwall-devon" className={link}>
              the website cost guide for Cornwall and Devon
            </Link>{" "}
            breaks down with sources. Every WebMinor price is on the{" "}
            <Link href="/pricing" className={link}>pricing page</Link>.
          </p>
        </section>
      </article>

      <section className="max-w-4xl mx-auto rounded-2xl border border-[#40E0FF]/20 bg-[#151A21] p-6 sm:p-14">
        <div className="text-center mb-8">
          <p className={`${micro} text-[#40E0FF]`}>— See it before you pay</p>
          <h2 className={`mt-3 ${h2}`}>See your home page before you decide</h2>
          <p className="mt-4 max-w-xl mx-auto text-[16px] leading-relaxed text-[#9AA3AF]">
            Tell me about your business and I&apos;ll design the home page first and send it as a private link.
            If it isn&apos;t for you, you&apos;ve paid nothing.
          </p>
        </div>
        <LeadCaptureForm offer={HOME_PAGE_OFFER} />
      </section>
    </main>
  );
}
