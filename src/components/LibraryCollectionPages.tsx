'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { EmptyMessage, PageShell, RouteLoading } from '@/components/Ui';
import { PublicArtwork, CATALOG_ARTWORK_SIZES } from '@/components/PublicArtwork';
import { PlaylistArtworkPlaceholder } from '@/components/PlaylistArtworkPlaceholder';
import { FilterPopover } from '@/components/FilterPopover';
import { StoreFilterSelect } from '@/components/StoreFilterSelect';
import { useRouter } from 'next/navigation';
import { useTopbarBack, useTopbarMobileTrailingAction, useTopbarTitle } from '@/components/TopbarContext';
import { useAuth } from '@/lib/useAuth';
import { creatorHref } from '@/lib/platform';
import { isSavedMusicContractMissing, listSavedMusicReleases, type SavedMusicRelease } from '@/lib/domain/library';
import { listPlaylists, type Playlist } from '@/lib/domain/playlists';
import { mobileMusicFormat, type MobileMusicFormat } from '@/lib/mobileCatalog';

function CreatePlaylistIcon() {
  return <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>;
}

function useCollectionFilterToolbar(label: string, active: boolean) {
  const action = useMemo(() => <button type="button" data-filter-popover-trigger="true" aria-pressed={active} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${active ? ' page-filter-button-has-selection' : ''}`} aria-label={label} title={label} onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label } }))}><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>, [active, label]);
  useTopbarMobileTrailingAction(action);
}

export function SavedReleasesLibrary() {
  const { user, loading } = useAuth();
  const [releases, setReleases] = useState<SavedMusicRelease[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [sortMode, setSortMode] = useState<'release-date' | 'recently-added'>('recently-added');
  const [formatFilter, setFormatFilter] = useState<MobileMusicFormat | 'all'>('all');
  const [creatorFilter, setCreatorFilter] = useState('all');
  const creators = useMemo(() => [...new Set(releases.map(release => release.product.creators?.display_name || release.product.creator || '').filter(Boolean))].sort((left, right) => left.localeCompare(right)), [releases]);
  const effectiveCreator = creatorFilter !== 'all' && creators.includes(creatorFilter) ? creatorFilter : 'all';
  const sortedReleases = useMemo(() => [...releases].filter(release => (formatFilter === 'all' || mobileMusicFormat(release.product) === formatFilter) && (effectiveCreator === 'all' || (release.product.creators?.display_name || release.product.creator) === effectiveCreator)).sort((left, right) => {
    if (sortMode === 'release-date') return (right.product.release_date || '').localeCompare(left.product.release_date || '') || right.saved_at.localeCompare(left.saved_at);
    return right.saved_at.localeCompare(left.saved_at);
  }), [effectiveCreator, formatFilter, releases, sortMode]);
  const filtersActive = sortMode !== 'recently-added' || formatFilter !== 'all' || effectiveCreator !== 'all';
  useTopbarTitle('Releases');
  useTopbarBack({ href: '/library', label: 'Library', alwaysNavigate: true });
  useCollectionFilterToolbar('Filter Releases', filtersActive);

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    let active = true;
    void listSavedMusicReleases(user.id).then(rows => { if (active) setReleases(rows); }).catch(reason => {
      if (active) setError(isSavedMusicContractMissing(reason) ? 'Saved music is unavailable right now.' : reason instanceof Error ? reason.message : 'Could not load Releases.');
    }).finally(() => { if (active) setLoadedUserId(user.id); });
    return () => { active = false; };
  }, [loading, user]);

  if (loading) return <RouteLoading label="Loading Releases" />;
  if (!user) return <PageShell><main className="app-page"><EmptyMessage>Sign in to view your Releases.</EmptyMessage></main></PageShell>;
  if (loadedUserId !== user.id) return <RouteLoading label="Loading Releases" />;
  return <PageShell><main className="app-page library-collection-page">
    <FilterPopover label="Filter Releases" active={filtersActive} hideTrigger popoverClassName="store-filter-popover">
      {({ close }) => <>
        <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-sort" aria-hidden="true" /><StoreFilterSelect ariaLabel="Sort by" value={sortMode} active={sortMode !== 'recently-added'} onChange={value => { setSortMode(value as typeof sortMode); close(); }} options={[{ value: 'recently-added', label: 'Recently Added' }, { value: 'release-date', label: 'Release Date' }]} /></span></label>
        <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-format" aria-hidden="true" /><StoreFilterSelect ariaLabel="Format" value={formatFilter} active={formatFilter !== 'all'} onChange={value => { setFormatFilter(value as typeof formatFilter); close(); }} options={[{ value: 'all', label: 'All Formats' }, ...(['Album', 'Single', 'EP', 'Mixtape'] as const).map(format => ({ value: format, label: format }))]} /></span></label>
        <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-creator" aria-hidden="true" /><StoreFilterSelect ariaLabel="Creator" value={effectiveCreator} active={effectiveCreator !== 'all'} onChange={value => { setCreatorFilter(value); close(); }} options={[{ value: 'all', label: 'All Creators' }, ...creators.map(creator => ({ value: creator, label: creator }))]} /></span></label>
      </>}
    </FilterPopover>
    {error ? <p role="alert" className="ui44-status ui44-status-error">{error}</p> : sortedReleases.length ? <div className="app-grid ui44-catalog-grid">
      {sortedReleases.map(release => <Link className="product-tile ui44-catalog-card" href={`/library/music/${release.item_id}`} key={release.item_id}>
        <span className="product-tile-art product-tile-art-square ui44-catalog-art">{release.product.cover_url || release.product.hero_url ? <PublicArtwork src={release.product.cover_url || release.product.hero_url || ''} alt="" sizes={CATALOG_ARTWORK_SIZES} /> : null}</span>
        <span className="product-tile-info ui44-catalog-copy"><span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{release.product.title}</span><span className="product-tile-subtitle ui44-catalog-subheadline">{release.product.creators?.display_name || release.product.creator || '44 Creator'}</span></span>
      </Link>)}
    </div> : <EmptyMessage>No saved releases yet. Save a music release to add it here.</EmptyMessage>}
  </main></PageShell>;
}

type Artist = { id: string; name: string; href: string; avatar: string | null; savedAt: string };

export function SavedPlaylistsLibrary() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const createPlaylistAction = useMemo(() => <button type="button" className="ui44-symbol-button" aria-label="Create playlist" title="Create playlist" onClick={() => router.push('/library/playlists/new')}><CreatePlaylistIcon /></button>, [router]);
  useTopbarTitle('Playlists');
  useTopbarBack({ href: '/library', label: 'Library', alwaysNavigate: true });
  useTopbarMobileTrailingAction(createPlaylistAction);

  useEffect(() => {
    if (loading || !user) return;
    let active = true;
    void listPlaylists(user.id).then(rows => {
      if (!active) return;
      setPlaylists([...rows].sort((left, right) => Number(right.system_key === 'favorites') - Number(left.system_key === 'favorites') || right.updated_at.localeCompare(left.updated_at)));
    }).catch(reason => {
      if (active) setError(reason instanceof Error ? reason.message : 'Could not load Playlists.');
    }).finally(() => { if (active) setLoadedUserId(user.id); });
    return () => { active = false; };
  }, [loading, user]);

  if (loading) return <RouteLoading label="Loading Playlists" />;
  if (!user) return <PageShell><main className="app-page"><EmptyMessage>Sign in to view your Playlists.</EmptyMessage></main></PageShell>;
  if (loadedUserId !== user.id) return <RouteLoading label="Loading Playlists" />;
  return <PageShell><main className="app-page library-collection-page library-playlists-page">
      {error ? <p role="alert" className="ui44-status ui44-status-error">{error}</p> : playlists.length ? <div className="app-grid ui44-catalog-grid">
        {playlists.map(playlist => <Link className="product-tile ui44-catalog-card library-playlist-card" href={`/library/playlists/${playlist.id}`} key={playlist.id}>
          <span className="product-tile-art product-tile-art-square ui44-catalog-art library-playlist-art">{playlist.cover_url ? <PublicArtwork src={playlist.cover_url} alt="" sizes={CATALOG_ARTWORK_SIZES} /> : <PlaylistArtworkPlaceholder favorites={playlist.system_key === 'favorites'} />}</span>
          <span className="product-tile-info ui44-catalog-copy"><span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{playlist.title}</span><span className="product-tile-subtitle ui44-catalog-subheadline">Playlist</span></span>
        </Link>)}
      </div> : <EmptyMessage>No playlists yet.</EmptyMessage>}
  </main></PageShell>;
}

export function SavedCreatorsLibrary() {
  const { user, loading } = useAuth();
  const [releases, setReleases] = useState<SavedMusicRelease[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  useTopbarTitle('Creators');
  useTopbarBack({ href: '/library', label: 'Library', alwaysNavigate: true });

  useEffect(() => {
    if (loading) return;
    if (!user) return;
    let active = true;
    void listSavedMusicReleases(user.id).then(rows => { if (active) setReleases(rows); }).catch(reason => {
      if (active) setError(isSavedMusicContractMissing(reason) ? 'Saved music is unavailable right now.' : reason instanceof Error ? reason.message : 'Could not load Creators.');
    }).finally(() => { if (active) setLoadedUserId(user.id); });
    return () => { active = false; };
  }, [loading, user]);

  const artists = useMemo(() => {
    const found = new Map<string, Artist>();
    for (const release of releases) {
      const profile = release.product.creators;
      const id = profile?.id;
      const name = profile?.display_name || release.product.creator;
      if (!id || !name) continue;
      const previous = found.get(id);
      if (!previous || release.saved_at > previous.savedAt) found.set(id, {
        id,
        name,
        href: creatorHref(profile),
        avatar: profile.avatar_url || null,
        savedAt: release.saved_at,
      });
    }
    return [...found.values()].sort((left, right) => right.savedAt.localeCompare(left.savedAt) || left.name.localeCompare(right.name));
  }, [releases]);
  const [sortMode, setSortMode] = useState<'recently-added' | 'alphabetical'>('recently-added');
  const sortedArtists = useMemo(() => [...artists].sort((left, right) => sortMode === 'alphabetical' ? left.name.localeCompare(right.name, undefined, { sensitivity: 'base' }) : right.savedAt.localeCompare(left.savedAt) || left.name.localeCompare(right.name)), [artists, sortMode]);
  useCollectionFilterToolbar('Filter Creators', sortMode !== 'recently-added');

  if (loading) return <RouteLoading label="Loading Creators" />;
  if (!user) return <PageShell><main className="app-page"><EmptyMessage>Sign in to view your Creators.</EmptyMessage></main></PageShell>;
  if (loadedUserId !== user.id) return <RouteLoading label="Loading Creators" />;
  return <PageShell><main className="app-page library-collection-page">
    <FilterPopover label="Filter Creators" active={sortMode !== 'recently-added'} hideTrigger popoverClassName="store-filter-popover">
      {({ close }) => <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-sort" aria-hidden="true" /><StoreFilterSelect ariaLabel="Sort by" value={sortMode} active={sortMode !== 'recently-added'} onChange={value => { setSortMode(value as typeof sortMode); close(); }} options={[{ value: 'recently-added', label: 'Recently Added' }, { value: 'alphabetical', label: 'Alphabetical' }]} /></span></label>}
    </FilterPopover>
    {error ? <p role="alert" className="ui44-status ui44-status-error">{error}</p> : sortedArtists.length ? <div className="app-grid ui44-catalog-grid library-creators-grid">
      {sortedArtists.map(artist => <Link className="library-creator-card" href={artist.href} key={artist.id}>
        <span className="library-creator-grid-avatar">{artist.avatar ? <PublicArtwork src={artist.avatar} alt="" sizes="(max-width: 768px) 44vw, 220px" /> : <span aria-hidden="true">{artist.name.trim().slice(0, 1).toUpperCase()}</span>}</span>
        <span className="library-creator-name">{artist.name}</span>
      </Link>)}
    </div> : <EmptyMessage>No creators in your Library yet.</EmptyMessage>}
  </main></PageShell>;
}
