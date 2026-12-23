import assert from 'node:assert/strict';
import { notificationSourceKey } from '../src/lib/notificationSourceKey';
import type { AchievementEvent } from '../src/lib/platform';

const event = (event_type: string, metadata: Record<string, unknown> = {}): AchievementEvent => ({
  id: 'event', user_id: 'recipient', item_id: null, achievement_id: null,
  created_at: '2026-12-22T12:00:00Z', event_type, metadata,
});

assert.equal(notificationSourceKey(event('reply_received', { reply_id: 'r1' })), 'reply/r1');
assert.notEqual(notificationSourceKey(event('reply_received', { reply_id: 'r1' })),
  notificationSourceKey(event('reply_received', { reply_id: 'r2' })));
assert.equal(notificationSourceKey(event('mention_received', { reply_id: 'r1' })), 'mention-reply/r1');
assert.equal(notificationSourceKey(event('mention_received', { post_id: 'p1' })), null);
assert.equal(notificationSourceKey(event('message_received', { conversation_id: 'c1' })), null);
assert.equal(notificationSourceKey(event('message_received', { message_id: 'm1' })), 'message/m1');
const like = event('like_received', { post_id: 'p1', actor_user_id: 'a1' });
assert.notEqual(notificationSourceKey(like), notificationSourceKey({ ...like, created_at: '2026-12-22T12:01:00Z' }));
assert.equal(notificationSourceKey({ ...event('achievement_unlocked'), achievement_id: 'a1' }), 'achievement/a1');
assert.equal(notificationSourceKey(event('internal_playback')), null);
console.log('Notification source contract passed.');
