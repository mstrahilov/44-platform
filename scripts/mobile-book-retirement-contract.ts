import assert from 'node:assert/strict';
import { isMobileCatalogItem, mobileMusicFormat, MOBILE_MUSIC_FORMATS } from '../src/lib/mobileCatalog';

assert.equal(isMobileCatalogItem({ experience_type: 'book' }), false);
assert.equal(isMobileCatalogItem({ experience_type: 'game' }), false);
assert.equal(isMobileCatalogItem({ experience_type: 'asset' }), true);
assert.equal(isMobileCatalogItem({ experience_type: 'music' }), true);
assert.deepEqual(MOBILE_MUSIC_FORMATS, ['Album', 'Single', 'Mixtape', 'EP']);
assert.equal(mobileMusicFormat({ experience_type: 'music', item_type: 'Song', browse_type: { label: 'Single' } }), 'Single');
assert.equal(mobileMusicFormat({ experience_type: 'music', item_type: 'EP' }), 'EP');
assert.equal(mobileMusicFormat({ experience_type: 'asset', item_type: 'Album' }), null);
console.log('Mobile catalog retirement contract passed.');
