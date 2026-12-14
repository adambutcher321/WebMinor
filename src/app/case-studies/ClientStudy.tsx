import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { ArticleSchema, BreadcrumbSchema } from "@/components/seo/JsonLd";
import s from "./case-studies.module.css";

/* The shared shell for a client case study, so each client's page file is
   nothing but its own facts. PrintMinor's page is deliberately left as its
   own file: it carries a sister-business disclosure and a rankings section
   that no other study has, and it was signed off in that form.

   The rule every page built on this must keep: each fact is either visible
   on the client's live site on the date in `captured`, or was supplied by
   Adam. No sales figures, no enquiry counts and no customer quotes unless
   the client has signed them off. */

export interface Shot {
  src: string;
  alt: string;
  caption: string;
  w: number;
  h: number;
}

export interface ClientStudyProps {
  /** This page's path, e.g. /case-studies/eye-love-frames. */
  path: string;
  /** ISO date this study was published. */
  published: string;
  /** Small line above the title, e.g. "Case study · Client". */
  eyebrow: string;
  title: string;
  /** One or two sentences under the title. */
  intro: string;
  spec: { term: string; value: string }[];
  hero: Shot;
  /** "The job": what the client needed, in paragraphs. */
  job: string[];
  /** "The build": what we made, one entry per part. */
  builds: { title: string; body: string }[];
  /** Full-width shots shown after the build. */
  shots?: Shot[];
  /** Phone shots, shown two-up. */
  phones?: Shot[];
  /** Closing note under the shots, e.g. what the screenshots do and don't show. */
  note?: string;
  /** Structured data and the outward link. */
  schema: { headline: string; description: string; siteName: string; siteUrl: string };
  visit: { label: string; url: string };
  cta: { heading: string; body: string };
}

function Figure({ shot, sizes, preload }: { shot: Shot; sizes: string; preload?: boolean }) {
  return (
    <figure>
      <div className="overflow-hidden rounded-2xl border border-[#F5F7FA]/10 bg-[#151A21]">
        <Image
          src={shot.src}
          alt={shot.alt}
          width={shot.w}
          height={shot.h}
          sizes={sizes}
          preload={preload}
          className="block h-auto w-full"
        />
      </div>
      <figcaption className={s.micro} style={{ marginTop: 14, letterSpacing: "0.08em" }}>
        {shot.caption}
      </figcaption>
    </figure>
  );
}

function Panel({ label, children, mb }: { label: string; children: React.ReactNode; mb: number }) {
  return (
    <section className={s.panel} style={{ marginBottom: mb }}>
      <div className="grid grid-cols-1 lg:grid-cols-[168px_1fr] gap-x-10 gap-y-6">
        <p className={s.micro}>{label}</p>
        <div style={{ maxWidth: "64ch" }}>{children}</div>
      </div>
    </section>
  );
}

export default function ClientStudy({
  path,
  published,
  eyebrow,
  title,
  intro,
  spec,
  hero,
  job,
  builds,
  shots = [],
  phones = [],
  note,
  schema,
  visit,
  cta,
}: ClientStudyProps) {
  return (
    <main className="px-6 pt-28 pb-24 relative">
      <ArticleSchema
        headline={schema.headline}
        description={schema.description}
        path={path}
        image={hero.src}
        datePublished={published}
        about={{ "@type": "WebSite", name: schema.siteName, url: schema.siteUrl }}
      />
      <BreadcrumbSchema
        trail={[
          { name: "Work", path: "/case-studies" },
          { name: schema.siteName, path },
        ]}
      />
      <div className={s.ground} aria-hidden="true" />
      <div className="max-w-[1280px] mx-auto">
        <section style={{ paddingBottom: 56 }}>
          <p className={`${s.micro} ${s.microAccent}`}>— {eyebrow}</p>
          <h1 className={s.display} style={{ marginTop: 24, maxWidth: "18ch" }}>
            {title}
          </h1>
          <p className={s.body} style={{ marginTop: 32, maxWidth: "60ch" }}>
            {intro}
          </p>
          <hr className={s.rule} style={{ marginTop: 56 }} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-10 gap-y-8" style={{ paddingTop: 28 }}>
            {spec.map((item) => (
              <div key={item.term}>
                <p className={`${s.micro} ${s.specTerm}`}>{item.term}</p>
                {/* A value like a long domain has no break opportunity, and
                    the spec is two columns wide on a phone: let it break
                    rather than push the page sideways. */}
                <p
                  className={`${s.micro} ${s.microInk}`}
                  style={{ marginTop: 10, overflowWrap: "anywhere" }}
                >
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section style={{ paddingBottom: 72 }}>
          <Figure shot={hero} sizes="(max-width: 1280px) 92vw, 1280px" preload />
        </section>

        <Panel label="The job" mb={72}>
          {job.map((p, i) => (
            <p key={p} className={s.body} style={{ marginTop: i === 0 ? 0 : 20 }}>
              {p}
            </p>
          ))}
        </Panel>

        <Panel label="The build" mb={56}>
          <dl>
            {builds.map((b, i) => (
              <div key={b.title} style={{ marginTop: i === 0 ? 0 : 28 }}>
                <dt className="text-[18px] font-semibold text-[#F5F7FA]">{b.title}</dt>
                <dd className={s.body} style={{ marginTop: 8 }}>
                  {b.body}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>

        {(shots.length > 0 || phones.length > 0) && (
          <section className="grid grid-cols-1 gap-10" style={{ marginBottom: note ? 40 : 72 }}>
            {shots.map((shot) => (
              <Figure key={shot.src} shot={shot} sizes="(max-width: 1280px) 92vw, 1280px" />
            ))}
            {phones.length > 0 && (
              <div className="grid grid-cols-2 gap-6 sm:gap-10 max-w-[760px]">
                {phones.map((shot) => (
                  <Figure key={shot.src} shot={shot} sizes="(max-width: 640px) 44vw, 360px" />
                ))}
              </div>
            )}
          </section>
        )}

        {note && (
          <p className={s.small} style={{ marginBottom: 72, maxWidth: "64ch" }}>
            {note}
          </p>
        )}

        <section className={s.panel}>
          <div className="max-w-2xl">
            <h2 className={s.section}>{cta.heading}</h2>
            <p className={s.small} style={{ marginTop: 20 }}>
              {cta.body}
            </p>
          </div>
          <div className="flex flex-wrap gap-x-10 gap-y-5" style={{ marginTop: 32 }}>
            <Link href="/contact" className={`${s.micro} ${s.textLink}`}>
              Talk to us about yours
              <ArrowRight width={14} height={14} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <a href={visit.url} target="_blank" rel="noopener" className={`${s.micro} ${s.textLink}`}>
              {visit.label}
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
