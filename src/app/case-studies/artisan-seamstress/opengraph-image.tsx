import { shareCard, shareSize, shareContentType } from '@/lib/og/shareCard';

export const size = shareSize;
export const contentType = shareContentType;
export const alt = 'The Artisan Seamstress case study from WebMinor';

export default async function Image() {
  return shareCard({ label: 'Case study · Client', title: 'The Artisan Seamstress, a workroom website in Wembury' });
}
