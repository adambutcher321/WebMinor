import { towns, townPlace } from '@/data/towns';
import { shareCard, shareSize, shareContentType } from '@/lib/og/shareCard';

export const size = shareSize;
export const contentType = shareContentType;
export const alt = 'Free website design from WebMinor in Saltash';

export function generateStaticParams() {
  return towns.map((t) => ({ town: t.slug }));
}

export default async function Image({ params }: { params: Promise<{ town: string }> }) {
  const { town: slug } = await params;
  const town = towns.find((t) => t.slug === slug);
  return shareCard({
    label: town ? townPlace(town) : 'Cornwall and Devon',
    title: `Web design in ${town?.displayName ?? 'Cornwall and Devon'}`,
    footer: 'Designed free · hosting £50 a month + VAT · webminor.co.uk',
  });
}
