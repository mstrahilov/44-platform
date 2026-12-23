export type NotificationPreferenceKind = 'mentions' | 'replies' | 'likes' | 'messages' | 'achievements';

export const WEB_PUSH_PREFERENCE_FOR_EVENT: Record<string, NotificationPreferenceKind | undefined> = {
  mention_received: 'mentions',
  reply_received: 'replies',
  like_received: 'likes',
  message_received: 'messages',
  achievement_unlocked: 'achievements',
};
