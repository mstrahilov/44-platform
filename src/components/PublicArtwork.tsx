'use client';

import { memo, useEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react';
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
  deferUntilNearViewport?: boolean;
  thumbnailItemId?: string;
};

// Delay the first request for distant Home covers without removing the source
// after it has loaded. Scrolling back must not trigger another request.
const artworkObservers = new WeakMap<Element | Document, { observer: IntersectionObserver; count: number }>();
const artworkVisibility = new Map<Element, (visible: boolean) => void>();

function observeArtwork(element: Element, onVisibility: (visible: boolean) => void) {
  if (!('IntersectionObserver' in window)) {
    onVisibility(true);
    return () => {};
  }
  // Home scrolls inside the app shell. Use that scroll container as the root
  // so the preload margin extends beyond its visible edges on iOS too.
  const root = element.closest('.app-main') ?? document;
  let group = artworkObservers.get(root);
  if (!group) {
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) artworkVisibility.get(entry.target)?.(entry.isIntersecting);
    }, { root, rootMargin: '600px 240px' });
    group = { observer, count: 0 };
    artworkObservers.set(root, group);
  }
  artworkVisibility.set(element, onVisibility);
  group.count++;
  group.observer.observe(element);
  return () => {
    group.observer.unobserve(element);
    artworkVisibility.delete(element);
    if (--group.count === 0) {
      group.observer.disconnect();
      artworkObservers.delete(root);
    }
  };
}

export const PublicArtwork = memo(function PublicArtwork({ src, alt, sizes, loading = 'lazy', decoding = 'async', deferUntilNearViewport = false, thumbnailItemId, ...props }: ArtworkProps) {
  const optimizable = isOptimizablePublicArtwork(src);
  // Keep public Supabase artwork on its direct URL. This avoids consuming the
  // hosted optimizer quota while preserving a responsive layout via `sizes`.
  const directSrc = src;
  const imageRef = useRef<HTMLImageElement>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(false);
  const [failedThumbnail, setFailedThumbnail] = useState<string | null>(null);
  const thumbnail = thumbnailItemId && optimizable ? `/api/artwork/cover/${encodeURIComponent(thumbnailItemId)}` : null;
  const useThumbnail = Boolean(thumbnail && failedThumbnail !== `${thumbnail}:${src}`);
  useEffect(() => {
    if (!deferUntilNearViewport || hasEnteredViewport || !imageRef.current) return;
    return observeArtwork(imageRef.current, visible => {
      if (visible) setHasEnteredViewport(true);
    });
  }, [deferUntilNearViewport, hasEnteredViewport]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      ref={imageRef}
      alt={alt}
      loading={deferUntilNearViewport ? 'eager' : loading}
      decoding={decoding}
      sizes={sizes}
      src={!deferUntilNearViewport || hasEnteredViewport ? (useThumbnail ? thumbnail! : directSrc) : undefined}
      onError={() => {
        if (useThumbnail) setFailedThumbnail(`${thumbnail}:${src}`);
      }}
      // Supabase serves ACAO:* for public artwork, which keeps direct images
      // readable by the canvas-based profile color sampler.
      crossOrigin={optimizable ? 'anonymous' : undefined}
    />
  );
});
