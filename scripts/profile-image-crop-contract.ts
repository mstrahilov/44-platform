import assert from 'node:assert/strict';
import { profileCropRect } from '../src/lib/profileImageCrop';

assert.deepEqual(profileCropRect(4000, 2000, 1, { x: 0.5, y: 0.5 }), {
  x: 1000, y: 0, size: 2000, center: { x: 0.5, y: 0.5 },
});
assert.deepEqual(profileCropRect(2000, 4000, 1, { x: 0.5, y: 0 }), {
  x: 0, y: 0, size: 2000, center: { x: 0.5, y: 0.25 },
});
assert.deepEqual(profileCropRect(2000, 4000, 2, { x: 1, y: 1 }), {
  x: 1000, y: 3000, size: 1000, center: { x: 0.75, y: 0.875 },
});
assert.equal(profileCropRect(1024, 1024, 1, { x: 0.5, y: 0.5 }).size, 1024);
console.log('Profile image crop geometry passed.');
