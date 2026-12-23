import CreatorsBrowsePage from '@/components/CreatorsBrowsePage';
import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata({ title: 'Creators', description: 'Browse 44OS creators.', path: '/creators' });

export default function CreatorsPage() {
  return <CreatorsBrowsePage />;
}
