'use client';

import { isOptimizablePublicArtwork } from '@/lib/publicArtwork';

/**
 * Blurred artwork field used behind catalog and Library item details.
 * The small source image mirrors Swift's low-resolution atmosphere image;
 * the visible cover remains a separate, sharp image in the page header.
 */
export function ReleaseArtworkAtmosphere({ artworkUrl }: { artworkUrl: string | null | undefined }) {
  if (!artworkUrl) return null;

  return (
    <div className="release-artwork-atmosphere" aria-hidden="true">
      <div className="release-artwork-atmosphere-image">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={artworkUrl}
          alt=""
          loading="eager"
          decoding="async"
          fetchPriority="low"
          crossOrigin={isOptimizablePublicArtwork(artworkUrl) ? 'anonymous' : undefined}
        />
      </div>
      <div className="release-artwork-status-veil" />
    </div>
  );
}
