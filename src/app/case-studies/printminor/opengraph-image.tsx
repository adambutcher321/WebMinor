import { shareCard, shareSize, shareContentType } from '@/lib/og/shareCard';

export const size = shareSize;
export const contentType = shareContentType;
export const alt = 'PrintMinor case study from WebMinor';

export default async function Image() {
  return shareCard({ label: 'Case study · Sister business', title: 'PrintMinor, an online print shop built in Saltash' });
}
