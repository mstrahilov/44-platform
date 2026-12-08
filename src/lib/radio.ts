import { creatorHref } from '@/lib/platform';
import { supabase } from '@/lib/supabase';

export type RadioPlayableTrack = {
  playlistEntryId: string;
  trackId: string;
  artistKey: string;
  title: string;
  artistName: string;
  artistProfileSlug: string | null;
  artistAvatarUrl: string | null;
  coverUrl: string | null;
  audioUrl: string;
  durationSeconds: number;
  productId: string;
  releaseTitle: string;
  releaseHref: string;
  trackHref: string;
  trackNumber: number | null;
  sortOrder: number;
};

export type RadioAnchor = { trackId: string; offsetSeconds: number; receivedAt: number };
export type RadioBundle = {
  tracks: RadioPlayableTrack[];
  rotationKey: string;
  requiresSetup: boolean;
  status: string;
  anchor?: RadioAnchor;
  rotationComplete?: boolean;
};

type RadioTrackPayload = {
  id: string; playlist_entry_id: string; artist_key: string | null;
  title: string; artist_name: string; artwork_url: string | null;
  audio_url: string; duration: number; item_id: string; release_title: string;
  track_number: number | null; sort_order: number; added_at: string;
};
type StationPayload = {
  contract_version: number; current_track: RadioTrackPayload | null;
  playback_offset: number; rotation_version: string; upcoming_queue: RadioTrackPayload[];
};
type RotationPayload = { contract_version: number; version: string; unchanged: boolean; tracks: RadioTrackPayload[] };

const RADIO_BUNDLE_TTL_MS = 30_000;
type RequestCache = { expiresAt: number; promise: Promise<RadioBundle> };
let radioBundleCache: RequestCache | null = null;
let stationCache: RequestCache | null = null;
let previousRotation: RadioBundle | null = null;

export function radioTrackFromPayload(track: RadioTrackPayload): RadioPlayableTrack {
  if (!track?.id || !track.item_id || !track.audio_url || !Number.isFinite(track.duration) || track.duration <= 0) {
    throw new Error('Radio returned an invalid track.');
  }
  const releaseHref = `/store/item/${track.item_id}`;
  return {
    playlistEntryId: track.playlist_entry_id, trackId: track.id,
    artistKey: track.artist_key || track.artist_name, title: track.title,
    artistName: track.artist_name, artistProfileSlug: null, artistAvatarUrl: null,
    coverUrl: track.artwork_url, audioUrl: track.audio_url,
    durationSeconds: track.duration, productId: track.item_id,
    releaseTitle: track.release_title, releaseHref,
    trackHref: `${releaseHref}?track=${track.id}`, trackNumber: track.track_number,
    sortOrder: track.sort_order,
  };
}

export function loadRadioStation(force = false): Promise<RadioBundle> {
  if (!force && stationCache && stationCache.expiresAt > Date.now()) return stationCache.promise;
  const request: RequestCache = { expiresAt: Infinity, promise: fetchStation() };
  stationCache = request;
  void request.promise.then(() => {
    request.expiresAt = Date.now() + RADIO_BUNDLE_TTL_MS;
  }, () => { if (stationCache === request) stationCache = null; });
  return request.promise;
}

async function fetchStation(): Promise<RadioBundle> {
  const result = await supabase.rpc('get_radio_station_snapshot_v1');
  if (result.error) throw result.error;
  const station = result.data as unknown as StationPayload;
  if (station?.contract_version !== 1 || !station.rotation_version || !Array.isArray(station.upcoming_queue)
    || station.upcoming_queue.length > 12 || !Number.isFinite(station.playback_offset) || station.playback_offset < 0) {
    throw new Error('Radio returned an invalid station snapshot.');
  }
  // A wrapped upcoming queue is returned in absolute playlist order. Restore
  // its cyclic order before using the snapshot as an immediately playable queue.
  const current = station.current_track;
  const compare = (left: RadioTrackPayload, right: RadioTrackPayload) => left.sort_order - right.sort_order
    || left.added_at.localeCompare(right.added_at) || left.playlist_entry_id.localeCompare(right.playlist_entry_id);
  const upcoming = current ? [...station.upcoming_queue].sort((left, right) =>
    Number(compare(left, current) <= 0) - Number(compare(right, current) <= 0) || compare(left, right)) : [];
  return {
    tracks: current ? [current, ...upcoming].map(radioTrackFromPayload) : [],
    rotationKey: station.rotation_version, requiresSetup: false, status: '',
    rotationComplete: false,
    anchor: current ? { trackId: current.id, offsetSeconds: station.playback_offset, receivedAt: Date.now() } : undefined,
  };
}

