import { posts } from '@/data/blog';
import { shareCard, shareSize, shareContentType } from '@/lib/og/shareCard';

export const size = shareSize;
export const contentType = shareContentType;
export const alt = 'A WebMinor blog post';

export function generateStaticParams() {
  return posts.map((post) => ({ slug: post.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = posts.find((p) => p.slug === slug);
  return shareCard({ label: 'WebMinor blog', title: post?.title ?? 'WebMinor blog' });
}
