import { shareCard, shareSize, shareContentType } from '@/lib/og/shareCard';

export const size = shareSize;
export const contentType = shareContentType;
export const alt = 'SW Food Waste Collection case study from WebMinor';

export default async function Image() {
  return shareCard({ label: 'Case study · Client', title: 'SW Food Waste Collection, a trade waste website in Plymouth' });
}