export function loadRadioBundle(): Promise<RadioBundle> {
  if (radioBundleCache && radioBundleCache.expiresAt > Date.now()) return radioBundleCache.promise;
  const request: RequestCache = { expiresAt: Infinity, promise: loadRadioBundleUncached() };
  radioBundleCache = request;
  void request.promise.then(() => {
    request.expiresAt = Date.now() + RADIO_BUNDLE_TTL_MS;
  }, () => { if (radioBundleCache === request) radioBundleCache = null; });
  return request.promise;
}

async function loadRadioBundleUncached(): Promise<RadioBundle> {
  const result = await supabase.rpc('list_radio_rotation_v1', { version: previousRotation?.rotationKey ?? undefined });
  if (result.error) throw result.error;
  const rotation = result.data as unknown as RotationPayload;
  if (rotation?.contract_version !== 1 || !rotation.version || !Array.isArray(rotation.tracks)
    || rotation.tracks.length > 500 || (rotation.unchanged && rotation.tracks.length > 0)) {
    throw new Error('Radio returned an invalid rotation.');
  }
  if (rotation.unchanged && previousRotation?.rotationKey !== rotation.version) throw new Error('Radio rotation needs a fresh snapshot.');
  const tracks = rotation.unchanged && previousRotation?.rotationKey === rotation.version
    ? previousRotation.tracks : rotation.tracks.map(radioTrackFromPayload);
  previousRotation = {
    tracks, rotationKey: rotation.version, requiresSetup: false, status: '', rotationComplete: true,
  };
  return previousRotation;
}

export async function enrichRadioArtists(bundle: RadioBundle): Promise<RadioBundle> {
  const creatorIds = [...new Set(bundle.tracks.map(track => track.artistKey))]
    .filter(id => /^[0-9a-f-]{36}$/i.test(id));
  if (!creatorIds.length) return bundle;
  const result = await supabase.from('profiles').select('id,username,slug,avatar_url')
    .in('id', creatorIds).eq('is_published', true).is('deletion_requested_at', null);
  if (result.error) throw result.error;
  const profiles = new Map((result.data ?? []).map(profile => [profile.id, profile]));
  return { ...bundle, tracks: bundle.tracks.map(track => {
    const profile = profiles.get(track.artistKey);
    return profile ? { ...track, artistProfileSlug: profile.username || profile.slug, artistAvatarUrl: profile.avatar_url } : track;
  }) };
}

export function getSyncedRadioPlayback(args: {
  tracks: RadioPlayableTrack[]; now?: Date; anchorAt?: Date; anchor?: RadioAnchor;
}) {
  const { tracks, now = new Date(), anchorAt = new Date('2026-01-01T00:00:00.000Z'), anchor } = args;
  if (!tracks.length) return { index: -1, offsetSeconds: 0, elapsedSeconds: 0 };
  const totalDuration = tracks.reduce((sum, track) => sum + track.durationSeconds, 0);
  if (totalDuration <= 0) return { index: 0, offsetSeconds: 0, elapsedSeconds: 0 };
  const anchorIndex = anchor ? tracks.findIndex(track => track.trackId === anchor.trackId) : -1;
  const elapsedSeconds = anchor && anchorIndex >= 0
    ? tracks.slice(0, anchorIndex).reduce((sum, track) => sum + track.durationSeconds, 0)
      + anchor.offsetSeconds + Math.max(0, (now.getTime() - anchor.receivedAt) / 1000)
    : Math.max(0, Math.floor((now.getTime() - anchorAt.getTime()) / 1000));
  const loopedSeconds = elapsedSeconds % totalDuration;
  let cursor = 0;
  for (let index = 0; index < tracks.length; index += 1) {
    const nextCursor = cursor + tracks[index].durationSeconds;
    if (loopedSeconds < nextCursor) return { index, offsetSeconds: loopedSeconds - cursor, elapsedSeconds };
    cursor = nextCursor;
  }
  return { index: 0, offsetSeconds: 0, elapsedSeconds };
}

export function radioArtistHref(track: Pick<RadioPlayableTrack, 'artistProfileSlug'>) {
  return creatorHref(track.artistProfileSlug ?? null);
}
