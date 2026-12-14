import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { workProjects } from "@/data/work";

export const metadata: Metadata = {
  title: "Our Work — Websites Built by WebMinor",
  description:
    "Live websites built by WebMinor for businesses across Devon and Cornwall — commercial waste, soft furnishings and independent retail. See the real sites, not mockups.",
};

export default function WorkPage() {
  return (
    <main className="px-6 pt-28 pb-24">
      {/* Hero */}
      <section className="max-w-5xl mx-auto text-center mb-20">
        <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-4">
          — Our Work
        </p>
        <h1 className="font-[family-name:var(--font-sora)] text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-[1.1]">
          Real sites. <span className="text-[#40E0FF]">Live right now.</span>
        </h1>
        <p className="text-lg text-[#9AA3AF] max-w-2xl mx-auto leading-relaxed">
          Every site below is in the wild, earning its keep for a business in
          the South West. No mockups, no concept work — click any of them and
          you&apos;ll land on the real thing.
        </p>

        <dl className="mt-12 flex flex-wrap items-center justify-center gap-x-12 gap-y-6">
          {[
            { value: `${workProjects.length}`, label: "Sites live" },
            { value: "Devon & Cornwall", label: "Where they trade" },
            { value: "Built bespoke", label: "No templates" },
          ].map((stat) => (
            <div key={stat.label} className="text-center">
              <dt className="font-[family-name:var(--font-sora)] text-xl font-bold text-white">
                {stat.value}
              </dt>
              <dd className="font-[family-name:var(--font-mono)] mt-1 text-[11px] uppercase tracking-[0.15em] text-[#8B94A1]">
                {stat.label}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Projects */}
      <section className="max-w-6xl mx-auto flex flex-col gap-20 lg:gap-28">
        {workProjects.map((project, index) => {
          const flipped = index % 2 === 1;

          return (
            <article
              key={project.slug}
              className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center rounded-3xl border border-white/[0.07] bg-[#0B0D10]/85 backdrop-blur-md p-6 sm:p-8 lg:p-12"
            >
              {/* Screenshot */}
              <div
                className={`lg:col-span-7 ${
                  flipped ? "lg:order-2" : "lg:order-1"
                }`}
              >
                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Visit ${project.clientName} (opens in a new tab)`}
                  className="group block relative rounded-2xl overflow-hidden border border-white/[0.07] bg-[#0B0D10] transition-all duration-300 hover:border-[#40E0FF]/40 hover:shadow-2xl hover:shadow-[#40E0FF]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#40E0FF]"
                >
                  {/* Browser chrome */}
                  <div className="flex items-center gap-2 px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
                    <span className="size-2.5 rounded-full bg-[#FF5F57]" />
                    <span className="size-2.5 rounded-full bg-[#FEBC2E]" />
                    <span className="size-2.5 rounded-full bg-[#28C840]" />
                    <span className="font-[family-name:var(--font-mono)] ml-3 truncate text-[11px] text-[#8B94A1]">
                      {project.displayUrl}
                    </span>
                  </div>

                  <Image
                    src={project.image}
                    alt={project.imageAlt}
                    width={1200}
                    height={667}
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    preload={index === 0}
                    className="w-full h-auto transition-transform duration-500 group-hover:scale-[1.02]"
                  />

                  {/* Hover veil */}
                  <span className="pointer-events-none absolute inset-0 flex items-end justify-end p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="font-[family-name:var(--font-mono)] inline-flex items-center gap-2 rounded-lg bg-[#40E0FF] px-4 py-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0B1D3A]">
                      Visit site <ArrowUpRight className="size-3.5" />
                    </span>
                  </span>
                </a>

                {/* Palette + typefaces */}
                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <div className="flex items-center gap-2">
                    {project.palette.map((swatch) => (
                      <span
                        key={swatch.hex}
                        title={`${swatch.name} ${swatch.hex}`}
                        className="size-5 rounded-full border border-white/15"
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                  <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.12em] text-[#8B94A1]">
                    {project.typefaces.join(" · ")}
                  </p>
                </div>
              </div>

              {/* Detail */}
              <div
                className={`lg:col-span-5 ${
                  flipped ? "lg:order-1" : "lg:order-2"
                }`}
              >
                <div className="font-[family-name:var(--font-mono)] flex flex-wrap items-center gap-3 text-[11px] uppercase tracking-[0.15em] mb-5">
                  <span className="rounded-full border border-[#40E0FF]/20 bg-[#40E0FF]/10 px-3 py-1 font-bold text-[#40E0FF]">
                    {project.sector}
                  </span>
                  <span className="text-[#8B94A1]">{project.location}</span>
                </div>

                <h2 className="font-[family-name:var(--font-sora)] text-2xl sm:text-3xl font-bold text-white mb-2">
                  {project.clientName}
                </h2>
                <p className="font-[family-name:var(--font-sora)] text-lg text-[#40E0FF] mb-5">
                  {project.headline}
                </p>

                <p className="text-[#9AA3AF] leading-relaxed mb-4">
                  {project.summary}
                </p>
                <p className="text-sm text-[#8B94A1] leading-relaxed mb-7">
                  {project.brief}
                </p>

                {/* Highlights */}
                <dl className="grid grid-cols-3 gap-4 mb-7 border-y border-white/[0.07] py-5">
                  {project.highlights.map((item) => (
                    <div key={item.label}>
                      <dt className="font-[family-name:var(--font-sora)] text-sm font-bold text-white leading-snug">
                        {item.value}
                      </dt>
                      <dd className="font-[family-name:var(--font-mono)] mt-1 text-[10px] uppercase tracking-[0.1em] text-[#8B94A1] leading-relaxed">
                        {item.label}
                      </dd>
                    </div>
                  ))}
                </dl>

                {/* Delivered */}
                <p className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.15em] text-[#8B94A1] mb-3">
                  What we built
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2 mb-8">
                  {project.delivered.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-sm text-[#9AA3AF]"
                    >
                      <Check className="size-4 shrink-0 mt-0.5 text-[#40E0FF]" />
                      {item}
                    </li>
                  ))}
                </ul>

                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-[family-name:var(--font-sora)] inline-flex items-center gap-2 rounded-lg border border-white/10 px-5 py-3 text-sm font-semibold text-white transition-colors hover:border-[#40E0FF]/40 hover:text-[#40E0FF]"
                >
                  {project.displayUrl}
                  <ArrowUpRight className="size-4" />
                </a>
              </div>
            </article>
          );
        })}
      </section>

      {/* CTA */}
      <section className="max-w-3xl mx-auto mt-28 text-center rounded-2xl border border-white/[0.07] bg-[#0B0D10]/80 px-8 py-14">
        <h2 className="font-[family-name:var(--font-sora)] text-2xl sm:text-3xl font-bold text-white mb-4">
          Want one of these for your business?
        </h2>
        <p className="text-[#9AA3AF] leading-relaxed mb-8 max-w-xl mx-auto">
          Tell us what you do and who you need to reach. We&apos;ll show you
          exactly what we&apos;d build, and what it would cost, before you
          commit to anything.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/free-website-review"
            className="font-[family-name:var(--font-sora)] inline-flex items-center justify-center rounded-lg bg-[#40E0FF] px-6 py-3 text-sm font-semibold text-[#0B1D3A] transition-colors hover:bg-[#40E0FF]/85"
          >
            Get my free website review
          </Link>
          <Link
            href="/pricing"
            className="font-[family-name:var(--font-sora)] inline-flex items-center justify-center rounded-lg border border-white/10 px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#40E0FF]/40 hover:text-[#40E0FF]"
          >
            See pricing
          </Link>
        </div>
      </section>
    </main>
  );
}
