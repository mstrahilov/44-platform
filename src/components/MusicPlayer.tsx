'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { recordItemPlay } from '@/lib/domain/playAnalytics';
import { Ui44RangeInput } from '@/components/ui44/Inputs';
import { artworkBackdrop, DETAIL_ARTWORK_SIZES, PublicArtwork } from '@/components/PublicArtwork';
import { radioClockPosition, type RadioClockAnchor } from '@/lib/radioClock';
import { loadRadioBundle, loadRadioStation } from '@/lib/radio';

export type MusicQueueTrack = {
  id: string;
  title: string;
  artist: string;
  releaseTitle?: string | null;
  artworkUrl?: string | null;
  audioUrl: string;
  durationSeconds?: number | null;
  productId?: string | null;
  artistHref?: string | null;
  releaseHref?: string | null;
  playbackMode?: 'standard' | 'radio';
  playlistEntryId?: string;
};

export const MUSIC_TRACK_STARTED_EVENT = '44:music-track-started';
export const MUSIC_TRACK_COMPLETED_EVENT = '44:music-track-completed';

export type MusicTrackPlaybackEventDetail = {
  track: MusicQueueTrack;
  trackId: string;
  productId: string | null;
  index: number;
  reason: 'manual' | 'queue' | 'auto' | 'next' | 'previous';
};

type MusicPlayerContextValue = {
  queue: MusicQueueTrack[];
  currentTrack: MusicQueueTrack | null;
  currentIndex: number;
  isPlaying: boolean;
  isBuffering: boolean;
  position: PlaybackPosition;
  duration: number;
  volume: number;
  muted: boolean;
  playbackError: string;
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  playQueue: (tracks: MusicQueueTrack[], index?: number, startTimeSeconds?: number) => void;
  playRadio: (tracks: MusicQueueTrack[], anchor?: RadioClockAnchor) => void;
  updateRadioQueue: (tracks: MusicQueueTrack[], anchor?: RadioClockAnchor) => void;
  toggleTrack: (tracks: MusicQueueTrack[], index: number) => void;
  queueNext: (track: MusicQueueTrack) => void;
  queueReleaseNext: (tracks: MusicQueueTrack[]) => void;
  shuffleQueue: () => void;
  playQueueIndex: (index: number) => void;
  removeFromQueue: (index: number) => void;
  clearQueue: () => void;
  togglePlayback: () => void;
  toggleRadioPlayback: () => void;
  playNext: () => void;
  playPrevious: () => void;
  seek: (time: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  clear: () => void;
};

type StartTrack = (
  nextQueue: MusicQueueTrack[],
  index: number,
  reason?: MusicTrackPlaybackEventDetail['reason'],
  startTimeSeconds?: number,
) => void;

type StoredPlayerState = {
  queue: MusicQueueTrack[];
  currentIndex: number;
  currentTime: number;
  volume: number;
  muted: boolean;
};

const MusicPlayerContext = createContext<MusicPlayerContextValue | null>(null);
const MUSIC_PLAYER_STORAGE_KEY = '44-music-player-state';
const MUSIC_PLAYER_WINDOW_STATE_PREFIX = '44-music-player-state:';

type PlaybackPosition = ReturnType<typeof createPlaybackPosition>;

function createPlaybackPosition() {
  let currentTime = 0;
  const listeners = new Set<() => void>();
  return {
    getSnapshot: () => currentTime,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
    set(seconds: number) {
      if (currentTime === seconds) return;
      currentTime = seconds;
      listeners.forEach(listener => listener());
    },
  };
}

function initialPlaybackTime() {
  return 0;
}

function getBrowserStorage(kind: 'sessionStorage' | 'localStorage') {
  if (typeof window === 'undefined') return null;
  try {
    return window[kind] ?? null;
  } catch {
    return null;
  }
}

function safeGetStoredItem(storage: Storage | null) {
  try {
    return storage?.getItem(MUSIC_PLAYER_STORAGE_KEY) ?? null;
  } catch {
    return null;
  }
}

function readStoredPlayerState() {
  const sessionValue = safeGetStoredItem(getBrowserStorage('sessionStorage'));
  if (sessionValue) return sessionValue;
  const localValue = safeGetStoredItem(getBrowserStorage('localStorage'));
  if (localValue) return localValue;
  if (typeof window === 'undefined') return null;
  try {
    return window.name.startsWith(MUSIC_PLAYER_WINDOW_STATE_PREFIX)
      ? window.name.slice(MUSIC_PLAYER_WINDOW_STATE_PREFIX.length)
      : null;
  } catch {
    return null;
  }
}

function writeStoredPlayerState(state: StoredPlayerState) {
  const value = JSON.stringify(state);
  for (const storage of [getBrowserStorage('sessionStorage'), getBrowserStorage('localStorage')]) {
    try {
      storage?.setItem(MUSIC_PLAYER_STORAGE_KEY, value);
    } catch {
      // Persistence is best effort only.
    }
  }
  if (typeof window !== 'undefined') {
    try {
      if (window.name.startsWith(MUSIC_PLAYER_WINDOW_STATE_PREFIX)) window.name = '';
    } catch {
      // Persistence is best effort only.
    }
  }
}

function clearStoredPlayerState() {
  for (const storage of [getBrowserStorage('sessionStorage'), getBrowserStorage('localStorage')]) {
    try {
      storage?.removeItem(MUSIC_PLAYER_STORAGE_KEY);
    } catch {
      // Persistence is best effort only.
    }
  }
  if (typeof window !== 'undefined') {
    try {
      if (window.name.startsWith(MUSIC_PLAYER_WINDOW_STATE_PREFIX)) window.name = '';
    } catch {
      // Persistence is best effort only.
    }
  }
}

function formatPlayerTime(seconds: number) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

function progressPercent(currentTime: number, duration: number) {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  return Math.max(0, Math.min(100, (currentTime / duration) * 100));
}

function trackHref(track: MusicQueueTrack) {
  if (!track.releaseHref) return null;
  const separator = track.releaseHref.includes('?') ? '&' : '?';
  return `${track.releaseHref}${separator}track=${encodeURIComponent(track.id)}`;
}

function getPlaybackErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : String(error || '');
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 'You are offline. Reconnect, then tap play.';
  if (/notallowed|user.*interact|user.*gesture|autoplay/i.test(message)) return 'Tap play to resume.';
  if (/abort/i.test(message)) return 'Playback was interrupted. Tap play again.';
  if (/not.?supported|source|format/i.test(message)) return 'This audio could not be loaded. Try again in a moment.';
  if (/network|fetch|connection/i.test(message)) return 'The stream was interrupted. Tap play to reconnect.';
  return 'Playback failed. Tap play to try again.';
}

function normalizeMediaUrl(url: string) {
  if (!url) return '';
  try {
    return new URL(url, typeof window === 'undefined' ? 'http://localhost' : window.location.href).href;
  } catch {
    return url;
  }
}

