import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, MapPin } from "lucide-react";
import { tradePages, findTradePage } from "@/data/tradePages";
import { towns } from "@/data/towns";
import { planSummary } from "@/data/pricing";
import { HOME_PAGE_OFFER } from "@/data/offers";
import LeadCaptureForm from "@/components/forms/LeadCaptureForm";
import { BreadcrumbSchema, FAQPageSchema, ServiceSchema } from "@/components/seo/JsonLd";

/* One page per kind of business, linked from the trade cards on every town
   page, the services page and the footer. The words are in
   src/data/tradePages.ts; this file only lays them out. */

export const dynamicParams = false;

export function generateStaticParams() {
  return tradePages.map((t) => ({ trade: t.slug }));
}

export async function generateMetadata(props: PageProps<"/web-design-for/[trade]">): Promise<Metadata> {
  const { trade: slug } = await props.params;
  const trade = findTradePage(slug);
  if (!trade) return {};
  return {
    title: trade.metaTitle,
    description: trade.metaDescription,
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: "WebMinor",
      title: `${trade.metaTitle} | WebMinor`,
      description: trade.metaDescription,
      url: `https://www.webminor.co.uk/web-design-for/${trade.slug}`,
    },
    twitter: { card: "summary_large_image", title: trade.metaTitle, description: trade.metaDescription },
  };
}

const micro = "text-[12px] font-semibold uppercase tracking-[0.14em]";
const h2 = "text-[28px] sm:text-[32px] font-bold leading-tight tracking-[-0.02em] text-[#F5F7FA]";
const prose = "text-[16px] sm:text-[17px] leading-[1.7] text-[#C4CAD3]";

function PlanCard({ slug, why, primary }: { slug: Parameters<typeof planSummary>[0]; why: string; primary: boolean }) {
  const plan = planSummary(slug);
  return (
    <div
      className={`rounded-2xl border p-6 sm:p-8 ${
        primary ? "border-[#40E0FF]/30 bg-[#40E0FF]/[0.04]" : "border-[#F5F7FA]/10 bg-[#151A21]"
      }`}
    >
      <p className={`${micro} ${primary ? "text-[#40E0FF]" : "text-[#9AA3AF]"}`}>
        {primary ? "The plan I'd suggest" : "Or"}
      </p>
      <h3 className="mt-3 text-[20px] font-bold text-[#F5F7FA]">{plan.name}</h3>
      <p className="mt-1 text-[14px] text-[#9AA3AF]">{plan.price}</p>
      <p className={`mt-4 ${prose}`}>{why}</p>
    </div>
  );
}

