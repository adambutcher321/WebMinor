import type { ReactNode } from "react";
import Link from "next/link";
import { LEGAL_LAST_UPDATED } from "@/lib/site";

interface LegalLayoutProps {
  title: string;
  intro: string;
  children: ReactNode;
}

/**
 * Shared shell for the privacy, terms and cookie pages so they stay
 * visually consistent and are styled once rather than three times.
 */
export default function LegalLayout({
  title,
  intro,
  children,
}: LegalLayoutProps) {
  return (
    <main className="px-6 pt-28 pb-24">
      <article className="max-w-3xl mx-auto">
        <header className="mb-12">
          <p className="font-[family-name:var(--font-mono)] text-sm text-[#40E0FF] tracking-wider uppercase mb-4">
            — Legal
          </p>
          <h1 className="font-[family-name:var(--font-sora)] text-4xl sm:text-5xl font-bold text-white mb-5">
            {title}
          </h1>
          <p className="text-lg text-[#9AA3AF] leading-relaxed">{intro}</p>
          <p className="font-[family-name:var(--font-mono)] mt-6 text-[11px] uppercase tracking-[0.15em] text-[#8B94A1]">
            Last updated {LEGAL_LAST_UPDATED}
          </p>
        </header>

        <div className="rounded-2xl border border-white/[0.07] bg-[#0B0D10]/85 backdrop-blur-md p-8 sm:p-10 space-y-10">
          {children}
        </div>

        <nav
          aria-label="Other legal pages"
          className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3"
        >
          {[
            { href: "/privacy", label: "Privacy Policy" },
            { href: "/terms", label: "Terms of Service" },
            { href: "/cookies", label: "Cookie Policy" },
            { href: "/contact", label: "Contact us" },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-[family-name:var(--font-mono)] text-[11px] uppercase tracking-[0.12em] text-[#8B94A1] transition-colors hover:text-[#40E0FF]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </article>
    </main>
  );
}

/** A titled section within a legal document. */
export function LegalSection({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h2 className="font-[family-name:var(--font-sora)] text-xl font-bold text-white">
        {heading}
      </h2>
      <div className="space-y-4 text-[15px] leading-relaxed text-[#9AA3AF] [&_a]:text-[#40E0FF] [&_a:hover]:underline [&_strong]:text-white [&_strong]:font-semibold">
        {children}
      </div>
    </section>
  );
}

/** Bulleted list with the site's styling. */
export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="space-y-2 pl-5">
      {items.map((item, i) => (
        <li key={i} className="list-disc marker:text-[#40E0FF]/60">
          {item}
        </li>
      ))}
    </ul>
  );
}