function audioHasSource(audio: HTMLAudioElement, url: string) {
  const expected = normalizeMediaUrl(url);
  return Boolean(expected && (normalizeMediaUrl(audio.currentSrc) === expected || normalizeMediaUrl(audio.src) === expected));
}

function resetAudioSource(audio: HTMLAudioElement, url: string, preload: 'auto' | 'metadata' = 'metadata') {
  audio.pause();
  audio.preload = preload;
  audio.src = url;
}

function restoreAudioPosition(audio: HTMLAudioElement, time: number) {
  if (!Number.isFinite(time) || time <= 0) return;
  const expectedSource = normalizeMediaUrl(audio.src);
  const apply = () => {
    audio.removeEventListener('loadedmetadata', apply);
    audio.removeEventListener('canplay', apply);
    if (normalizeMediaUrl(audio.src) !== expectedSource) return;
    try {
      const safeTime = Number.isFinite(audio.duration) && time >= audio.duration - 0.25 ? 0 : time;
      audio.currentTime = safeTime;
    } catch {
      // A failed seek should not prevent playback from restarting.
    }
  };
  audio.addEventListener('loadedmetadata', apply);
  audio.addEventListener('canplay', apply);
}

function shouldRecoverAudio(audio: HTMLAudioElement) {
  return Boolean(audio.error)
    || audio.networkState === HTMLMediaElement.NETWORK_NO_SOURCE;
}

function isInteractionRequiredError(error: unknown) {
  const name = error instanceof DOMException ? error.name : '';
  const message = error instanceof Error ? error.message : String(error || '');
  return name === 'NotAllowedError' || /notallowed|user.*interact|user.*gesture|autoplay/i.test(message);
}

function isValidStoredState(value: unknown): value is StoredPlayerState {
  if (!value || typeof value !== 'object') return false;
  const state = value as Partial<StoredPlayerState>;
  return Array.isArray(state.queue)
    && typeof state.currentIndex === 'number'
    && typeof state.currentTime === 'number'
    && typeof state.volume === 'number'
    && typeof state.muted === 'boolean';
}

function isStoredQueueTrack(value: unknown): value is MusicQueueTrack {
  if (!value || typeof value !== 'object') return false;
  const track = value as Partial<MusicQueueTrack>;
  return typeof track.id === 'string'
    && typeof track.title === 'string'
    && typeof track.artist === 'string'
    && typeof track.audioUrl === 'string'
    && track.audioUrl.length > 0;
}

