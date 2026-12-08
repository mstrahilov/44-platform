import assert from 'node:assert/strict';
import { searchLibraryCollection, type LibrarySearchCollection } from '../src/lib/librarySearch';
import type { LibraryItemRow, SavedMusicTrack } from '../src/lib/domain/library';
import type { Product } from '../src/lib/products';

function product(id: string, experience: string, title: string) {
  return { id, experience_type: experience, item_type: experience, title, creator: 'Fixture artist',
    status: 'published', cover_url: null, hero_url: null, creators: null } as Product;
}

function entry(item: Product, status = 'visible'): LibraryItemRow {
  return { id: `entry-${item.id}`, item_id: item.id, products: item,
    acquired_at: '2026-12-08T12:00:00Z', acquisition_type: 'free', status };
}

function track(item: Product, title: string): SavedMusicTrack {
  return { track_id: `track-${item.id}`, item_id: item.id, product: item, title,
    number: 1, duration_seconds: 60, audio_url: '/fixture.mp3', saved_at: '2026-12-08T12:00:00Z' };
}

const album = product('album', 'music', 'Shared album');
const partialAlbum = product('partial', 'music', 'Shared partial album');
const collection: LibrarySearchCollection = {
  items: [
    entry(album), entry(product('book', 'book', 'Shared book')),
    entry(product('asset', 'asset', 'Shared asset')),
    entry(product('game', 'game', 'Shared game')),
    entry(product('hidden', 'music', 'Shared hidden release'), 'hidden'),
    entry(product('archived', 'music', 'Shared archived release'), 'archived'),
  ],
  tracks: [track(album, 'Distinctive track title'), track(partialAlbum, 'Shared saved track')],
  playlists: [],
};

const results = searchLibraryCollection(collection, 'shared');
assert.deepEqual(results.map(group => group.title), ['Music', 'Books', 'Assets', 'Games']);
assert.deepEqual(results[0].results.map(result => result.id), ['entry-album', 'partial']);
assert.equal(results[0].results[0].href, '/library/item/entry-album');
assert.equal(results[0].results[1].href, '/library/music/partial');
assert.equal(results[1].results[0].shape, 'portrait');
assert.deepEqual(searchLibraryCollection(collection, '  '), []);
assert.deepEqual(searchLibraryCollection(collection, 'unknown title'), []);
const trackMatch = searchLibraryCollection(collection, 'distinctive')[0].results;
assert.equal(trackMatch.length, 1);
assert.equal(trackMatch[0].href, '/library/item/entry-album');
assert.deepEqual(searchLibraryCollection({ ...collection, tracks: null }, 'shared')[0].results.map(result => result.id), ['entry-album']);
assert.deepEqual(searchLibraryCollection({ items: [], tracks: [], playlists: [] }, 'fixture artist'), []);
console.log('Library search contract passed: category grouping, ownership scope, hidden entries, album deduplication, track matching, and detail routes.');
