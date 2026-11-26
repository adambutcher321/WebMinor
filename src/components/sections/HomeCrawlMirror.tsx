import Link from 'next/link';
import { posts } from '@/data/blog';
import { tradePages } from '@/data/tradePages';
import { techStack } from '@/data/tech-stack';
import { clientStudies, conceptBuilds } from '@/app/case-studies/work-entries';
import { COMPARE_PATH } from '@/data/tradeLinks';

/* The homepage's visible tail (work strip, tech strip, footer) is portalled in
   after hydration, so crawlers that read only the server HTML (GPTBot,
   ClaudeBot, PerplexityBot, OAI-SearchBot) never saw its links: the service
   pages, the blog, the email address, the profiles and the work. This is the
   same content as plain links, rendered on the server and placed inside
   HomeWorld's visually hidden block. It is a server component handed in as a
   prop, so the post and trade copy it reads stays out of the browser bundle.
   Keep it in step with Footer.tsx, HomeWorkStrip.tsx and HomeTechStrip.tsx. */

export default function HomeCrawlMirror() {
  const latest = posts.slice(0, 3);
  return (
    <>
      <section aria-label="Work">
        <h2>Work</h2>
        <ul>
          {clientStudies.map((entry) => (
            <li key={entry.href}>
              <Link href={entry.href}>{entry.name} case study: {entry.disciplines}</Link>
            </li>
          ))}
          {conceptBuilds.map((entry) => (
            <li key={entry.href}>
              <Link href={entry.href}>{entry.name} concept build: {entry.disciplines}</Link>
            </li>
          ))}
        </ul>
        <Link href="/case-studies">All work</Link>
      </section>

      <section aria-label="From the blog">
        <h2>From the blog</h2>
        <ul>
          {latest.map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
            </li>
          ))}
        </ul>
        <Link href="/blog">All posts on the blog</Link>
      </section>

      <section aria-label="What your site is built with">
        <h2>What your site is built with</h2>
        <p>{techStack.map((t) => t.name).join(', ')}.</p>
      </section>

      <nav aria-label="Site links">
        <h2>Services</h2>
        <ul>
          <li><Link href="/services">All services</Link></li>
          <li><Link href="/services/web-design">Website design</Link></li>
          <li><Link href="/services/local-seo">Local SEO</Link></li>
          <li><Link href="/services/lead-generation">Google Ads</Link></li>
          <li><Link href="/services/google-business-profile">Google Business Profile</Link></li>
          <li><Link href={COMPARE_PATH}>Free website design vs pay monthly vs DIY builders</Link></li>
        </ul>
        <h2>Websites for</h2>
        <ul>
          {tradePages.map((t) => (
            <li key={t.slug}><Link href={`/web-design-for/${t.slug}`}>Websites for {t.name.toLowerCase()}</Link></li>
          ))}
        </ul>
        <h2>Company</h2>
        <ul>
          <li><Link href="/about">About</Link></li>
          <li><Link href="/case-studies">Work</Link></li>
          <li><Link href="/pricing">Pricing</Link></li>
          <li><Link href="/blog">Blog</Link></li>
          <li><Link href="/contact">Contact</Link></li>
          <li><Link href="/free-website-review">Free website review</Link></li>
        </ul>
        <h2>Legal</h2>
        <ul>
          <li><Link href="/privacy">Privacy Policy</Link></li>
          <li><Link href="/terms">Terms of Service</Link></li>
          <li><Link href="/cookies">Cookie Policy</Link></li>
        </ul>
      </nav>

      <section aria-label="Contact">
        <h2>Contact WebMinor</h2>
        <p>
          Phone <a href="tel:01752845258">01752 845258</a>. Email{' '}
          <a href="mailto:hello@webminor.co.uk">hello@webminor.co.uk</a>. Unit 3, Gwel Avon Business Park,
          Gilston Road, Saltash, Cornwall PL12 6TW.
        </p>
        <p>
          <a href="https://www.facebook.com/profile.php?id=61594867971057">WebMinor on Facebook</a>.{' '}
          <a href="https://www.instagram.com/webminor/">WebMinor on Instagram</a>.{' '}
          <a href="https://www.printminor.com/">Need print as well? Try PrintMinor</a>, cards, flyers and banners
          printed in Saltash.
        </p>
        <p>
          WebMinor is a trading name of Able Print Limited, registered in England and Wales under company number
          05143261. VAT number 432542811.
        </p>
      </section>
    </>
  );
}