export function MusicPlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const preloadedAudioRef = useRef<HTMLAudioElement | null>(null);
  const queueRef = useRef<MusicQueueTrack[]>([]);
  const radioStationRef = useRef<{ tracks: MusicQueueTrack[]; anchor?: RadioClockAnchor } | null>(null);
  const currentIndexRef = useRef(-1);
  const startTrackRef = useRef<StartTrack>(() => {});
  const restoreTimeRef = useRef<number | null>(null);
  const sourceNeedsRefreshRef = useRef(false);
  const playAttemptRef = useRef(0);
  const lastPersistedAtRef = useRef(0);
  const pendingStartEventRef = useRef<MusicTrackPlaybackEventDetail | null>(null);
  const [queue, setQueue] = useState<MusicQueueTrack[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [position] = useState(createPlaybackPosition);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [muted, setMuted] = useState(false);
  const [playbackError, setPlaybackError] = useState('');
  const [expanded, setExpandedState] = useState(false);
  const [hasRestoredState, setHasRestoredState] = useState(false);

  const currentTrack = currentIndex >= 0 ? queue[currentIndex] ?? null : null;

  useEffect(() => {
    const audios = [audioRef.current, preloadedAudioRef.current].filter((audio): audio is HTMLAudioElement => Boolean(audio));
    if (audios.length === 0) return;
    audios.forEach(audio => {
      audio.preload = 'metadata';
      audio.volume = 1;
      audio.muted = false;
    });
    const isActiveAudio = (audio: HTMLAudioElement) => audio === audioRef.current;
    const handleTimeUpdate = (event: Event) => {
      const audio = event.currentTarget as HTMLAudioElement;
      if (isActiveAudio(audio)) position.set(audio.currentTime || 0);
    };
    const handleDurationChange = (event: Event) => {
      const audio = event.currentTarget as HTMLAudioElement;
      if (isActiveAudio(audio)) setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
    };
    const handlePlay = (event: Event) => {
      if (isActiveAudio(event.currentTarget as HTMLAudioElement)) setIsPlaying(true);
    };
    const handleWaiting = (event: Event) => {
      const audio = event.currentTarget as HTMLAudioElement;
      if (isActiveAudio(audio) && !audio.paused) setIsBuffering(true);
    };
    const handlePlaying = (event: Event) => {
      if (!isActiveAudio(event.currentTarget as HTMLAudioElement)) return;
      setIsBuffering(false);
      const pendingEvent = pendingStartEventRef.current;
      if (pendingEvent) {
        pendingStartEventRef.current = null;
        emitMusicTrackEvent(
          MUSIC_TRACK_STARTED_EVENT,
          pendingEvent.track,
          pendingEvent.index,
          pendingEvent.reason,
        );
        if (pendingEvent.productId) {
          void recordItemPlay({
            itemId: pendingEvent.productId,
            trackId: pendingEvent.trackId,
            sessionId: crypto.randomUUID(),
            playbackMode: pendingEvent.track.playbackMode === 'radio' ? 'radio' : 'standard',
            reason: pendingEvent.reason,
          }).catch(() => {
            // Analytics must never interrupt playback; pre-migration clients also
            // remain functional while the database rollout is pending.
          });
        }
      }
    };
    const handlePause = (event: Event) => {
      const audio = event.currentTarget as HTMLAudioElement;
      if (!isActiveAudio(audio) || !audio.paused) return;
      setIsPlaying(false);
      setIsBuffering(false);
    };
    const handleError = (event: Event) => {
      if (!isActiveAudio(event.currentTarget as HTMLAudioElement)) return;
      setIsPlaying(false);
      setIsBuffering(false);
      sourceNeedsRefreshRef.current = true;
      setPlaybackError('Playback was interrupted. Tap play to reconnect.');
    };
    const handleEnded = (event: Event) => {
      if (!isActiveAudio(event.currentTarget as HTMLAudioElement)) return;
      const completedIndex = currentIndexRef.current;
      const completedTrack = queueRef.current[completedIndex];
      if (completedTrack) emitMusicTrackEvent(MUSIC_TRACK_COMPLETED_EVENT, completedTrack, completedIndex, 'auto');
      if (completedTrack?.playbackMode === 'radio' && radioStationRef.current) {
        const station = radioStationRef.current;
        const live = radioClockPosition(station.tracks, station.anchor, Date.now() + 150);
        if (live.index >= 0) startTrackRef.current(station.tracks, live.index, 'auto', live.offsetSeconds);
        return;
      }
      const nextIndex = currentIndexRef.current + 1;
      const nextTrack = queueRef.current[nextIndex];
      if (nextTrack) {
        startTrackRef.current(queueRef.current, nextIndex, 'auto');
        return;
      }
      if (completedTrack?.playbackMode === 'radio' && queueRef.current.length > 0) {
        startTrackRef.current(queueRef.current, 0, 'auto');
        return;
      }
      setIsPlaying(false);
      setIsBuffering(false);
    };

    audios.forEach(audio => {
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('durationchange', handleDurationChange);
      audio.addEventListener('loadedmetadata', handleDurationChange);
      audio.addEventListener('play', handlePlay);
      audio.addEventListener('waiting', handleWaiting);
      audio.addEventListener('playing', handlePlaying);
      audio.addEventListener('pause', handlePause);
      audio.addEventListener('error', handleError);
      audio.addEventListener('ended', handleEnded);
    });

    return () => {
      audios.forEach(audio => {
        audio.pause();
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('durationchange', handleDurationChange);
        audio.removeEventListener('loadedmetadata', handleDurationChange);
        audio.removeEventListener('play', handlePlay);
        audio.removeEventListener('waiting', handleWaiting);
        audio.removeEventListener('playing', handlePlaying);
        audio.removeEventListener('pause', handlePause);
        audio.removeEventListener('error', handleError);
        audio.removeEventListener('ended', handleEnded);
      });
    };
  }, [position]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const restoreTimer = window.setTimeout(() => {
      try {
        const raw = readStoredPlayerState();
        const parsed = raw ? JSON.parse(raw) : null;
        if (!isValidStoredState(parsed) || parsed.queue.length === 0) return;
        const requestedTrack = parsed.queue[parsed.currentIndex];
        const playable = parsed.queue.filter(isStoredQueueTrack).slice(0, 200);
        if (playable.length === 0) return;
        const requestedIndex = requestedTrack && isStoredQueueTrack(requestedTrack)
          ? playable.findIndex(track => track.id === requestedTrack.id)
          : -1;
        const nextIndex = requestedIndex >= 0
          ? requestedIndex
          : Math.max(0, Math.min(parsed.currentIndex, playable.length - 1));
        queueRef.current = playable;
        currentIndexRef.current = nextIndex;
        restoreTimeRef.current = Math.max(0, parsed.currentTime || 0);
        setQueue(playable);
        setCurrentIndex(nextIndex);
        position.set(restoreTimeRef.current);
        setDuration(playable[nextIndex]?.durationSeconds ?? 0);
        setVolumeState(Math.max(0, Math.min(1, parsed.volume)));
        setMuted(parsed.muted);
        setPlaybackError('Tap play to resume.');
      } catch {
        clearStoredPlayerState();
      } finally {
        setHasRestoredState(true);
      }
    }, 0);

    return () => window.clearTimeout(restoreTimer);
  }, [position]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    let hiddenAt = 0;
    const markRefreshAfterSuspension = () => {
      if (document.visibilityState === 'hidden') {
        hiddenAt = Date.now();
        return;
      }
      if (hiddenAt && Date.now() - hiddenAt > 30_000) sourceNeedsRefreshRef.current = true;
      hiddenAt = 0;
    };
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) sourceNeedsRefreshRef.current = true;
    };
    const handleOnline = () => {
      sourceNeedsRefreshRef.current = true;
      setPlaybackError(current => current ? 'Back online. Tap play to reconnect.' : current);
    };
    document.addEventListener('visibilitychange', markRefreshAfterSuspension);
    window.addEventListener('pageshow', handlePageShow);
    window.addEventListener('online', handleOnline);
    return () => {
      document.removeEventListener('visibilitychange', markRefreshAfterSuspension);
      window.removeEventListener('pageshow', handlePageShow);
      window.removeEventListener('online', handleOnline);
    };
  }, []);

  useEffect(() => {
    queueRef.current = queue;
  }, [queue]);

  useEffect(() => {
    currentIndexRef.current = currentIndex;
  }, [currentIndex]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [muted, volume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (!audioHasSource(audio, currentTrack.audioUrl)) {
      resetAudioSource(audio, currentTrack.audioUrl);
      audio.volume = volume;
      audio.muted = muted;
      setDuration(currentTrack.durationSeconds ?? 0);

      const restoredTime = restoreTimeRef.current;
      if (restoredTime && restoredTime > 0) {
        restoreAudioPosition(audio, restoredTime);
        restoreTimeRef.current = null;
      } else {
        position.set(0);
      }
    }

  }, [currentTrack, muted, position, volume]);

  // Warm exactly one standard queue track ahead of the active track. Radio
  // playback intentionally keeps its existing streaming/looping behavior.
  useEffect(() => {
    const warmAudio = preloadedAudioRef.current;
    const activeTrack = queue[currentIndex];
    const nextTrack = queue[currentIndex + 1];
    if (!warmAudio) return;

    if (
      !activeTrack
      || activeTrack.playbackMode === 'radio'
      || !nextTrack
      || nextTrack.playbackMode === 'radio'
      || !nextTrack.audioUrl
    ) {
      if (warmAudio.src) removeAudioSource(warmAudio);
      return;
    }

    if (audioHasSource(warmAudio, nextTrack.audioUrl)) return;
    warmAudio.pause();
    warmAudio.preload = 'auto';
    warmAudio.src = nextTrack.audioUrl;
    warmAudio.load();
  }, [currentIndex, queue]);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const hasVisiblePlayer = Boolean(currentTrack && currentTrack.playbackMode !== 'radio');
    document.body.classList.toggle('music-player-active', hasVisiblePlayer);
    document.body.classList.toggle('music-player-expanded', Boolean(hasVisiblePlayer && expanded));
    return () => {
      document.body.classList.remove('music-player-active', 'music-player-expanded');
    };
  }, [currentTrack, expanded]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!hasRestoredState) return;
    if (!currentTrack) {
      clearStoredPlayerState();
      return;
    }
    if (currentTrack.playbackMode === 'radio') {
      if (lastPersistedAtRef.current !== -1) clearStoredPlayerState();
      lastPersistedAtRef.current = -1;
      return;
    }
    function persistPosition() {
      if (queueRef.current !== queue || currentIndexRef.current !== currentIndex) return;
      const currentTime = position.getSnapshot();
      const now = Date.now();
      if (isPlaying && currentTime > 0 && now - lastPersistedAtRef.current < 1000) return;
      lastPersistedAtRef.current = now;
      writeStoredPlayerState({ queue, currentIndex, currentTime, volume, muted });
    }
    persistPosition();
    return position.subscribe(persistPosition);
  }, [currentIndex, currentTrack, hasRestoredState, isPlaying, muted, position, queue, volume]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !('mediaSession' in navigator) || !currentTrack) return;

    const artwork = currentTrack.artworkUrl
      ? [
          { src: currentTrack.artworkUrl, sizes: '96x96' },
          { src: currentTrack.artworkUrl, sizes: '256x256' },
          { src: currentTrack.artworkUrl, sizes: '512x512' },
        ]
      : [];

    try {
      navigator.mediaSession.metadata = new MediaMetadata({
        title: currentTrack.title,
        artist: currentTrack.artist,
        album: currentTrack.releaseTitle || '44OS',
        artwork,
      });
    } catch {
      // Metadata support varies across WebKit versions.
    }

    try {
      const isRadio = currentTrack.playbackMode === 'radio';
      const stopPlayback = () => {
        audioRef.current?.pause();
        setIsPlaying(false);
        if (isRadio) navigator.mediaSession.playbackState = 'none';
      };
      navigator.mediaSession.playbackState = isPlaying ? 'playing' : 'paused';
      navigator.mediaSession.setActionHandler('play', () => {
        if (isRadio) {
          toggleRadioPlayback();
          return;
        }
        const audio = audioRef.current;
        if (!audio || !currentTrack) return;
        void requestPlayback(audio, currentTrack.audioUrl);
      });
      navigator.mediaSession.setActionHandler('pause', stopPlayback);
      navigator.mediaSession.setActionHandler('stop', isRadio ? stopPlayback : null);
      navigator.mediaSession.setActionHandler('previoustrack', isRadio ? null : playPrevious);
      navigator.mediaSession.setActionHandler('nexttrack', isRadio ? null : playNext);
      navigator.mediaSession.setActionHandler('seekto', isRadio ? null : details => {
        if (typeof details.seekTime === 'number') seek(details.seekTime);
      });
      navigator.mediaSession.setActionHandler('seekbackward', null);
      navigator.mediaSession.setActionHandler('seekforward', null);
    } catch {
      // Some browsers expose Media Session metadata without every action.
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentTrack, isPlaying]);

  useEffect(() => {
    if (
      typeof navigator === 'undefined'
      || !('mediaSession' in navigator)
      || typeof navigator.mediaSession.setPositionState !== 'function'
      || !currentTrack
    ) return;

    const trackDuration = currentTrack.durationSeconds;
    function updatePosition() {
      const audio = audioRef.current;
      const effectiveDuration = audio && Number.isFinite(audio.duration) && audio.duration > 0
        ? audio.duration
        : duration || trackDuration || 0;
      if (!Number.isFinite(effectiveDuration) || effectiveDuration <= 0) return;

      const effectivePosition = Math.max(0, Math.min(position.getSnapshot(), effectiveDuration));
      try {
        navigator.mediaSession.setPositionState({
          duration: effectiveDuration,
          playbackRate: audio?.playbackRate || 1,
          position: effectivePosition,
        });
      } catch {
        // WebKit can reject position updates while a media source is changing.
      }
    }
    updatePosition();
    return position.subscribe(updatePosition);
  }, [currentTrack, duration, position]);

  function setExpanded(nextExpanded: boolean) {
    setExpandedState(Boolean(currentTrack) && nextExpanded);
  }

  async function requestPlayback(audio: HTMLAudioElement, audioUrl: string, startTimeSeconds?: number) {
    const attempt = ++playAttemptRef.current;
    const alreadyLoaded = audioHasSource(audio, audioUrl);
    const resumeAt = startTimeSeconds ?? (alreadyLoaded ? audio.currentTime : 0);
    const needsRefresh = startTimeSeconds !== undefined || sourceNeedsRefreshRef.current || !alreadyLoaded || shouldRecoverAudio(audio);
    if (needsRefresh) {
      resetAudioSource(audio, audioUrl, 'auto');
      restoreAudioPosition(audio, resumeAt);
    }
    sourceNeedsRefreshRef.current = false;
    audio.volume = volume;
    audio.muted = muted;
    setPlaybackError('');
    setIsBuffering(audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA);

    try {
      await audio.play();
    } catch (error) {
      if (attempt !== playAttemptRef.current) return;
      if (isInteractionRequiredError(error)) {
        setPlaybackError(getPlaybackErrorMessage(error));
        setIsPlaying(false);
        setIsBuffering(false);
        return;
      }
      try {
        const retryAt = audio.currentTime || resumeAt;
        resetAudioSource(audio, audioUrl, 'auto');
        restoreAudioPosition(audio, retryAt);
        setIsBuffering(true);
        await audio.play();
      } catch (retryError) {
        if (attempt !== playAttemptRef.current) return;
        sourceNeedsRefreshRef.current = true;
        setPlaybackError(getPlaybackErrorMessage(retryError));
        setIsPlaying(false);
        setIsBuffering(false);
      }
    }
  }

  function startTrack(
    nextQueue: MusicQueueTrack[],
    index: number,
    reason: MusicTrackPlaybackEventDetail['reason'] = 'manual',
    startTimeSeconds = 0,
  ) {
    const requestedTrack = nextQueue[index];
    const playable = nextQueue.filter(track => track.audioUrl);
    if (!playable.length) return;

    const requestedIndex = requestedTrack ? playable.findIndex(track => requestedTrack.playlistEntryId
      ? track.playlistEntryId === requestedTrack.playlistEntryId : track.id === requestedTrack.id) : -1;
    const nextIndex = requestedIndex >= 0
      ? requestedIndex
      : Math.max(0, Math.min(index, playable.length - 1));
    const nextTrack = playable[nextIndex];
    const activeAudio = audioRef.current;
    const warmAudio = preloadedAudioRef.current;
    const shouldAdoptWarmAudio = reason === 'auto'
      && startTimeSeconds === 0
      && Boolean(activeAudio && warmAudio && audioHasSource(warmAudio, nextTrack.audioUrl));
    if (shouldAdoptWarmAudio && activeAudio && warmAudio) {
      audioRef.current = warmAudio;
      preloadedAudioRef.current = activeAudio;
      removeAudioSource(activeAudio);
    }
    const audio = audioRef.current;
    if (!audio) return;
    setPlaybackError('');
    queueRef.current = playable;
    currentIndexRef.current = nextIndex;
    setQueue(playable);
    setCurrentIndex(nextIndex);
    position.set(startTimeSeconds > 0 ? startTimeSeconds : 0);
    setDuration(nextTrack.durationSeconds ?? 0);
    pendingStartEventRef.current = {
      track: nextTrack,
      trackId: nextTrack.id,
      productId: nextTrack.productId ?? null,
      index: nextIndex,
      reason,
    };
    void requestPlayback(audio, nextTrack.audioUrl, startTimeSeconds);
  }

  useEffect(() => {
    startTrackRef.current = startTrack;
  });

  function playQueue(nextQueue: MusicQueueTrack[], index = 0, startTimeSeconds = 0) {
    radioStationRef.current = null;
    startTrack(nextQueue, index, 'queue', startTimeSeconds);
  }

  const playRadio = useCallback((tracks: MusicQueueTrack[], anchor?: RadioClockAnchor) => {
    if (!tracks.length) return;
    radioStationRef.current = { tracks, anchor };
    const live = radioClockPosition(tracks, anchor);
    if (live.index >= 0) startTrackRef.current(tracks, live.index, 'queue', live.offsetSeconds);
  }, []);

  const updateRadioQueue = useCallback((nextQueue: MusicQueueTrack[], anchor?: RadioClockAnchor) => {
    const current = queueRef.current[currentIndexRef.current];
    if (current?.playbackMode !== 'radio' || !nextQueue.length || nextQueue.some(track => track.playbackMode !== 'radio')) return;
    radioStationRef.current = { tracks: nextQueue, anchor };
    const nextIndex = nextQueue.findIndex(track => (current.playlistEntryId
      ? track.playlistEntryId === current.playlistEntryId : track.id === current.id) && track.audioUrl === current.audioUrl);
    if (nextIndex < 0) return;
    if (queueRef.current.length === nextQueue.length && queueRef.current.every((track, index) =>
      track.id === nextQueue[index].id && track.audioUrl === nextQueue[index].audioUrl && track.durationSeconds === nextQueue[index].durationSeconds)) return;
    queueRef.current = nextQueue;
    currentIndexRef.current = nextIndex;
    setQueue(nextQueue);
    setCurrentIndex(nextIndex);
  }, []);

  const radioIsPlaying = currentTrack?.playbackMode === 'radio' && isPlaying;
  useEffect(() => {
    if (!radioIsPlaying) return;
    let cancelled = false;
    let refreshing = false;

    function synchronize() {
      const station = radioStationRef.current;
      const audio = audioRef.current;
      const current = queueRef.current[currentIndexRef.current];
      if (!station || !audio || audio.paused || audio.seeking || audio.readyState < 2 || current?.playbackMode !== 'radio') return;
      const live = radioClockPosition(station.tracks, station.anchor);
      const target = station.tracks[live.index];
      if (!target) return;
      if (target.playlistEntryId !== current.playlistEntryId || target.id !== current.id) {
        startTrackRef.current(station.tracks, live.index, 'auto', live.offsetSeconds);
      } else if (Math.abs(audio.currentTime - live.offsetSeconds) > 2) {
        try { audio.currentTime = live.offsetSeconds; } catch { /* Retry on the next clock tick. */ }
      }
    }

    async function refresh() {
      if (refreshing) return;
      refreshing = true;
      try {
        const station = await loadRadioStation(true);
        let rotation = await loadRadioBundle();
        if (rotation.rotationKey !== station.rotationKey) rotation = await loadRadioBundle(true);
        if (cancelled || rotation.rotationKey !== station.rotationKey || !station.anchor) return;
        updateRadioQueue(rotation.tracks.map(track => ({
          id: track.trackId, playlistEntryId: track.playlistEntryId, title: track.title,
          artist: track.artistName, releaseTitle: track.releaseTitle, artworkUrl: track.coverUrl,
          audioUrl: track.audioUrl, durationSeconds: track.durationSeconds, productId: track.productId,
          playbackMode: 'radio',
        })), station.anchor);
        synchronize();
      } catch {
        // Continue on the last valid clock while the network recovers.
      } finally {
        refreshing = false;
      }
    }

    synchronize();
    const clockTimer = window.setInterval(synchronize, 2000);
    const refreshTimer = window.setInterval(() => void refresh(), 30_000);
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        synchronize();
        void refresh();
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('pageshow', onVisible);
    return () => {
      cancelled = true;
      window.clearInterval(clockTimer);
      window.clearInterval(refreshTimer);
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('pageshow', onVisible);
    };
  }, [radioIsPlaying, updateRadioQueue]);

  function toggleTrack(nextQueue: MusicQueueTrack[], index: number) {
    const nextTrack = nextQueue[index];
    if (!nextTrack?.audioUrl) return;

    if (currentTrack?.id === nextTrack.id) {
      togglePlayback();
      return;
    }

    startTrack(nextQueue, index, 'manual');
  }

  function queueNext(track: MusicQueueTrack) {
    if (!track.audioUrl) return;
    const currentQueue = queueRef.current;
    if (currentIndexRef.current < 0 || currentQueue.length === 0) {
      startTrack([track], 0, 'queue');
      return;
    }

    const nextQueue = currentQueue.filter(item => item.id !== track.id);
    nextQueue.splice(currentIndexRef.current + 1, 0, track);
    queueRef.current = nextQueue;
    setQueue(nextQueue);
    setPlaybackError('');
  }

  function queueReleaseNext(tracks: MusicQueueTrack[]) {
    const playable = tracks.filter(track => track.audioUrl);
    if (!playable.length) return;
    const currentQueue = queueRef.current;
    if (currentIndexRef.current < 0 || currentQueue.length === 0) {
      startTrack(playable, 0, 'queue');
      return;
    }
    const releaseIds = new Set(playable.map(track => track.id));
    const nextQueue = currentQueue.filter((track, index) => index <= currentIndexRef.current || !releaseIds.has(track.id));
    const insertAt = currentIndexRef.current + 1;
    nextQueue.splice(insertAt, 0, ...playable.filter(track => !nextQueue.some(existing => existing.id === track.id)));
    queueRef.current = nextQueue;
    setQueue(nextQueue);
    setPlaybackError('');
  }

  function shuffleQueue() {
    const currentQueue = queueRef.current;
    const activeIndex = currentIndexRef.current;
    const activeTrack = currentQueue[activeIndex];
    if (!activeTrack || activeTrack.playbackMode === 'radio' || currentQueue.length < 3) return;

    const shuffled = currentQueue.filter((_, index) => index !== activeIndex);
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }

    const nextQueue = [activeTrack, ...shuffled];
    queueRef.current = nextQueue;
    currentIndexRef.current = 0;
    setQueue(nextQueue);
    setCurrentIndex(0);
    setPlaybackError('');
  }

  function playQueueIndex(index: number) {
    const currentQueue = queueRef.current;
    if (!currentQueue[index]) return;
    startTrack(currentQueue, index, 'queue');
  }

  function removeFromQueue(index: number) {
    const currentQueue = queueRef.current;
    const removedTrack = currentQueue[index];
    if (!removedTrack || removedTrack.playbackMode === 'radio') return;

    const nextQueue = currentQueue.filter((_, itemIndex) => itemIndex !== index);
    if (nextQueue.length === 0) {
      clear();
      return;
    }

    const activeIndex = currentIndexRef.current;
    if (index === activeIndex) {
      startTrack(nextQueue, Math.min(index, nextQueue.length - 1), 'queue');
      return;
    }

    const nextIndex = index < activeIndex ? activeIndex - 1 : activeIndex;
    queueRef.current = nextQueue;
    currentIndexRef.current = nextIndex;
    setQueue(nextQueue);
    setCurrentIndex(nextIndex);
    setPlaybackError('');
  }

  function togglePlayback() {
    const audio = audioRef.current;
    if (!audio || !currentTrack) return;

    if (!audio.paused) {
      playAttemptRef.current += 1;
      audio.pause();
      setIsPlaying(false);
      setIsBuffering(false);
      return;
    }

    void requestPlayback(audio, currentTrack.audioUrl);
  }

  function toggleRadioPlayback() {
    const currentQueue = queueRef.current;
    const activeTrack = currentQueue[currentIndexRef.current];
    if (!activeTrack || activeTrack.playbackMode !== 'radio') return;

    if (!audioRef.current?.paused) {
      playAttemptRef.current += 1;
      audioRef.current?.pause();
      setIsPlaying(false);
      setIsBuffering(false);
      return;
    }

    if (radioStationRef.current) {
      const station = radioStationRef.current;
      const live = radioClockPosition(station.tracks, station.anchor);
      if (live.index >= 0) startTrack(station.tracks, live.index, 'queue', live.offsetSeconds);
      return;
    }

    const totalDuration = currentQueue.reduce((sum, track) => sum + Math.max(0, track.durationSeconds ?? 0), 0);
    if (totalDuration <= 0) {
      startTrack(currentQueue, Math.max(0, currentIndexRef.current), 'queue');
      return;
    }

    const anchorSeconds = Date.parse('2026-01-01T00:00:00.000Z') / 1000;
    const loopedSeconds = Math.max(0, Math.floor(Date.now() / 1000) - anchorSeconds) % totalDuration;
    let cursor = 0;
    for (let index = 0; index < currentQueue.length; index += 1) {
      const trackDuration = Math.max(0, currentQueue[index].durationSeconds ?? 0);
      if (loopedSeconds < cursor + trackDuration) {
        startTrack(currentQueue, index, 'queue', loopedSeconds - cursor);
        return;
      }
      cursor += trackDuration;
    }
  }

  function setVolume(nextVolume: number) {
    const normalizedVolume = Math.max(0, Math.min(1, nextVolume));
    setVolumeState(normalizedVolume);
    setMuted(normalizedVolume === 0);
  }

  function toggleMute() {
    setMuted(current => !current);
    if (volume === 0) setVolumeState(1);
  }

  function playNext() {
    const currentQueue = queueRef.current;
    if (!currentQueue.length) return;
    if (currentIndexRef.current >= currentQueue.length - 1) return;
    startTrack(currentQueue, currentIndexRef.current + 1, 'next');
  }

  function playPrevious() {
    const audio = audioRef.current;
    const currentQueue = queueRef.current;
    if (!currentQueue.length) return;
    if (audio && audio.currentTime > 3) {
      audio.currentTime = 0;
      position.set(0);
      return;
    }
    startTrack(currentQueue, Math.max(0, currentIndexRef.current - 1), 'previous');
  }

  function seek(time: number) {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = Math.max(0, Math.min(time, duration || 0));
    position.set(audio.currentTime);
    setPlaybackError(current => current === 'Tap play to resume.' ? '' : current);
  }

  function clear() {
    playAttemptRef.current += 1;
    const audio = audioRef.current;
    const warmAudio = preloadedAudioRef.current;
    audio?.pause();
    if (audio) removeAudioSource(audio);
    warmAudio?.pause();
    if (warmAudio) removeAudioSource(warmAudio);
    queueRef.current = [];
    currentIndexRef.current = -1;
    setQueue([]);
    setCurrentIndex(-1);
    setIsPlaying(false);
    setIsBuffering(false);
    position.set(0);
    setDuration(0);
    setPlaybackError('');
    setExpandedState(false);
    if (typeof window !== 'undefined') window.sessionStorage.removeItem(MUSIC_PLAYER_STORAGE_KEY);
  }

  const value: MusicPlayerContextValue = {
    queue,
    currentTrack,
    currentIndex,
    isPlaying,
    isBuffering,
    position,
    duration,
    volume,
    muted,
    playbackError,
    expanded,
    setExpanded,
    playQueue,
    playRadio,
    updateRadioQueue,
    toggleTrack,
    queueNext,
    queueReleaseNext,
    shuffleQueue,
    playQueueIndex,
    removeFromQueue,
    clearQueue: clear,
    togglePlayback,
    toggleRadioPlayback,
    playNext,
    playPrevious,
    seek,
    setVolume,
    toggleMute,
    clear,
  };

  return (
    <MusicPlayerContext.Provider value={value}>
      {children}
      <audio ref={audioRef} className="ui44-visually-hidden-media" preload="metadata" playsInline aria-hidden="true" />
      <audio ref={preloadedAudioRef} className="ui44-visually-hidden-media" preload="none" playsInline aria-hidden="true" />
    </MusicPlayerContext.Provider>
  );
}

