import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { caseStudies } from "@/data/case-studies";
import LeadCaptureForm from "@/components/forms/LeadCaptureForm";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  return caseStudies.map((cs) => ({ slug: cs.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cs = caseStudies.find((c) => c.slug === slug);
  if (!cs) return {};

  return {
    title: `${cs.clientName} — ${cs.sector} in ${cs.location} | Case Study`,
    description: cs.summary.slice(0, 160),
  };
}

export default async function CaseStudyPage({ params }: Props) {
  const { slug } = await params;
  const cs = caseStudies.find((c) => c.slug === slug);
  if (!cs) notFound();

  return (
    <main className="px-6 pt-28 pb-20">
      {/* Hero */}
      <section className="max-w-4xl mx-auto mb-12">
        <div className="font-[family-name:var(--font-mono)] flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-wider mb-6">
          <span className="rounded-full border border-[#40E0FF]/20 bg-[#40E0FF]/10 px-3 py-1 font-bold text-[#40E0FF]">
            {cs.sector}
          </span>
          <span className="text-[#8B94A1]">{cs.location}</span>
          <span className="text-[#8B94A1]">Launched {cs.launched}</span>
        </div>
        <h1 className="font-[family-name:var(--font-sora)] text-4xl sm:text-5xl font-bold text-white mb-5">
          {cs.clientName}
        </h1>
        <p className="text-lg text-[#9AA3AF] leading-relaxed max-w-3xl">
          {cs.summary}
        </p>
      </section>

      {/* Live site screenshot */}
      <section className="max-w-4xl mx-auto mb-16">
        <a
          href={cs.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Visit ${cs.clientName} (opens in a new tab)`}
          className="group block rounded-2xl overflow-hidden border border-white/[0.07] bg-[#0B0D10] transition-colors hover:border-[#40E0FF]/40 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#40E0FF]"
        >
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
            <span className="size-2.5 rounded-full bg-[#FF5F57]" />
            <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
            <span className="size-2.5 rounded-full bg-[#28C840]" />
            <span className="font-[family-name:var(--font-mono)] ml-3 truncate text-[11px] text-[#8B94A1]">
              {cs.displayUrl}
            </span>
          </div>
          <Image
            src={cs.image}
            alt={cs.imageAlt}
            width={1200}
            height={667}
            sizes="(max-width: 1024px) 100vw, 56rem"
            preload
            className="w-full h-auto"
          />
        </a>
      </section>

      {/* At a glance */}
      <section className="max-w-4xl mx-auto mb-16">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {cs.facts.map((fact) => (
            <div
              key={fact.label}
              className="bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl p-8 text-center"
            >
              <p className="font-[family-name:var(--font-sora)] text-2xl sm:text-3xl font-bold text-[#40E0FF] mb-2">
                {fact.value}
              </p>
              <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#8B94A1]">
                {fact.label}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Problem */}
      <section className="max-w-4xl mx-auto mb-16">
        <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
          — The Problem
        </p>
        <h2 className="font-[family-name:var(--font-sora)] text-2xl sm:text-3xl font-bold text-white mb-6">
          Where they were <span className="text-[#40E0FF]">before</span>
        </h2>
        <div className="bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl p-8">
          <p className="text-[#9AA3AF] text-[16px] leading-relaxed">
            {cs.problem}
          </p>
        </div>
      </section>

      {/* Solution */}
      <section className="max-w-4xl mx-auto mb-16">
        <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
          — The Solution
        </p>
        <h2 className="font-[family-name:var(--font-sora)] text-2xl sm:text-3xl font-bold text-white mb-6">
          What we <span className="text-[#40E0FF]">did</span>
        </h2>
        <div className="bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl p-8">
          <p className="text-[#9AA3AF] text-[16px] leading-relaxed">
            {cs.solution}
          </p>
        </div>
      </section>

      {/* Scope */}
      <section className="max-w-4xl mx-auto mb-16">
        <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
          — The Build
        </p>
        <h2 className="font-[family-name:var(--font-sora)] text-2xl sm:text-3xl font-bold text-white mb-6">
          What went <span className="text-[#40E0FF]">into it</span>
        </h2>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3 bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl p-8">
          {cs.scope.map((item) => (
            <li
              key={item}
              className="flex items-start gap-3 text-[#9AA3AF] text-[15px]"
            >
              <Check className="size-4 shrink-0 mt-1 text-[#40E0FF]" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/*
        Results render only when measured figures exist. These are recent
        launches with no outcome data yet, so the section is intentionally
        absent rather than filled with estimates.
      */}
      {cs.results && cs.results.length > 0 && (
        <section className="max-w-4xl mx-auto mb-16">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
            — The Results
          </p>
          <h2 className="font-[family-name:var(--font-sora)] text-2xl sm:text-3xl font-bold text-white mb-8">
            Numbers that <span className="text-[#40E0FF]">matter</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {cs.results.map((stat) => (
              <div
                key={stat.label}
                className="bg-[#0B0D10]/80 border border-white/[0.07] rounded-2xl p-8 text-center"
              >
                <p className="font-[family-name:var(--font-sora)] text-3xl sm:text-4xl font-bold text-[#40E0FF] mb-2">
                  {stat.value}
                </p>
                <p className="font-[family-name:var(--font-mono)] text-[11px] tracking-wider uppercase text-[#8B94A1]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* See it live */}
      <section className="max-w-4xl mx-auto mb-24 flex flex-col sm:flex-row items-center justify-between gap-6 rounded-2xl border border-white/[0.07] bg-[#0B0D10]/80 px-8 py-10">
        <div>
          <h2 className="font-[family-name:var(--font-sora)] text-xl font-bold text-white mb-2">
            See it for yourself
          </h2>
          <p className="text-[#9AA3AF] text-sm">
            The site is live. Have a look around and judge the work directly.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <a
            href={cs.url}
            target="_blank"
            rel="noopener noreferrer"
            className="font-[family-name:var(--font-sora)] inline-flex items-center gap-2 rounded-lg bg-[#40E0FF] px-5 py-3 text-sm font-semibold text-[#0B1D3A] transition-colors hover:bg-[#40E0FF]/85"
          >
            {cs.displayUrl}
            <ArrowUpRight className="size-4" />
          </a>
          <Link
            href="/work"
            className="font-[family-name:var(--font-sora)] inline-flex items-center rounded-lg border border-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#40E0FF]/40 hover:text-[#40E0FF]"
          >
            All our work
          </Link>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto bg-[#0B0D10]/80 border border-[#40E0FF]/20 rounded-2xl p-10 sm:p-14 shadow-[0_0_60px_rgba(64,224,255,0.06)]">
        <div className="text-center mb-8">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-3">
            — Your Turn
          </p>
          <h2 className="font-[family-name:var(--font-sora)] text-3xl sm:text-4xl font-bold text-white mb-4">
            Want something like{" "}
            <span className="text-[#40E0FF]">this?</span>
          </h2>
          <p className="text-[#9AA3AF] max-w-xl mx-auto">
            Get a free website review and find out how we&apos;d approach your
            business.
          </p>
        </div>
        <LeadCaptureForm
          prefilledTrade={cs.formTrade}
          prefilledTown={cs.formTown}
        />
      </section>
    </main>
  );
}
