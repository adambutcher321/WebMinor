import { posts } from '@/data/blog';

/* RSS 2.0 for the blog, built once at build time from the same data as the
   pages. Linked from every page's <head> through the root layout's
   alternates. Full text goes in content:encoded with site-relative links
   made absolute, so a feed reader's links work outside the site. */

export const dynamic = 'force-static';

const SITE = 'https://www.webminor.co.uk';

const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Noon UK time on the post's day, so the date reads the same in any zone. */
const rfc822 = (day: string) => new Date(`${day}T12:00:00Z`).toUTCString();

const absolute = (html: string) => html.replace(/href="\//g, `href="${SITE}/`);

export function GET() {
  const items = posts
    .map((post) => {
      const url = `${SITE}/blog/${post.slug}`;
      return `    <item>
      <title>${escape(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${rfc822(post.date)}</pubDate>
      <dc:creator>Adam Butcher</dc:creator>
      <description>${escape(post.excerpt)}</description>
      <content:encoded><![CDATA[${absolute(post.content).replace(/]]>/g, ']]]]><![CDATA[>')}]]></content:encoded>
    </item>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>WebMinor blog</title>
    <link>${SITE}/blog</link>
    <atom:link href="${SITE}/feed.xml" rel="self" type="application/rss+xml" />
    <description>Plain-English guides on websites, local SEO and Google for local businesses in Cornwall and Devon, from WebMinor in Saltash.</description>
    <language>en-GB</language>
    <lastBuildDate>${rfc822(posts[0].updated ?? posts[0].date)}</lastBuildDate>
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
  });
}
