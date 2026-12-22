'use client';

import Link from 'next/link';
import { PublicArtwork } from '@/components/PublicArtwork';
import { creatorHref } from '@/lib/platform';

export type CarouselCreator = { id: string; slug: string | null; username: string | null; display_name: string | null; avatar_url: string | null };

export function creatorName(creator: CarouselCreator) {
  return creator.display_name || creator.username || 'Creator';
}

// Display order for this release only. Other credited creators retain track order.
const releaseCollaboratorOrder: Record<string, readonly string[]> = {
  'cdaf4d8e-4bf0-4cd7-9025-610bb02dc701': ['4laym3', 'callmetellali', 'talia'],
};

function orderedCollaborators(creators: CarouselCreator[], releaseId?: string) {
  const handles = releaseId ? releaseCollaboratorOrder[releaseId] : undefined;
  if (!handles) return creators;
  const rank = (creator: CarouselCreator) => {
    const index = handles.findIndex(handle =>
      [creator.username, creator.slug].some(value => value?.toLowerCase() === handle));
    return index < 0 ? handles.length : index;
  };
  return [...creators].sort((a, b) => rank(a) - rank(b));
}

export function CreatorCarousel({ creators, preferredTabForCreator, releaseId }: {
  creators: CarouselCreator[];
  preferredTabForCreator?: (id: string) => string | null;
  releaseId?: string;
}) {
  return <div className={`discover-creator-shelf creator-carousel${releaseId ? ' creator-carousel--collaborators' : ''}`}>
    {orderedCollaborators(creators, releaseId).map(creator => {
      const name = creatorName(creator);
      const tab = preferredTabForCreator?.(creator.id);
      const path = creatorHref(creator);
      return <Link key={creator.id} href={tab ? `${path}?tab=${tab}` : path} className="discover-creator-card" aria-label={`View ${name}'s profile`}>
        <span className="discover-creator-main">
          <span className="discover-creator-avatar">
            {creator.avatar_url ? <PublicArtwork src={creator.avatar_url} alt="" sizes={releaseId ? '(max-width: 860px) 30vw, 240px' : '(max-width: 860px) 48vw, 240px'} /> : <span className="creator-carousel-initial">{name.slice(0, 1)}</span>}
          </span>
          <strong>{name}</strong>
        </span>
      </Link>;
    })}
  </div>;
}
