'use client';

import { memo, useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
import { isOptimizablePublicArtwork } from '@/lib/publicArtwork';
import { queueHomeArtwork } from '@/lib/homeArtworkQueue';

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
  deferUntilNearViewport?: boolean;
  thumbnailItemId?: string;
};

export const PublicArtwork = memo(function PublicArtwork({ src, alt, sizes, loading = 'lazy', decoding = 'async', deferUntilNearViewport = false, thumbnailItemId, ...props }: ArtworkProps) {
  const optimizable = isOptimizablePublicArtwork(src);
  // Keep public Supabase artwork on its direct URL. This avoids consuming the
  // hosted optimizer quota while preserving a responsive layout via `sizes`.
  const directSrc = src;
  const [failedThumbnail, setFailedThumbnail] = useState<string | null>(null);
  const thumbnail = thumbnailItemId && optimizable ? `/api/artwork/cover/${encodeURIComponent(thumbnailItemId)}` : null;
  const useThumbnail = Boolean(thumbnail && failedThumbnail !== `${thumbnail}:${src}`);

  if (deferUntilNearViewport) {
    return <HomeArtwork key={`${thumbnail ?? ''}:${src}`} src={src} thumbnail={thumbnail} alt={alt} sizes={sizes} decoding={decoding} crossOrigin={optimizable ? 'anonymous' : undefined} {...props} />;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      alt={alt}
      loading={loading}
      decoding={decoding}
      sizes={sizes}
      src={useThumbnail ? thumbnail! : directSrc}
      onError={() => {
        if (useThumbnail) setFailedThumbnail(`${thumbnail}:${src}`);
      }}
      // Supabase serves ACAO:* for public artwork, which keeps direct images
      // readable by the canvas-based profile color sampler.
      crossOrigin={optimizable ? 'anonymous' : undefined}
    />
  );
});

function HomeArtwork({ src, thumbnail, alt, sizes, decoding, style, onLoad, ...props }: Omit<ArtworkProps, 'deferUntilNearViewport' | 'thumbnailItemId'> & { thumbnail: string | null }) {
  const imageRef = useRef<HTMLImageElement>(null);
  const finishRef = useRef<(() => void) | undefined>(undefined);
  const [source, setSource] = useState<string>();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!imageRef.current) return;
    return queueHomeArtwork(imageRef.current, finish => {
      finishRef.current = finish;
      setSource(thumbnail ?? src);
    });
  }, [src, thumbnail]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      ref={imageRef}
      alt={alt}
      sizes={sizes}
      loading="eager"
      decoding={decoding}
      src={source}
      style={{ ...style, visibility: ready ? style?.visibility : 'hidden' }}
      onLoad={event => {
        onLoad?.(event);
        const image = event.currentTarget;
        void (image.decode?.() ?? Promise.resolve()).catch(() => {}).then(() => {
          if (imageRef.current === image && image.naturalWidth > 0) setReady(true);
          finishRef.current?.();
        });
      }}
      onError={() => {
        if (thumbnail && source === thumbnail && thumbnail !== src) {
          setSource(src);
        } else {
          finishRef.current?.();
        }
      }}
    />
  );
}
