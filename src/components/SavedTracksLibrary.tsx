'use client';

import { useEffect, useMemo, useState } from 'react';
import { FilterPopover } from '@/components/FilterPopover';
import { PlaylistTrackList } from '@/components/PlaylistTrackList';
import { favoriteTrackAction } from '@/components/FavoriteTrackAction';
import { useMusicPlayer, type MusicQueueTrack } from '@/components/MusicPlayer';
import { PageShell, EmptyMessage, RouteLoading } from '@/components/Ui';
import { StoreFilterSelect } from '@/components/StoreFilterSelect';
import { useTopbarBack, useTopbarTitle, useTopbarMobileTrailingAction } from '@/components/TopbarContext';
import { useAuth } from '@/lib/useAuth';
import { isSavedMusicContractMissing, listSavedMusicTracks, setSavedMusicTrack, type SavedMusicTrack } from '@/lib/domain/library';
import { creatorHref } from '@/lib/platform';
import { MOBILE_MUSIC_FORMATS, mobileMusicFormat, type MobileMusicFormat } from '@/lib/mobileCatalog';
import { PlaylistPicker } from '@/components/PlaylistPicker';

type TracksSort = 'recently-added' | 'release-date';

function creatorName(track: SavedMusicTrack) {
  return track.product.creators?.display_name || track.product.creator || '44 Creator';
}

function releaseDateCompare(left: string | null | undefined, right: string | null | undefined) {
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  return right.localeCompare(left);
}

