import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Monitor, Search, MapPin, TrendingUp, ArrowRight } from "lucide-react";
import { services } from "@/data/services";
import { tradePages } from "@/data/tradePages";
import { COMPARE_PATH } from "@/data/tradeLinks";
import LeadCaptureForm from "@/components/forms/LeadCaptureForm";

export const metadata: Metadata = {
  title: "Web Design, Local SEO and Google Ads in Cornwall",
  description:
    "Websites, local SEO, Google Business Profile set-up and Google Ads for local businesses in Cornwall and Devon, from a one-person studio in Saltash.",
};

const iconMap: Record<string, React.ReactNode> = {
  Monitor: <Monitor className="w-8 h-8" />,
  Search: <Search className="w-8 h-8" />,
  MapPin: <MapPin className="w-8 h-8" />,
  TrendingUp: <TrendingUp className="w-8 h-8" />,
};

const slugToRoute: Record<string, string> = {
  "web-design-for-trades": "web-design",
  "local-seo": "local-seo",
  "google-business-profile": "google-business-profile",
  "lead-generation-ppc": "lead-generation",
};

export default function ServicesPage() {
  return (
    <main className="pb-20">
      {/* Hero */}
      <section className="relative overflow-hidden mb-20">
        <div className="relative h-[46vh] min-h-[340px] max-h-[560px] w-full">
          <Image
            src="/world/services-hero.webp"
            alt=""
            fill
            priority
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0D10] via-[#0B0D10]/60 to-[#0B0D10]/10" />
        </div>
        <div className="relative -mt-24 px-6 text-center max-w-6xl mx-auto">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-4">
            — Our Services
          </p>
          <h1 className="font-[family-name:var(--font-sora)] text-3xl sm:text-4xl lg:text-[2.75rem] font-bold text-white mb-6 whitespace-normal lg:whitespace-nowrap">
            A website, and the{" "}
            <span className="text-[#40E0FF]">customers to go with it</span>
          </h1>
          <p className="text-lg text-[#9AA3AF] max-w-2xl mx-auto leading-relaxed">
            You see your website before you pay for it, and it&apos;s £50 a
            month + VAT with no design fee. Local SEO, a Google Business
            Profile and Google Ads are there for when you want more people in
            Cornwall and Devon to find it.
          </p>
        </div>
      </section>

      {/* Service Cards */}
      <section className="px-6 max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 mb-20">
        {services.map((service) => (
          <div
            key={service.slug}
            className="bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl p-8 flex flex-col"
          >
            <div className="w-14 h-14 rounded-2xl bg-[#40E0FF]/10 border border-[#40E0FF]/20 flex items-center justify-center text-[#40E0FF] mb-6">
              {iconMap[service.icon]}
            </div>

            <h2 className="font-[family-name:var(--font-sora)] text-xl font-bold text-white mb-3">
              {service.name}
            </h2>

            <p className="text-[#9AA3AF] text-[16px] leading-relaxed mb-4">
              {service.shortDescription}
            </p>

            <p className="mb-8 flex-1 font-[family-name:var(--font-mono)] text-[13px] tracking-wider uppercase text-white/70">
              {service.price}
            </p>

            <Link
              href={`/services/${slugToRoute[service.slug]}`}
              className="inline-flex items-center gap-2 text-[#40E0FF] font-[family-name:var(--font-sora)] font-semibold text-base hover:gap-3 transition-all"
            >
              Learn more
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ))}
      </section>

      {/* By kind of business */}
      <section className="px-6 max-w-5xl mx-auto mb-20">
        <div className="mb-8">
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#40E0FF] mb-3">
            — By kind of business
          </p>
          <h2 className="text-[28px] sm:text-[32px] font-bold tracking-[-0.02em] text-[#F5F7FA]">
            What the site needs for your trade
          </h2>
          <p className="mt-4 max-w-2xl text-[16px] leading-relaxed text-[#9AA3AF]">
            A plumber, a builder and a café need different things from a website. Each page says what goes on
            the site, the searches your customers make and which plan fits.
          </p>
        </div>
        <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {tradePages.map((t) => (
            <li key={t.slug}>
              <Link
                href={`/web-design-for/${t.slug}`}
                className="group flex h-full items-start justify-between gap-4 rounded-2xl border border-[#F5F7FA]/10 bg-[#151A21] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#40E0FF]/30"
              >
                <span>
                  <span className="block text-[18px] font-semibold text-[#F5F7FA] group-hover:text-[#40E0FF] transition-colors">
                    {t.name}
                  </span>
                  <span className="mt-1 block text-[14px] leading-relaxed text-[#9AA3AF]">{t.cardLine}</span>
                </span>
                <ArrowRight className="mt-1 w-4 h-4 shrink-0 text-[#40E0FF]" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-8 text-[16px] leading-relaxed text-[#9AA3AF]">
          Weighing this up against a £20-a-month designer or doing it yourself?{" "}
          <Link href={COMPARE_PATH} className="text-[#40E0FF] underline decoration-[#40E0FF]/40 underline-offset-4 transition-colors hover:decoration-[#40E0FF]">
            The three compared honestly
          </Link>
          .
        </p>
      </section>

      {/* Lead Capture */}
      <section className="px-6 max-w-4xl mx-auto bg-[#0B0D10]/80 border border-[#40E0FF]/20 rounded-2xl p-10 sm:p-14 shadow-[0_0_60px_rgba(64,224,255,0.06)]">
        <div className="text-center mb-8">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
            — Free Website Review
          </p>
          <h2 className="font-[family-name:var(--font-sora)] text-3xl sm:text-4xl font-bold text-white mb-4">
            Not sure where to start?{" "}
            <span className="text-[#40E0FF]">Let us take a look.</span>
          </h2>
          <p className="text-[#9AA3AF] max-w-xl mx-auto">
            Tell us what you do and where, and we&apos;ll come back within one
            working day with the first thing we&apos;d fix.
          </p>
        </div>
        <LeadCaptureForm />
      </section>
    </main>
  );
}
