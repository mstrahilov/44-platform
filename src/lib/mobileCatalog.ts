import { getProductExperience } from '@/lib/experience';

type CatalogShape = {
  experience_type?: string | null;
  item_type?: string | null;
  fulfillment_type?: string | null;
  browse_type?: { label?: string | null; slug?: string | null } | null;
};

export const MOBILE_MUSIC_FORMATS = ['Album', 'Single', 'Mixtape', 'EP'] as const;
export type MobileMusicFormat = typeof MOBILE_MUSIC_FORMATS[number];

export function isMobileCatalogItem(product: CatalogShape) {
  const experience = getProductExperience(product);
  return experience !== 'book' && experience !== 'interactive';
}

export function mobileMusicFormat(product: CatalogShape): MobileMusicFormat | null {
  if (getProductExperience(product) !== 'music') return null;
  const values = [product.browse_type?.label, product.item_type, product.browse_type?.slug];
  for (const value of values) {
    const normalized = value?.trim().toLowerCase().replace(/[^a-z0-9]/g, '');
    if (normalized === 'song' || normalized === 'track') return 'Single';
    const match = MOBILE_MUSIC_FORMATS.find(format => format.toLowerCase() === normalized);
    if (match) return match;
  }
  return null;
}
