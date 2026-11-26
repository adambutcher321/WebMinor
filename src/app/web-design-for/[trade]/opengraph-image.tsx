import { tradePages } from '@/data/tradePages';
import { shareCard, shareSize, shareContentType } from '@/lib/og/shareCard';

export const size = shareSize;
export const contentType = shareContentType;
export const alt = 'Web design for local businesses in Cornwall and Devon, from WebMinor';

export function generateStaticParams() {
  return tradePages.map((t) => ({ trade: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ trade: string }> }) {
  const { trade: slug } = await params;
  const trade = tradePages.find((t) => t.slug === slug);
  return shareCard({ label: 'Web design · Cornwall and Devon', title: trade?.h1 ?? 'Websites for local businesses' });
}
