import type { AchievementEvent } from '@/lib/platform';

export function notificationSourceKey(event: AchievementEvent): string | null {
  if (event.event_type === 'achievement_unlocked' && event.achievement_id) {
    return `achievement/${event.achievement_id}`;
  }
  const meta = event.metadata;
  const field = (key: string) => typeof meta?.[key] === 'string' && meta[key] ? String(meta[key]) : null;
  const reply = field('reply_id');
  const post = field('post_id');
  const actor = field('actor_user_id');
  const message = field('message_id');
  if (event.event_type === 'reply_received' && reply) return `reply/${reply}`;
  if (event.event_type === 'mention_received' && reply) return `mention-reply/${reply}`;
  if (event.event_type === 'mention_received' && field('source_kind') === 'post' && post) return `mention-post/${post}`;
  if (event.event_type === 'like_received' && post && actor) return `like/${post}/${actor}/${event.created_at}`;
  if (event.event_type === 'message_received' && message) return `message/${message}`;
  return null;
}
