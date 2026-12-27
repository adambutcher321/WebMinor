import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { tradePages } from "@/data/tradePages";
import { BreadcrumbSchema } from "@/components/seo/JsonLd";

export const metadata: Metadata = {
  title: "Websites for Trades, Cafés and Salons",
  description:
    "What a website needs for plumbers, electricians, roofers, builders, cafés and salons in Cornwall and Devon, and which WebMinor plan fits each.",
};

export default function WebDesignForIndex() {
  return (
    <main className="px-5 sm:px-6 pt-28 pb-24">
      <BreadcrumbSchema trail={[{ name: "Web design for", path: "/web-design-for" }]} />
      <section className="max-w-3xl mx-auto mb-14">
        <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#40E0FF]">— Web design for</p>
        <h1 className="mt-5 text-[40px] sm:text-[56px] font-bold leading-[1.05] tracking-[-0.02em] text-[#F5F7FA]">
          A website for the work you do
        </h1>
        <p className="mt-8 text-[17px] leading-[1.7] text-[#C4CAD3]">
          A plumber&apos;s customers search in a hurry, a builder&apos;s take weeks to decide, and a café&apos;s want
          to know if you&apos;re open. Each page below says what the site needs for that kind of business, the
          searches its customers make and which plan fits. All of them start at £50 a month + VAT with no
          design fee, and you see your home page before you pay for it.
        </p>
      </section>
      <ul className="max-w-3xl mx-auto border-t border-[#F5F7FA]/10">
        {tradePages.map((t) => (
          <li key={t.slug} className="border-b border-[#F5F7FA]/10">
            <Link href={`/web-design-for/${t.slug}`} className="group flex items-start justify-between gap-6 py-6">
              <span>
                <span className="block text-[22px] font-bold text-[#F5F7FA] group-hover:text-[#40E0FF] transition-colors">
                  {t.name}
                </span>
                <span className="mt-1 block text-[16px] leading-relaxed text-[#9AA3AF]">{t.cardLine}</span>
              </span>
              <ArrowRight className="mt-2 size-5 shrink-0 text-[#40E0FF]" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="max-w-3xl mx-auto mt-10 text-[16px] leading-relaxed text-[#9AA3AF]">
        Not on the list? The same offer stands for shops, garages, dog groomers and anyone else with customers nearby.{" "}
        <Link href="/contact" className="text-[#40E0FF] underline decoration-[#40E0FF]/40 underline-offset-4 transition-colors hover:decoration-[#40E0FF]">Tell me what you do</Link>.
      </p>
    </main>
  );
}
