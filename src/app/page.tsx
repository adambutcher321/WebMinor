import HomeWorld from './HomeWorld';
import GoogleReviews from '@/components/sections/GoogleReviews';
import HomeCrawlMirror from '@/components/sections/HomeCrawlMirror';

export default function HomePage() {
  return <HomeWorld reviews={<GoogleReviews />} mirror={<HomeCrawlMirror />} />;
}