function removeAudioSource(audio: HTMLAudioElement) {
  audio.removeAttribute('src');
  try {
    audio.load();
  } catch {
    // Loading an empty source can throw in older WebKit builds.
  }
}

function emitMusicTrackEvent(
  name: typeof MUSIC_TRACK_STARTED_EVENT | typeof MUSIC_TRACK_COMPLETED_EVENT,
  track: MusicQueueTrack,
  index: number,
  reason: MusicTrackPlaybackEventDetail['reason'],
) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent<MusicTrackPlaybackEventDetail>(name, {
    detail: {
      track,
      trackId: track.id,
      productId: track.productId ?? null,
      index,
      reason,
    },
  }));
}

export function useMusicPlayer() {
  const context = useContext(MusicPlayerContext);
  if (!context) throw new Error('useMusicPlayer must be used inside MusicPlayerProvider');
  return context;
}

export function useMusicPlayerTime() {
  const { position } = useMusicPlayer();
  return useSyncExternalStore(position.subscribe, position.getSnapshot, initialPlaybackTime);
}

function PlayerIcon({ name }: { name: 'play' | 'pause' | 'stop' | 'previous' | 'next' | 'shuffle' | 'queue' | 'volume' | 'muted' | 'chevron' | 'remove' }) {
  return <span className={`music-player-icon music-player-icon-${name}`} aria-hidden="true" />;
}