export function SavedTracksLibrary() {
  const { user, loading: authLoading } = useAuth();
  const [tracks, setTracks] = useState<SavedMusicTrack[]>([]);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [sortMode, setSortMode] = useState<TracksSort>('recently-added');
  const [formatFilter, setFormatFilter] = useState<MobileMusicFormat | 'all'>('all');
  const [creatorFilter, setCreatorFilter] = useState('all');
  const [playlistTrackId, setPlaylistTrackId] = useState<string | null>(null);
  const { currentTrack, isPlaying, queueNext, toggleTrack } = useMusicPlayer();

  useTopbarTitle('Tracks');
  useTopbarBack({ href: '/library', label: 'Library', alwaysNavigate: true });

  useEffect(() => {
    if (authLoading) return;
    if (!user) return;
    let active = true;
    void listSavedMusicTracks(user.id).then(rows => { if (active) setTracks(rows); }).catch(reason => {
      if (!active) return;
      setError(isSavedMusicContractMissing(reason) ? 'Saved Tracks are unavailable right now.' : reason instanceof Error ? reason.message : 'Could not load Tracks.');
    }).finally(() => { if (active) setLoadedUserId(user.id); });
    return () => { active = false; };
  }, [authLoading, user]);

  const availableFormats = useMemo(() => MOBILE_MUSIC_FORMATS.filter(format => tracks.some(track => mobileMusicFormat(track.product) === format)), [tracks]);
  const availableCreators = useMemo(() => [...new Set(tracks.filter(track => formatFilter === 'all' || mobileMusicFormat(track.product) === formatFilter).map(creatorName))]
    .sort((left, right) => left.localeCompare(right, undefined, { sensitivity: 'base' })), [formatFilter, tracks]);
  const effectiveCreator = creatorFilter !== 'all' && availableCreators.includes(creatorFilter) ? creatorFilter : 'all';
  const visibleTracks = useMemo(() => tracks.filter(track => (formatFilter === 'all' || mobileMusicFormat(track.product) === formatFilter) && (effectiveCreator === 'all' || creatorName(track) === effectiveCreator)).sort((left, right) => {
    if (sortMode === 'release-date') return releaseDateCompare(left.product.release_date, right.product.release_date)
      || right.saved_at.localeCompare(left.saved_at) || left.number - right.number;
    return right.saved_at.localeCompare(left.saved_at) || left.number - right.number;
  }), [effectiveCreator, formatFilter, sortMode, tracks]);
  const activeFilters = sortMode !== 'recently-added' || formatFilter !== 'all' || effectiveCreator !== 'all';
  const queue = useMemo<MusicQueueTrack[]>(() => visibleTracks.filter(track => track.audio_url).map(track => ({
    id: track.track_id,
    title: track.title,
    artist: creatorName(track),
    releaseTitle: track.product.title,
    artworkUrl: track.product.cover_url || track.product.hero_url || null,
    audioUrl: track.audio_url!,
    durationSeconds: track.duration_seconds,
    productId: track.item_id,
    artistHref: creatorHref(track.product.creators ?? track.product.creator),
    releaseHref: `/library/music/${track.item_id}`,
  })), [visibleTracks]);

  const filterAction = useMemo(() => <button type="button" data-filter-popover-trigger="true" aria-pressed={activeFilters} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${activeFilters ? ' page-filter-button-has-selection' : ''}`} aria-label="Filter Tracks" title="Filter Tracks" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Tracks' } }))}><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>, [activeFilters]);
  useTopbarMobileTrailingAction(filterAction);

  if (authLoading) return <RouteLoading label="Loading Tracks" />;
  if (!user) return <PageShell><main className="app-page"><EmptyMessage>Sign in to view your Tracks.</EmptyMessage></main></PageShell>;
  if (loadedUserId !== user.id) return <RouteLoading label="Loading Tracks" />;

  const filterMenu = () => <>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-sort" aria-hidden="true" /><StoreFilterSelect ariaLabel="Sort by" value={sortMode} active={sortMode !== 'recently-added'} onChange={value => setSortMode(value as TracksSort)} options={[{ value: 'recently-added', label: 'Recently Added' }, { value: 'release-date', label: 'Release Date' }]} /></span></label>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-format" aria-hidden="true" /><StoreFilterSelect ariaLabel="Format" value={formatFilter} active={formatFilter !== 'all'} onChange={value => { setFormatFilter(value as typeof formatFilter); if (creatorFilter !== 'all' && value !== 'all' && !tracks.some(track => mobileMusicFormat(track.product) === value && creatorName(track) === creatorFilter)) setCreatorFilter('all'); }} options={[{ value: 'all', label: 'All Formats' }, ...availableFormats.map(format => ({ value: format, label: format }))]} /></span></label>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-creator" aria-hidden="true" /><StoreFilterSelect ariaLabel="Creator" value={effectiveCreator} active={effectiveCreator !== 'all'} onChange={setCreatorFilter} options={[{ value: 'all', label: 'All Creators' }, ...availableCreators.map(creator => ({ value: creator, label: creator }))]} /></span></label>
  </>;

  return <PageShell><main className="app-page library-collection-page library-tracks-page">
    {playlistTrackId ? <PlaylistPicker userId={user.id} trackId={playlistTrackId} onClose={() => setPlaylistTrackId(null)} /> : null}
    <FilterPopover label="Filter Tracks" active={activeFilters} hideTrigger popoverClassName="store-filter-popover">{filterMenu}</FilterPopover>
    {error ? <p role="alert" className="ui44-status ui44-status-error">{error}</p> : visibleTracks.length ? <PlaylistTrackList label="Saved tracks" rows={visibleTracks.map((track, index) => {
      const queueIndex = queue.findIndex(item => item.id === track.track_id);
      const active = currentTrack?.id === track.track_id;
      return {
        id: track.track_id,
        number: index + 1,
        title: track.title,
        artist: creatorName(track),
        artistHref: creatorHref(track.product.creators ?? track.product.creator),
        actions: [
          favoriteTrackAction(track.track_id),
          { id: 'remove-saved-track', label: 'Remove Track', onSelect: () => { void setSavedMusicTrack(track.track_id, false).then(() => setTracks(current => current.filter(row => row.track_id !== track.track_id))).catch(reason => setError(reason instanceof Error ? reason.message : 'Could not remove this track.')); } },
          { id: 'queue', label: 'Add to Queue', onSelect: () => { if (queueIndex >= 0) queueNext(queue[queueIndex]); }, disabled: queueIndex < 0 },
          { id: 'playlist', label: 'Add to Playlist', onSelect: () => setPlaylistTrackId(track.track_id) },
        ],
        onPlay: queueIndex >= 0 ? () => toggleTrack(queue, queueIndex) : undefined,
        active,
        playing: active && isPlaying,
      };
    })} className="saved-tracks-track-list" /> : <EmptyMessage>{tracks.length ? 'No tracks match these filters.' : 'No tracks yet. Save a track or album to start building your collection.'}</EmptyMessage>}
  </main></PageShell>;
}
