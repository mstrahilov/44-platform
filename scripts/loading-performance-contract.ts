import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { supabase } from '../src/lib/supabase';
import { getSyncedRadioPlayback, loadRadioBundle, loadRadioStation, radioTrackFromPayload } from '../src/lib/radio';
import { newestPublishedMusicPerCreator, type Product } from '../src/lib/products';
import { listLatestMusicReleasesByCreator } from '../src/lib/domain/catalog';

function track(id: string, sortOrder: number) {
  return { id, playlist_entry_id: id, artist_key: 'creator', title: id, artist_name: 'Artist',
    artwork_url: null, audio_url: `/${id}.mp3`, duration: 60, item_id: `item-${id}`,
    release_title: id, track_number: 1, sort_order: sortOrder, added_at: '2026-12-08T00:00:00Z' };
}

async function main() {
const rawTracks = [track('a', 0), track('b', 1), track('c', 2)];
const originalRpc = supabase.rpc;
const originalFrom = supabase.from;
const originalNow = Date.now;
let clock = 100_000;
let stationCalls = 0;
let rotationCalls = 0;
Date.now = () => clock;
supabase.rpc = (async (name: string, args?: { version?: string }) => {
  if (name === 'get_radio_station_snapshot_v1') {
    stationCalls += 1;
    if (stationCalls === 1) return { data: null, error: new Error('Temporary network error') };
    return { data: { contract_version: 1, current_track: rawTracks[1], playback_offset: 10,
      rotation_version: 'v1', upcoming_queue: [rawTracks[0], rawTracks[2]] }, error: null };
  }
  assert.equal(name, 'list_radio_rotation_v1');
  rotationCalls += 1;
  return { data: { contract_version: 1, version: 'v1', unchanged: args?.version === 'v1',
    tracks: args?.version === 'v1' ? [] : rawTracks }, error: null };
}) as unknown as typeof supabase.rpc;

try {
  await assert.rejects(loadRadioStation(), /Temporary network/);
  const [station, coalescedStation] = await Promise.all([loadRadioStation(), loadRadioStation()]);
  assert.equal(stationCalls, 2, 'failed requests are retried and simultaneous callers share one request');
  assert.equal(station, coalescedStation);
  assert.deepEqual(station.tracks.map(value => value.trackId), ['b', 'c', 'a'], 'snapshot queue preserves cyclic order');
  const rotation = await loadRadioBundle();
  const now = new Date(clock + 5000);
  const snapshotPlayback = getSyncedRadioPlayback({ tracks: station.tracks, anchor: station.anchor, now });
  const fullPlayback = getSyncedRadioPlayback({ tracks: rotation.tracks, anchor: station.anchor, now });
  assert.equal(station.tracks[snapshotPlayback.index].trackId, rotation.tracks[fullPlayback.index].trackId);
  assert.equal(snapshotPlayback.offsetSeconds, fullPlayback.offsetSeconds, 'queue expansion preserves playback position');
  assert.equal(fullPlayback.offsetSeconds, 15);
  const afterTransition = getSyncedRadioPlayback({ tracks: rotation.tracks, anchor: station.anchor, now: new Date(clock + 65_000) });
  assert.equal(rotation.tracks[afterTransition.index].trackId, 'c');
  assert.equal(afterTransition.offsetSeconds, 15);
  assert.equal(await loadRadioBundle(), rotation);
  assert.equal(rotationCalls, 1);
  clock += 31_000;
  const revalidated = await loadRadioBundle();
  assert.equal(rotationCalls, 2);
  assert.equal(revalidated.tracks, rotation.tracks, 'unchanged server versions reuse the existing rotation');
  assert.throws(() => radioTrackFromPayload({ ...rawTracks[0], duration: 0 }), /invalid track/);
  const radioSource = await readFile('src/lib/radio.ts', 'utf8');
  assert.doesNotMatch(radioSource, /createElement\(['"]audio|readRemoteAudioDuration|hydrateMissingTrackDurations/);

  const releases = Array.from({ length: 13 }, (_, creator) => [
    { id: `old-${creator}`, author_id: `creator-${creator}`, creator: 'Same display name', title: 'Older',
      status: 'published', experience_type: 'music', created_at: '2026-12-01T00:00:00Z' },
    { id: `new-${creator}`, author_id: `creator-${creator}`, creator: 'Same display name', title: 'Latest',
      status: 'published', experience_type: 'music', created_at: '2026-12-08T00:00:00Z' },
  ]).flat() as Product[];
  const latest = newestPublishedMusicPerCreator([...releases, { ...releases[0], status: 'draft', created_at: '2026-12-09T00:00:00Z' }]);
  assert.equal(latest.length, 13, 'New Releases represents more than eight creators');
  assert.ok(latest.every(release => release.title === 'Latest'));
  assert.ok(latest.some(release => release.author_id === 'creator-0'), 'the featured creator remains eligible');
  const withoutFeatured = newestPublishedMusicPerCreator(releases, 'new-0');
  assert.equal(withoutFeatured.length, 13);
  assert.equal(withoutFeatured.find(release => release.author_id === 'creator-0')?.id, 'old-0',
    'a creator with a featured release contributes their next newest release');
  assert.equal(newestPublishedMusicPerCreator([releases[1]], 'new-0').length, 0,
    'a single-release creator appears only in the feature');
  let pages = 0;
  supabase.from = (() => {
    let cursor = false;
    let pageSize = 0;
    const query = {
      select() { return query; },
      eq(column: string, value: string) {
        assert.ok((column === 'status' && value === 'published') || (column === 'experience_type' && value === 'music'));
        return query;
      },
      order() { return query; },
      or() { cursor = true; return query; },
      neq(column: string, value: string) { assert.equal(column, 'id'); assert.equal(value, 'featured-release'); return query; },
      limit(size: number) { pageSize = size; return query; },
      then(resolve: (result: unknown) => void) {
        pages += 1;
        return Promise.resolve({ error: null, data: cursor ? [releases[3]] : Array.from({ length: pageSize }, (_, index) => ({ ...releases[1], id: `popular-${index}` })) }).then(resolve);
      },
    };
    return query;
  }) as unknown as typeof supabase.from;
  const paginated = await listLatestMusicReleasesByCreator('featured-release');
  assert.equal(pages, 2);
  assert.equal(paginated.length, 2, 'creators outside the first catalog page are included');
  console.log('Loading performance contract passed: Radio recovery, coalescing, anchors, transitions, version revalidation, canonical durations, and complete creator coverage.');
} finally {
  supabase.rpc = originalRpc;
  supabase.from = originalFrom;
  Date.now = originalNow;
}
}

void main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
