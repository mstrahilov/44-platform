'use client';

import { memo, type ComponentPropsWithoutRef } from 'react';
import { isOptimizablePublicArtwork } from '@/lib/publicArtwork';

export const CATALOG_ARTWORK_SIZES = '(max-width: 768px) 48vw, (max-width: 1100px) 33vw, 320px';
export const DETAIL_ARTWORK_SIZES = '(max-width: 768px) 70vw, 370px';

/**
 * Supabase artwork is intentionally loaded directly. Vercel's image optimizer
 * has a finite quota and can return a 402 for otherwise valid public artwork;
 * CSS backgrounds have no error event to recover from, so bypassing it keeps
 * artwork-derived backdrops reliable on mobile and production.
 */
export function artworkBackdrop(src: string) {
  return `url(${JSON.stringify(src)})`;
}

type ArtworkProps = Omit<ComponentPropsWithoutRef<'img'>, 'src' | 'alt' | 'sizes' | 'srcSet' | 'onError'> & {
  src: string;
  alt: string;
  sizes: string;
};

export const PublicArtwork = memo(function PublicArtwork({ src, alt, sizes, loading = 'lazy', decoding = 'async', ...props }: ArtworkProps) {
  const optimizable = isOptimizablePublicArtwork(src);
  // Keep public Supabase artwork on its direct URL. This avoids consuming the
  // hosted optimizer quota while preserving a responsive layout via `sizes`.
  const directSrc = src;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      alt={alt}
      loading={loading}
      decoding={decoding}
      sizes={sizes}
      src={directSrc}
      // Supabase serves ACAO:* for public artwork, which keeps direct images
      // readable by the canvas-based profile color sampler.
      crossOrigin={optimizable ? 'anonymous' : undefined}
    />
  );
});
