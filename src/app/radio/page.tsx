'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { PageShell, HubSection, EmptyMessage } from '@/components/Ui';
import { Ui44Panel } from '@/components/ui44/Spacing';
import { useMusicPlayer, type MusicQueueTrack } from '@/components/MusicPlayer';
import { PlaylistPicker } from '@/components/PlaylistPicker';
import { useTopbarLeadingAction, useTopbarOverflow, useTopbarOverlay } from '@/components/TopbarContext';
import { useAuth } from '@/lib/useAuth';
import {
  getSyncedRadioPlayback,
  loadRadioBundle,
  loadRadioStation,
  enrichRadioArtists,
  radioArtistHref,
  type RadioBundle,
  type RadioPlayableTrack,
} from '@/lib/radio';
import { artworkBackdrop, DETAIL_ARTWORK_SIZES, PublicArtwork } from '@/components/PublicArtwork';
import { Ui44OverflowTrackTitle } from '@/components/ui44/OverflowTrackTitle';
import { RadioArtworkButton } from '@/components/RadioArtworkButton';

const REFRESH_MS = 15000;

export default function RadioPage() {
  const { playRadio, updateRadioQueue, currentTrack, isPlaying, toggleRadioPlayback } = useMusicPlayer();
  const { user } = useAuth();
  const [bundle, setBundle] = useState<RadioBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [playlistPickerTrackId, setPlaylistPickerTrackId] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const [loadError, setLoadError] = useState('');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let alive = true;
    let fetching = false;
    let lastRefreshAt = 0;

    async function load() {
      if (fetching) return;
      fetching = true;
      try {
        let station = await loadRadioStation();
        if (!alive) return;
        setBundle(station);
        setNow(new Date());
        setLoading(false);
        setLoadError('');
        lastRefreshAt = Date.now();
        const rotation = await loadRadioBundle();
        if (rotation.rotationKey !== station.rotationKey) station = await loadRadioStation(true);
        if (!alive) return;
        if (rotation.rotationKey !== station.rotationKey) throw new Error('Radio changed while refreshing.');
        const completeBundle = { ...rotation, anchor: station.anchor };
        setBundle(completeBundle);
        void enrichRadioArtists(completeBundle).then(enriched => {
          if (alive) setBundle(enriched);
        }).catch(() => undefined);
      } catch {
        if (alive) setLoadError('Could not refresh Radio. Please try again.');
      } finally {
        fetching = false;
        if (alive) setLoading(false);
      }
    }

    void load();
    const timer = window.setInterval(() => {
      const nextNow = new Date();
      setNow(nextNow);
      if (Date.now() - lastRefreshAt >= 30_000) void load();
    }, REFRESH_MS);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') void load();
    };
    const handlePageShow = () => void load();
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('pageshow', handlePageShow);
    return () => {
      alive = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('pageshow', handlePageShow);
    };
  }, [attempt]);

  const playback = useMemo(
    () => (bundle ? getSyncedRadioPlayback({ tracks: bundle.tracks, now, anchor: bundle.anchor }) : { index: -1, offsetSeconds: 0 }),
    [bundle, now],
  );
  useEffect(() => {
    if (!bundle?.tracks.length) return;
    const live = getSyncedRadioPlayback({ tracks: bundle.tracks, anchor: bundle.anchor, now });
    const duration = bundle.tracks[live.index]?.durationSeconds;
    if (!duration) return;
    const remainingMs = (duration - live.offsetSeconds) * 1000 - (Date.now() - now.getTime());
    const timer = window.setTimeout(() => setNow(new Date()), Math.max(50, remainingMs + 20));
    return () => window.clearTimeout(timer);
  }, [bundle, now]);

  const queue = useMemo<MusicQueueTrack[]>(
    () => (bundle?.tracks ?? []).map(track => toQueueTrack(track)),
    [bundle?.tracks],
  );
  useEffect(() => {
    if (bundle?.rotationComplete) updateRadioQueue(queue, bundle.anchor);
  }, [bundle?.rotationComplete, bundle?.anchor, queue, updateRadioQueue]);

  const syncedTrack = playback.index >= 0 ? bundle?.tracks[playback.index] ?? null : null;
  const heroImage = syncedTrack?.coverUrl ?? null;
  const ambientStyle = heroImage ? { backgroundImage: artworkBackdrop(heroImage) } : undefined;
  const isCurrentSyncedTrack = Boolean(syncedTrack && currentTrack?.playbackMode === 'radio'
    && currentTrack.playlistEntryId === syncedTrack.playlistEntryId);
  const isSyncedTrackLive = isCurrentSyncedTrack && isPlaying;

  const handlePlayLive = useCallback(() => {
    if (!bundle || !queue.length) return;
    playRadio(queue, bundle.anchor);
  }, [bundle, playRadio, queue]);

  const handleRadioAction = useCallback(() => {
    if (isCurrentSyncedTrack && isPlaying) {
      toggleRadioPlayback();
      return;
    }
    handlePlayLive();
  }, [handlePlayLive, isCurrentSyncedTrack, isPlaying, toggleRadioPlayback]);

  const radioPlaybackAction = useMemo(() => (
    <button
      type="button"
      className="ui44-symbol-button os-topbar-icon-button"
      aria-label={isSyncedTrackLive ? 'Stop Radio' : 'Play Radio'}
      title={isSyncedTrackLive ? 'Stop Radio' : 'Play Radio'}
      disabled={!queue.length || playback.index < 0}
      onClick={handleRadioAction}
    >
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
        {isSyncedTrackLive ? <rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor" /> : <path d="M7 6.3c0-1.1 1.2-1.7 2.1-1.1l10 5.7c.9.5.9 1.7 0 2.2l-10 5.7c-.9.6-2.1 0-2.1-1.1V6.3Z" fill="currentColor" />}
      </svg>
    </button>
  ), [handleRadioAction, isSyncedTrackLive, playback.index, queue.length]);

  useTopbarLeadingAction(radioPlaybackAction);
  // Radio uses the artwork-derived atmosphere as its page background. Keep the
  // shared toolbar over that atmosphere on mobile/PWA shells, just like the
  // profile and release detail surfaces.
  useTopbarOverlay(true);

  useTopbarOverflow(useMemo(() => [
    {
      id: 'add-to-playlist',
      label: 'Add to Playlist',
      disabled: !user || !syncedTrack,
      onSelect: () => { if (syncedTrack) setPlaylistPickerTrackId(syncedTrack.trackId); },
    },
    { id: 'share', label: 'Share', onSelect: () => { void navigator.clipboard?.writeText(window.location.href); } },
  ], [syncedTrack, user]));

  return (
    <PageShell>
      {playlistPickerTrackId && user ? (
        <PlaylistPicker
          userId={user.id}
          trackId={playlistPickerTrackId}
          onClose={() => setPlaylistPickerTrackId(null)}
        />
      ) : null}
      <main className="radio-page">
        <div className="radio-artwork-background" aria-hidden="true">
          {ambientStyle ? <div className="radio-artwork-background-image" style={ambientStyle} /> : null}
          {ambientStyle ? <div className="radio-artwork-background-veil" /> : null}
        </div>
        <div className="radio-page-content">
          {loadError ? <div role="alert" className="ui44-status ui44-status-error">
            <p>{loadError}</p>
            <button type="button" className="os-button os-button-secondary" onClick={() => setAttempt(value => value + 1)}>Try Again</button>
          </div> : null}
          {loading ? (
            <div className="radio-loading-state" role="status" aria-live="polite">
              <EmptyMessage status>Loading Radio…</EmptyMessage>
            </div>
          ) : bundle?.requiresSetup ? (
            <HubSection title="Radio Setup">
              <Ui44Panel overflow="visible" className="radio-setup-card">
                <div className="radio-setup-copy">
                  <h2 className="os-type-panel-title">Radio needs its playlist table first.</h2>
                  <p className="os-type-body">
                    Apply the reviewed Radio SQL to create the playlist and import existing uploaded tracks.
                  </p>
                  {bundle.status ? <p className="os-type-body-small">{bundle.status}</p> : null}
                </div>
                <div className="radio-setup-actions">
                  <Link href="/studio/radio" className="os-button os-button-primary">Open Radio Studio</Link>
                </div>
              </Ui44Panel>
            </HubSection>
          ) : (
            <>
              {bundle?.status ? (
                <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error ui44-status-block" role="alert">
                  {bundle.status}
                </div>
              ) : null}

              <section
                className="radio-hero"
                aria-label="Now Playing"
              >
                {syncedTrack ? (
                  <RadioArtworkButton playing={isSyncedTrackLive} onActivate={handleRadioAction}>
                    {syncedTrack.coverUrl ? (
                      <PublicArtwork src={syncedTrack.coverUrl} alt="" sizes={DETAIL_ARTWORK_SIZES} loading="eager" fetchPriority="high" />
                    ) : null}
                  </RadioArtworkButton>
                ) : (
                  <div className="view-album-cover radio-hero-cover radio-hero-cover-empty" aria-hidden="true" />
                )}

                <div className="view-album-copy radio-hero-copy">
                  {syncedTrack ? (
                    <Link href={withRadioSource(syncedTrack.trackHref)} className="radio-now-title-link">
                      <h1 className="view-album-title radio-hero-title">
                        <Ui44OverflowTrackTitle title={syncedTrack.title} active={isSyncedTrackLive} />
                      </h1>
                    </Link>
                  ) : (
                    <h1 className="view-album-title radio-hero-title">No track in rotation</h1>
                  )}

                  {syncedTrack?.artistProfileSlug ? (
                    <Link href={withRadioSource(radioArtistHref(syncedTrack))} className="library-creator-chip radio-hero-artist">
                      {syncedTrack.artistName}
                    </Link>
                  ) : syncedTrack ? <span className="library-creator-chip radio-hero-artist">{syncedTrack.artistName}</span> : null}

                </div>
              </section>
            </>
          )}
        </div>
      </main>
    </PageShell>
  );
}

function withRadioSource(href: string) {
  return `${href}${href.includes('?') ? '&' : '?'}source=radio`;
}

function toQueueTrack(track: RadioPlayableTrack): MusicQueueTrack {
  return {
    id: track.trackId,
    playlistEntryId: track.playlistEntryId,
    title: track.title,
    artist: track.artistName,
    releaseTitle: track.releaseTitle,
    artworkUrl: track.coverUrl,
    audioUrl: track.audioUrl,
    durationSeconds: track.durationSeconds,
    productId: track.productId,
    playbackMode: 'radio',
  };
}
