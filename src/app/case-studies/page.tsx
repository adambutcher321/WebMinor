import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { caseStudies } from "@/data/case-studies";

export const metadata: Metadata = {
  title: "Case Studies — Websites Built for Real South West Businesses",
  description:
    "How WebMinor approached three recent builds: a commercial waste round in Plymouth, a soft furnishings workroom in Wembury, and an independent optician in Saltash.",
};

export default function CaseStudiesPage() {
  return (
    <main className="px-6 pt-28 pb-20">
      {/* Hero */}
      <section className="max-w-5xl mx-auto text-center mb-16">
        <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-4">
          — Case Studies
        </p>
        <h1 className="font-[family-name:var(--font-sora)] text-4xl sm:text-5xl font-bold text-white mb-6">
          The thinking behind{" "}
          <span className="text-[#40E0FF]">the build</span>
        </h1>
        <p className="text-lg text-[#9AA3AF] max-w-2xl mx-auto leading-relaxed">
          Three recent projects, and the problem each one had to solve. Every
          site is live — read the approach here, then go and judge the result
          for yourself.
        </p>
      </section>

      {/* Card Grid */}
      <section className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {caseStudies.map((cs) => (
          <Link
            key={cs.slug}
            href={`/case-studies/${cs.slug}`}
            className="group bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl overflow-hidden flex flex-col transition-colors hover:border-[#40E0FF]/30"
          >
            <Image
              src={cs.image}
              alt={cs.imageAlt}
              width={1200}
              height={667}
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
              className="w-full h-auto border-b border-white/[0.07]"
            />

            <div className="p-7 flex flex-col flex-1">
              <div className="font-[family-name:var(--font-mono)] flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider mb-4">
                <span className="rounded-full border border-[#40E0FF]/20 bg-[#40E0FF]/10 px-3 py-1 font-bold text-[#40E0FF]">
                  {cs.sector}
                </span>
                <span className="text-[#8B94A1]">{cs.location}</span>
              </div>

              <h2 className="font-[family-name:var(--font-sora)] text-lg font-bold text-white mb-3">
                {cs.clientName}
              </h2>

              <p className="text-[#9AA3AF] text-sm leading-relaxed mb-6 flex-1">
                {cs.summary}
              </p>

              <div className="flex items-center gap-2 text-sm font-semibold text-[#40E0FF]">
                Read the case study
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </Link>
        ))}
      </section>
    </main>
  );
}
