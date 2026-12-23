import assert from 'node:assert/strict';
import { shouldDismissNotificationSwipe } from '../src/lib/notificationGestures';

assert.equal(shouldDismissNotificationSwipe(-80, 340, false), false);
assert.equal(shouldDismissNotificationSwipe(-254, 340, false), false);
assert.equal(shouldDismissNotificationSwipe(-255, 340, false), true);
assert.equal(shouldDismissNotificationSwipe(-183, 340, true), true);
assert.equal(shouldDismissNotificationSwipe(100, 340, true), false);
assert.equal(shouldDismissNotificationSwipe(-100, 0, false), false);
console.log('Notification gesture contract passed.');
