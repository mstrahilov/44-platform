import StoreApp from '@/components/StoreApp';
import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata({ title: 'Music', description: 'Browse music from 44OS creators.', path: '/music' });

export default function MusicPage() {
  return <StoreApp category="music" standalone />;
}
