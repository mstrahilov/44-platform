'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { useMobileViewport } from '@/lib/useMobileViewport';
import { isSavedMusicContractMissing, listSavedMusicTracks, listVisibleLibraryItems } from '@/lib/domain/library';
import { listPlaylists } from '@/lib/domain/playlists';
import { searchLibraryCollection, type LibrarySearchCollection } from '@/lib/librarySearch';
import { CatalogCard, ProductGrid } from '@/components/Ui';
import { PlaylistArtworkPlaceholder } from '@/components/PlaylistArtworkPlaceholder';

type SearchState = { owner: string; collection: LibrarySearchCollection } | { owner: string; error: string };

export function LibrarySearchResults({ query, onOpen }: { query: string; onOpen?: () => void }) {
  const mobile = useMobileViewport();
  const { user, loading } = useAuth();
  const userId = user?.id;
  const [state, setState] = useState<SearchState | null>(null);
  useEffect(() => {
    if (!userId) return;
    let live = true;
    void Promise.all([
      listVisibleLibraryItems(userId),
      listPlaylists(userId),
      listSavedMusicTracks(userId).catch(reason => {
        if (!isSavedMusicContractMissing(reason)) throw reason;
        return null;
      }),
    ]).then(([items, playlists, tracks]) => {
      if (live) setState({ owner: userId, collection: { items, playlists, tracks } });
    }).catch(reason => {
      if (live) setState({ owner: userId, error: reason instanceof Error ? reason.message : 'Could not search your Library.' });
    });
    return () => { live = false; };
  }, [userId]);
  const current = state?.owner === userId ? state : null;
  const collection = current && 'collection' in current ? current.collection : null;
  const results = useMemo(
    () => (collection ? searchLibraryCollection(collection, query).filter(group => !mobile || group.id !== 'games').flatMap(group => group.results) : []),
    [collection, mobile, query],
  );

  if (!query.trim()) return null;
  if (loading || (user && !current)) return <p role="status">Searching your Library…</p>;
  if (!user) return <Link href="/login" onClick={onOpen}>Sign in to search your Library.</Link>;
  if (current && 'error' in current) return <p role="alert" className="ui44-status ui44-status-error">{current.error}</p>;
  if (!results.length) return <p>No saved items match your search.</p>;
  return <div className="app-page" onClick={event => {
    if ((event.target as HTMLElement).closest('a[href]')) onOpen?.();
  }}>
    <ProductGrid className="library-search-results-grid">
      {results.map(result => <CatalogCard key={result.id}
        href={result.href} title={result.title} subtitle={result.detail}
        image={result.image} artworkFallback={result.href.startsWith('/library/playlists/') ? <PlaylistArtworkPlaceholder favorites={result.isSystemFavorites} /> : undefined} shape={result.shape} singleLineTitle />)}
    </ProductGrid>
  </div>;
}
