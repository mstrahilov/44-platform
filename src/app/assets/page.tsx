import StoreApp from '@/components/StoreApp';
import { buildPageMetadata } from '@/lib/metadata';

export const metadata = buildPageMetadata({ title: 'Assets', description: 'Browse assets from 44OS creators.', path: '/assets' });

export default function AssetsPage() {
  return <StoreApp category="sample-packs" standalone />;
}