export default async function TradePage(props: PageProps<"/web-design-for/[trade]">) {
  const { trade: slug } = await props.params;
  const trade = findTradePage(slug);
  if (!trade) notFound();

  const others = tradePages.filter((t) => t.slug !== trade.slug);
  const path = `/web-design-for/${trade.slug}`;

  return (
    <main className="px-5 sm:px-6 pt-28 pb-24">
      <ServiceSchema
        name={`Web design for ${trade.name.toLowerCase()}`}
        description={trade.metaDescription}
        url={`https://www.webminor.co.uk${path}`}
      />
      <BreadcrumbSchema
        trail={[
          { name: "Web design for", path: "/web-design-for" },
          { name: trade.name, path },
        ]}
      />
      <FAQPageSchema faqs={trade.questions.map(({ q, a }) => ({ question: q, answer: a }))} />

      {/* Hero */}
      <section className="max-w-3xl mx-auto mb-16">
        <p className={`${micro} text-[#40E0FF]`}>
          — <Link href="/web-design-for" className="hover:text-[#F5F7FA] transition-colors">Web design for</Link>
        </p>
        <h1 className="mt-5 text-[40px] sm:text-[56px] font-bold leading-[1.05] tracking-[-0.02em] text-[#F5F7FA]">
          {trade.h1}
        </h1>
        <div className="mt-8 space-y-5">
          {trade.intro.map((p, i) => (
            <p key={i} className={i === 0 ? "text-[18px] sm:text-[20px] leading-[1.6] text-[#F5F7FA]" : prose}>
              {p}
            </p>
          ))}
        </div>
      </section>

      {/* What the site has to do */}
      <section className="max-w-3xl mx-auto mb-16">
        <h2 className={h2}>{trade.needsHeading}</h2>
        <div className="mt-6 space-y-5">
          {trade.needs.map((p, i) => (
            <p key={i} className={prose}>{p}</p>
          ))}
        </div>
      </section>

      {/* The parts that do the work */}
      <section className="max-w-3xl mx-auto mb-16">
        <h2 className={h2}>What goes on the site</h2>
        <dl className="mt-6 border-t border-[#F5F7FA]/10">
          {trade.features.map((f) => (
            <div key={f.title} className="border-b border-[#F5F7FA]/10 py-5">
              <dt className="text-[18px] font-semibold text-[#F5F7FA]">{f.title}</dt>
              <dd className={`mt-2 ${prose}`}>{f.body}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Searches */}
      <section className="max-w-3xl mx-auto mb-16">
        <h2 className={h2}>The searches that matter</h2>
        <p className={`mt-6 ${prose}`}>{trade.searchesIntro}</p>
        <ul className="mt-6 flex flex-wrap gap-2.5">
          {trade.searches.map((term) => (
            <li
              key={term}
              className="rounded-lg border border-[#40E0FF]/10 bg-[#40E0FF]/[0.06] px-3.5 py-2 text-[14px] text-[#F5F7FA]"
            >
              {term}
            </li>
          ))}
        </ul>
        <p className={`mt-6 ${prose}`}>{trade.searchesNote}</p>
      </section>

      {/* Plan */}
      <section className="max-w-3xl mx-auto mb-16">
        <h2 className={h2}>Which plan fits</h2>
        <div className="mt-6 grid gap-4">
          <PlanCard slug={trade.plan.slug} why={trade.plan.why} primary />
          {trade.altPlan && <PlanCard slug={trade.altPlan.slug} why={trade.altPlan.why} primary={false} />}
        </div>
        <p className={`mt-6 ${prose}`}>
          Every plan, with what&apos;s included and the notice periods, is on the{" "}
          <Link href="/pricing" className="text-[#40E0FF] underline decoration-[#40E0FF]/40 underline-offset-4 transition-colors hover:decoration-[#40E0FF]">pricing page</Link>.
          Weighing this up against a cheaper monthly designer or doing it yourself?{" "}
          <Link
            href="/compare/free-website-design-vs-pay-monthly-vs-diy"
            className="text-[#40E0FF] underline decoration-[#40E0FF]/40 underline-offset-4 transition-colors hover:decoration-[#40E0FF]"
          >
            Here&apos;s an honest comparison
          </Link>
          .
        </p>
      </section>

      {/* Questions, open so they read without a click */}
      <section className="max-w-3xl mx-auto mb-16">
        <h2 className={h2}>Questions {trade.name.toLowerCase()} ask</h2>
        <dl className="mt-6 border-t border-[#F5F7FA]/10">
          {trade.questions.map(({ q, a }) => (
            <div key={q} className="border-b border-[#F5F7FA]/10 py-5">
              <dt className="text-[18px] font-semibold text-[#F5F7FA]">{q}</dt>
              <dd className={`mt-2 ${prose}`}>{a}</dd>
            </div>
          ))}
        </dl>
        {trade.readMore && (
          <p className={`mt-6 ${prose}`}>
            More on this:{" "}
            <Link href={trade.readMore.href} className="text-[#40E0FF] underline decoration-[#40E0FF]/40 underline-offset-4 transition-colors hover:decoration-[#40E0FF]">
              {trade.readMore.title}
            </Link>
          </p>
        )}
      </section>

      {/* Where */}
      <section className="max-w-3xl mx-auto mb-16">
        <h2 className={h2}>Where I work</h2>
        <p className={`mt-6 ${prose}`}>
          I&apos;m at Gwel Avon Business Park in Saltash and build websites for {trade.name.toLowerCase()} across
          Cornwall and Devon. Each town has its own page about local business there.
        </p>
        <ul className="mt-6 flex flex-wrap gap-2.5">
          {towns.map((town) => (
            <li key={town.slug}>
              <Link
                href={`/web-design/${town.slug}`}
                className="inline-flex items-center gap-2 rounded-full border border-[#F5F7FA]/10 px-4 py-2 text-[14px] text-[#9AA3AF] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#40E0FF]/40 hover:text-[#F5F7FA]"
              >
                <MapPin className="size-3.5" aria-hidden="true" />
                {town.displayName}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Lead capture */}
      <section className="max-w-4xl mx-auto mb-16 rounded-2xl border border-[#40E0FF]/20 bg-[#151A21] p-6 sm:p-14">
        <div className="text-center mb-8">
          <p className={`${micro} text-[#40E0FF]`}>— See it before you pay</p>
          <h2 className={`mt-3 ${h2}`}>Your home page, designed first</h2>
          <p className="mt-4 max-w-xl mx-auto text-[16px] leading-relaxed text-[#9AA3AF]">
            Tell me about your business and I&apos;ll design your home page first and send it to you as a private
            link. If it isn&apos;t for you, you&apos;ve paid nothing. If it is, it&apos;s £50 a month + VAT once it&apos;s live.
          </p>
        </div>
        <LeadCaptureForm prefilledBusiness={trade.formLabel} offer={HOME_PAGE_OFFER} />
      </section>

      {/* Other trades */}
      <nav aria-label="Websites for other businesses" className="max-w-3xl mx-auto">
        <p className={`${micro} text-[#9AA3AF]`}>Websites for other businesses</p>
        <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-3">
          {others.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/web-design-for/${t.slug}`}
                className="inline-flex items-center gap-1.5 text-[16px] text-[#F5F7FA] hover:text-[#40E0FF] transition-colors"
              >
                {t.name}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
}