export function MusicPlayerBar() {
  const pathname = usePathname();
  const currentTime = useMusicPlayerTime();
  const {
    currentTrack,
    currentIndex,
    queue,
    isPlaying,
    isBuffering,
    duration,
    volume,
    muted,
    playbackError,
    expanded,
    setExpanded,
    togglePlayback,
    toggleRadioPlayback,
    shuffleQueue,
    playNext,
    playPrevious,
    playQueueIndex,
    removeFromQueue,
    seek,
    setVolume,
    toggleMute,
    clear,
  } = useMusicPlayer();
  const [queueOpen, setQueueOpen] = useState(false);
  const [shuffleEnabled, setShuffleEnabled] = useState(false);
  const dragStartYRef = useRef<number | null>(null);
  const expandedTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const sheetRef = useRef<HTMLElement | null>(null);
  const lastPathnameRef = useRef(pathname);

  useEffect(() => {
    if (!expanded) return;
    const frame = window.requestAnimationFrame(() => closeButtonRef.current?.focus());
    return () => window.cancelAnimationFrame(frame);
  }, [expanded]);

  useEffect(() => {
    if (lastPathnameRef.current === pathname) return;
    lastPathnameRef.current = pathname;
    setExpanded(false);
    setQueueOpen(false);
  }, [pathname, setExpanded]);

  useEffect(() => {
    if (!expanded) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setExpanded(false);
        setQueueOpen(false);
        window.requestAnimationFrame(() => expandedTriggerRef.current?.focus());
        return;
      }
      if (event.key !== 'Tab' || !sheetRef.current) return;
      const focusable = Array.from(sheetRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not(:disabled), input:not(:disabled), [tabindex]:not([tabindex="-1"])',
      ));
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [expanded, setExpanded]);

  if (!currentTrack) return null;

  const effectiveDuration = duration || currentTrack.durationSeconds || 0;
  const isRadioPlayback = currentTrack.playbackMode === 'radio';
  if (isRadioPlayback) return null;
  const canPlayPrevious = currentIndex > 0;
  const canPlayNext = currentIndex < queue.length - 1;
  const percent = progressPercent(currentTime, effectiveDuration);
  const compactSubtitle = playbackError || (isBuffering ? 'Buffering…' : currentTrack.artist);
  const currentTrackHref = trackHref(currentTrack);
  const showingQueue = queueOpen && !isRadioPlayback;
  const playerClassName = [
    'ui44-player-bar music-player-bar',
    isRadioPlayback ? 'music-player-bar-radio' : '',
    expanded ? 'music-player-bar-expanded' : '',
  ].filter(Boolean).join(' ');

  function openExpanded(event: React.MouseEvent<HTMLButtonElement>) {
    expandedTriggerRef.current = event.currentTarget;
    setExpanded(true);
    setQueueOpen(false);
  }

  function openQueue(event: React.MouseEvent<HTMLButtonElement>) {
    expandedTriggerRef.current = event.currentTarget;
    setExpanded(true);
    setQueueOpen(true);
  }

  function minimizeExpanded() {
    setExpanded(false);
    setQueueOpen(false);
    window.requestAnimationFrame(() => expandedTriggerRef.current?.focus());
  }

  function closeExpandedLayer() {
    if (queueOpen && window.matchMedia('(max-width: 768px)').matches) {
      setQueueOpen(false);
      return;
    }
    minimizeExpanded();
  }

  function toggleExpandedQueue() {
    setQueueOpen(!queueOpen);
  }

  function toggleShuffle() {
    const nextEnabled = !shuffleEnabled;
    if (nextEnabled) shuffleQueue();
    setShuffleEnabled(nextEnabled);
  }

  function onSheetPointerDown(event: React.PointerEvent<HTMLElement>) {
    dragStartYRef.current = event.clientY;
  }

  function onSheetPointerUp(event: React.PointerEvent<HTMLElement>) {
    const startY = dragStartYRef.current;
    dragStartYRef.current = null;
    if (typeof startY !== 'number') return;
    if (event.clientY - startY > 72) minimizeExpanded();
  }

  return (
    <>
      <div
        className={playerClassName}
        role="region"
        aria-label="Music player"
        style={{ '--music-progress': String(percent / 100) } as CSSProperties}
      >
        <button type="button" className="music-player-art music-player-open-target" onClick={openExpanded} aria-label="Open Now Playing">
          {currentTrack.artworkUrl ? (
            <PublicArtwork src={currentTrack.artworkUrl} alt="" sizes="56px" fetchPriority="low" />
          ) : (
            <span className="music-player-art-fallback" aria-hidden="true" />
          )}
        </button>
        <button type="button" className="music-player-copy music-player-open-target" onClick={openExpanded} aria-label="Open Now Playing">
          <span className="music-player-title">{currentTrack.title}</span>
          <span className="music-player-subtitle">{compactSubtitle}</span>
        </button>
        <div className="music-player-controls" aria-label="Playback controls">
          {isRadioPlayback ? (
            <button
              type="button"
              className="music-player-button music-player-button-primary music-player-button-icon music-player-radio-stop"
              onClick={toggleRadioPlayback}
              aria-label={isPlaying ? 'Pause live radio' : 'Resume live radio'}
            >
              <PlayerIcon name={isPlaying ? 'stop' : 'play'} />
            </button>
          ) : (
            <>
            <button type="button" className="music-player-button music-player-button-icon music-player-mini-skip music-player-mini-previous" onClick={playPrevious} aria-label="Previous track" disabled={!canPlayPrevious}>
              <PlayerIcon name="previous" />
            </button>
            <button type="button" className="music-player-button music-player-button-primary music-player-button-icon" onClick={togglePlayback} aria-label={isPlaying ? 'Pause' : 'Play'}>
              <PlayerIcon name={isPlaying ? 'pause' : 'play'} />
            </button>
            <button type="button" className="music-player-button music-player-button-icon music-player-close music-player-close-mobile" onClick={clear} aria-label="Close player">
              <PlayerIcon name="remove" />
            </button>
            <button type="button" className="music-player-button music-player-button-icon music-player-mini-skip music-player-mini-next" onClick={playNext} aria-label="Next track" disabled={!canPlayNext}>
              <PlayerIcon name="next" />
            </button>
            </>
          )}
        </div>
        <div className="music-player-progress">
          <span>{formatPlayerTime(currentTime)}</span>
          <Ui44RangeInput
            min="0"
            max={Math.max(1, Math.round(effectiveDuration))}
            value={Math.min(Math.round(currentTime), Math.max(1, Math.round(effectiveDuration)))}
            onChange={event => seek(Number(event.target.value))}
            aria-label="Playback position"
          />
          <span>{formatPlayerTime(effectiveDuration)}</span>
        </div>
        <div className="music-player-volume">
          <button type="button" className="music-player-button music-player-button-icon" onClick={toggleMute} aria-label={muted ? 'Unmute' : 'Mute'}>
            <PlayerIcon name={muted || volume === 0 ? 'muted' : 'volume'} />
          </button>
          <Ui44RangeInput
            min="0"
            max="1"
            step="0.01"
            value={muted ? 0 : volume}
            onChange={event => setVolume(Number(event.target.value))}
            aria-label="Volume"
          />
        </div>
        <div className="music-player-actions">
          {!isRadioPlayback && (
            <button type="button" className="music-player-button music-player-button-icon music-player-mini-queue" onClick={openQueue} aria-label="Open queue">
              <PlayerIcon name="queue" />
            </button>
          )}
          <button type="button" className="music-player-button music-player-button-icon music-player-close music-player-close-desktop" onClick={clear} aria-label="Close player">
            <PlayerIcon name="remove" />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="ui44-player-overlay music-player-overlay" role="presentation">
          <button type="button" className="music-player-scrim" aria-label="Minimize Now Playing" onClick={minimizeExpanded} />
          <section
            ref={sheetRef}
            className={showingQueue ? 'ui44-player-sheet music-player-sheet music-player-sheet-queue-open' : 'ui44-player-sheet music-player-sheet music-player-sheet-artwork'}
            role="dialog"
            aria-label="Now Playing"
            aria-modal="true"
            onPointerDown={onSheetPointerDown}
            onPointerUp={onSheetPointerUp}
            style={{ '--music-progress': String(percent / 100) } as CSSProperties}
          >
            {!showingQueue && currentTrack.artworkUrl ? (
              <>
                <div
                  className="music-player-artwork-background"
                  style={{ backgroundImage: artworkBackdrop(currentTrack.artworkUrl) }}
                  aria-hidden="true"
                />
                <div className="music-player-artwork-veil" aria-hidden="true" />
              </>
            ) : null}
            <div className="music-player-sheet-header">
              <span className="music-player-sheet-header-spacer" aria-hidden="true" />
              <span className="music-player-sheet-header-spacer" aria-hidden="true" />
              <button
                ref={closeButtonRef}
                type="button"
                className="music-player-sheet-minimize"
                onClick={closeExpandedLayer}
                aria-label={showingQueue ? 'Close queue or player' : 'Close player'}
              >
                <PlayerIcon name="remove" />
              </button>
            </div>

            <div className="music-player-sheet-main">
              <div className="music-player-sheet-art">
                {currentTrack.releaseHref ? <Link href={currentTrack.releaseHref} onClick={minimizeExpanded} aria-label={`Open ${currentTrack.releaseTitle || currentTrack.title}`}>
                  {currentTrack.artworkUrl ? (
                    <PublicArtwork src={currentTrack.artworkUrl} alt="" sizes={DETAIL_ARTWORK_SIZES} />
                  ) : (
                    <span className="music-player-art-fallback" aria-hidden="true" />
                  )}
                </Link> : currentTrack.artworkUrl ? (
                  <PublicArtwork src={currentTrack.artworkUrl} alt="" sizes={DETAIL_ARTWORK_SIZES} />
                ) : (
                  <span className="music-player-art-fallback" aria-hidden="true" />
                )}
              </div>
              <div className="music-player-sheet-copy">
                <h2>{currentTrackHref ? <Link href={currentTrackHref} onClick={minimizeExpanded}>{currentTrack.title}</Link> : currentTrack.title}</h2>
                <p>{currentTrack.artistHref ? <Link href={currentTrack.artistHref} onClick={minimizeExpanded}>{currentTrack.artist}</Link> : currentTrack.artist}</p>
              </div>
              {!isRadioPlayback && <div className="music-player-sheet-progress">
                <Ui44RangeInput
                  min="0"
                  max={Math.max(1, Math.round(effectiveDuration))}
                  value={Math.min(Math.round(currentTime), Math.max(1, Math.round(effectiveDuration)))}
                  onChange={event => seek(Number(event.target.value))}
                  aria-label="Playback position"
                />
                <div className="music-player-sheet-times">
                  <span>{formatPlayerTime(currentTime)}</span>
                  <span>-{formatPlayerTime(Math.max(0, effectiveDuration - currentTime))}</span>
                </div>
              </div>}
              <div className="music-player-sheet-controls">
                {isRadioPlayback ? (
                  <button
                    type="button"
                    className="music-player-sheet-button music-player-sheet-button-primary music-player-sheet-radio-stop"
                    onClick={toggleRadioPlayback}
                    aria-label={isPlaying ? 'Pause live radio' : 'Resume live radio'}
                  >
                    <PlayerIcon name={isPlaying ? 'stop' : 'play'} />
                  </button>
                ) : (
                  <>
                  <button
                    type="button"
                    className={shuffleEnabled ? 'music-player-sheet-button music-player-sheet-button-utility music-player-sheet-shuffle music-player-sheet-button-active' : 'music-player-sheet-button music-player-sheet-button-utility music-player-sheet-shuffle'}
                    onClick={toggleShuffle}
                    aria-label={shuffleEnabled ? 'Turn shuffle off' : 'Turn shuffle on'}
                    aria-pressed={shuffleEnabled}
                    disabled={queue.length < 3}
                  >
                    <PlayerIcon name="shuffle" />
                  </button>
                  <button type="button" className="music-player-sheet-button" onClick={playPrevious} aria-label="Previous track" disabled={!canPlayPrevious}>
                    <PlayerIcon name="previous" />
                  </button>
                  <button type="button" className="music-player-sheet-button music-player-sheet-button-primary" onClick={togglePlayback} aria-label={isPlaying ? 'Pause' : 'Play'}>
                    <PlayerIcon name={isPlaying ? 'pause' : 'play'} />
                  </button>
                  <button type="button" className="music-player-sheet-button" onClick={playNext} aria-label="Next track" disabled={!canPlayNext}>
                    <PlayerIcon name="next" />
                  </button>
                  <button
                    type="button"
                    className={showingQueue ? 'music-player-sheet-button music-player-sheet-button-utility music-player-sheet-button-queue music-player-sheet-button-active' : 'music-player-sheet-button music-player-sheet-button-utility music-player-sheet-button-queue'}
                    onClick={toggleExpandedQueue}
                    aria-label={showingQueue ? 'Hide queue' : 'Show queue'}
                    aria-pressed={showingQueue}
                  >
                    <PlayerIcon name="queue" />
                  </button>
                  </>
                )}
              </div>
            </div>

            {!isRadioPlayback && <div className={showingQueue ? 'ui44-player-queue music-player-queue music-player-queue-open' : 'ui44-player-queue music-player-queue'}>
              <div className="music-player-queue-head">
                <span>Queue</span>
                <span>{isRadioPlayback ? 'Live Radio' : `${Math.max(0, queue.length - currentIndex - 1)} next`}</span>
              </div>
              <div className="music-player-queue-list">
                {queue.slice(currentIndex + 1).map((track, upcomingIndex) => {
                  const queueIndex = currentIndex + 1 + upcomingIndex;
                  return (
                  <div key={`${track.id}:${queueIndex}`} className="music-player-queue-row">
                    <button type="button" className="music-player-queue-play" onClick={() => playQueueIndex(queueIndex)} aria-label={`Play ${track.title}`}>
                      <span className="music-player-queue-art" aria-hidden="true">
                        {track.artworkUrl ? (
                          <PublicArtwork src={track.artworkUrl} alt="" sizes="48px" fetchPriority="low" />
                        ) : null}
                      </span>
                      <span className="music-player-queue-copy">
                        <span>{track.title}</span>
                        <span>{track.artist}{track.releaseTitle ? ` - ${track.releaseTitle}` : ''}</span>
                      </span>
                    </button>
                    {track.playbackMode !== 'radio' && (
                      <button type="button" className="music-player-queue-remove" onClick={() => removeFromQueue(queueIndex)} aria-label={`Remove ${track.title} from queue`}>
                        <PlayerIcon name="remove" />
                      </button>
                    )}
                  </div>
                  );
                })}
                {queue.length - currentIndex - 1 <= 0 && (
                  <div className="music-player-queue-empty">Nothing else is queued.</div>
                )}
              </div>
            </div>}
          </section>
        </div>
      )}
    </>
  );
}
