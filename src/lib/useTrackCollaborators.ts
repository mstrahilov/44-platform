'use client';

import { useEffect, useState } from 'react';
import { creatorName, type CarouselCreator } from '@/components/CreatorCarousel';
import { creatorHref } from '@/lib/platform';
import { supabase } from '@/lib/supabase';

type CreditedTrack = { collaborator_ids?: string[] | null };

export function useTrackCollaborators(tracks: CreditedTrack[]) {
  const ids = [...new Set(tracks.flatMap(track => track.collaborator_ids ?? []))];
  const key = ids.join(',');
  const [loaded, setLoaded] = useState<{ key: string; profiles: CarouselCreator[] }>({ key: '', profiles: [] });

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const orderedIds = key.split(',');
    const chunks = Array.from({ length: Math.ceil(orderedIds.length / 100) }, (_, index) => orderedIds.slice(index * 100, (index + 1) * 100));
    void Promise.all(chunks.map(chunk => supabase.from('profiles')
      .select('id,slug,username,display_name,avatar_url')
      .in('id', chunk).eq('is_published', true).is('deletion_requested_at', null)))
      .then(results => {
        if (cancelled) return;
        const byId = new Map(results.flatMap(result => result.data ?? []).map(profile => [profile.id, profile]));
        setLoaded({ key, profiles: orderedIds.flatMap(id => { const profile = byId.get(id); return profile ? [profile] : []; }) });
      }).catch(() => { if (!cancelled) setLoaded({ key, profiles: [] }); });
    return () => { cancelled = true; };
  }, [key]);

  const profiles = loaded.key === key ? loaded.profiles : [];
  const byId = new Map(profiles.map(profile => [profile.id, profile]));
  function linksFor(track: CreditedTrack, primaryHref?: string) {
    return [...new Set(track.collaborator_ids ?? [])].flatMap(id => {
      const profile = byId.get(id);
      if (!profile || creatorHref(profile) === primaryHref) return [];
      return [{ name: creatorName(profile), href: creatorHref(profile) }];
    });
  }
  return { profiles, linksFor };
}
