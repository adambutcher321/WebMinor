import { shareCard, shareSize, shareContentType } from '@/lib/og/shareCard';

export const size = shareSize;
export const contentType = shareContentType;
export const alt = 'Eye Love Frames case study from WebMinor';

export default async function Image() {
  return shareCard({ label: 'Case study · Client', title: 'Eye Love Frames, an eyewear studio website in Saltash' });
}
