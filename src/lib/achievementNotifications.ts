import { supabase } from '@/lib/supabase';
import { isV1AchievementCode } from '@/lib/achievementCatalog';
import { notificationSourceKey } from '@/lib/notificationSourceKey';
import type { AchievementEvent, ProductAchievement } from '@/lib/platform';
import type { AchievementToastData } from '@/components/AchievementToast';

export const ACHIEVEMENT_NOTIFICATIONS_UPDATED = '44:achievement-notifications-updated';

export interface AchievementNotification extends AchievementToastData {
  createdAt?: string;
  productId?: string | null;
  href?: string | null;
  kind?: 'achievement' | 'reply' | 'mention' | 'like' | 'message' | 'system';
  actorUserId?: string | null;
  actorAvatarUrl?: string | null;
  achievementCode?: string | null;
  achievementIcon?: string | null;
  achievementArtworkUrl?: string | null;
  preview?: string | null;
}

function broadcastAchievementNotification(notification: AchievementNotification) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent(ACHIEVEMENT_NOTIFICATIONS_UPDATED, {
      detail: notification,
    }),
  );
}

export async function unlockAchievementForUser(
  userId: string,
  productId: string,
  achievement: Pick<ProductAchievement, 'id' | 'code' | 'title' | 'description' | 'trigger_type'>,
  metadata?: Record<string, unknown>,
) {
  void userId;
  const notifications = await requestAchievementEvaluation(productId, achievement.trigger_type, metadata);
  return notifications.find(notification => notification.id === achievement.id) ?? null;
}

export async function requestAchievementEvaluation(
  productId: string,
  triggerType: string,
  metadata?: Record<string, unknown>,
) {
  const sessionId = typeof metadata?.playback_session_id === 'string' ? metadata.playback_session_id : undefined;
  const { data, error } = await supabase.rpc('evaluate_item_achievements', {
    target_item_id: productId,
    requested_trigger_type: triggerType,
    target_session_id: sessionId,
    client_context: {
      ...(metadata ?? {}),
      timezone_offset_minutes: new Date().getTimezoneOffset(),
    },
  });
  if (error) throw error;
  if (!data) return [];

  return data.map(row => {
    const notification = {
      id: row.id,
      title: row.title,
      description: row.description,
      achievementCode: row.code,
      achievementIcon: row.icon,
    } satisfies AchievementNotification;
    broadcastAchievementNotification(notification);
    return notification;
  });
}

// Reply, mention, like, and message events are created by the reviewed live
// Supabase triggers. The client synthesizes notification rows from those events.

export async function loadAchievementNotifications(userId: string, limit = 24, visibleOnly = false): Promise<AchievementNotification[]> {
  let eventQuery = supabase
    .from('achievement_events')
    .select('id,user_id,item_id,achievement_id,event_type,metadata,created_at')
    .eq('user_id', userId);
  if (visibleOnly) {
    eventQuery = eventQuery.in('event_type', [
      'achievement_unlocked', 'reply_received', 'mention_received', 'like_received', 'message_received',
      'creator_access_granted', 'team_access_granted',
    ]);
  }
  const [{ data, error }, sellerNotices] = await Promise.all([
    eventQuery
      .order('created_at', { ascending: false })
      .order('id', { ascending: false })
      .limit(Math.max(1, Math.min(limit, 500))),
    supabase
      .from('creator_seller_notifications' as never)
      .select('id,title,body,href,created_at')
      .eq('creator_id' as never, userId)
      .order('created_at' as never, { ascending: false })
      .limit(10),
  ]);

  if (error) throw error;
  if (!data) return [];

  const eventRows = data as AchievementEvent[];
  const achievementIds = Array.from(
    new Set(
      eventRows
        .filter(item => item.event_type === 'achievement_unlocked')
        .map(item => item.achievement_id)
        .filter((value): value is string => Boolean(value)),
    ),
  );
  const actorIds = Array.from(new Set(eventRows
    .map(event => typeof event.metadata?.actor_user_id === 'string' ? event.metadata.actor_user_id : null)
    .filter((value): value is string => Boolean(value))));
  const achievementItemIds = Array.from(new Set(eventRows
    .filter(event => event.event_type === 'achievement_unlocked' && event.item_id)
    .map(event => event.item_id as string)));
  const actorBatches = Array.from({ length: Math.ceil(actorIds.length / 100) }, (_, index) =>
    actorIds.slice(index * 100, (index + 1) * 100));
  const replyIds = Array.from(new Set(eventRows
    .filter(event => ['reply_received', 'mention_received'].includes(event.event_type))
    .map(event => event.metadata?.reply_id)
    .filter((id): id is string => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))));
  const replyBatches = Array.from({ length: Math.ceil(replyIds.length / 100) }, (_, index) =>
    replyIds.slice(index * 100, (index + 1) * 100));
  // The canonical table enforces current moderation and visibility rules.
  const replyResults = await Promise.all(replyBatches.map(ids =>
    supabase.from('content_replies').select('id,body').in('id', ids)));
  const replyError = replyResults.find(result => result.error)?.error;
  if (replyError) throw replyError;
  const availableReplies = new Set(replyResults.flatMap(result => (result.data ?? []).map(row => row.id)));
  const checkedReplies = new Set(replyIds);
  const replyBodies = new Map(replyResults.flatMap(result =>
    (result.data ?? []).map(row => [row.id, row.body] as const)));
  const postIds = Array.from(new Set(eventRows
    .filter(event => ['like_received', 'reply_received', 'mention_received'].includes(event.event_type))
    .map(event => event.metadata?.post_id)
    .filter((id): id is string => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))));
  const postResults = await Promise.all(Array.from({ length: Math.ceil(postIds.length / 100) }, (_, index) =>
    supabase.from('content_entries').select('id,body,title').in('id', postIds.slice(index * 100, (index + 1) * 100))));
  const postError = postResults.find(result => result.error)?.error;
  if (postError) throw postError;
  const postBodies = new Map(postResults.flatMap(result =>
    (result.data ?? []).map(row => [row.id, row.body || row.title] as const)));
  const [{ data: achievements }, actorResults, { data: achievementItems }] = await Promise.all([
    achievementIds.length
      ? supabase.from('item_achievements').select('id,code,title,description,icon').in('id', achievementIds)
      : { data: [] },
    Promise.all(actorBatches.map(ids => supabase.from('profiles').select('id,avatar_url').in('id', ids))),
    achievementItemIds.length
      ? supabase.from('catalog_items').select('id,cover_url,hero_url').in('id', achievementItemIds)
      : { data: [] },
  ]);
  const actorError = actorResults.find(result => result.error)?.error;
  if (actorError) throw actorError;
  const actors = actorResults.flatMap(result => result.data ?? []);
  const achievementMap = new Map((achievements ?? [])
    .filter(item => isV1AchievementCode(item.code))
    .map(item => [item.id, item]));
  const actorAvatarMap = new Map((actors ?? []).map(actor => [actor.id, actor.avatar_url]));
  const itemArtworkMap = new Map((achievementItems ?? []).map(item => [item.id, item.cover_url || item.hero_url || null]));

  const notifications: AchievementNotification[] = [];
  const seenSourceKeys = new Set<string>();

  for (const event of eventRows) {
    const sourceKey = notificationSourceKey(event);
    if (sourceKey && seenSourceKeys.has(sourceKey)) continue;
    if (sourceKey) seenSourceKeys.add(sourceKey);
    // Deleted profiles are absent from the public profile query, including
    // accounts retained for protected transaction history. Never render their
    // stored names from notification metadata.
    const actorId = typeof event.metadata?.actor_user_id === 'string' ? event.metadata.actor_user_id : null;
    if (['reply_received', 'like_received', 'message_received', 'mention_received'].includes(event.event_type)
      && actorId && !actorAvatarMap.has(actorId)) continue;
    const replyId = typeof event.metadata?.reply_id === 'string' ? event.metadata.reply_id : null;
    const postId = typeof event.metadata?.post_id === 'string' ? event.metadata.post_id : null;
    // A deleted or inaccessible post cannot be a valid navigation target.
    if (['like_received', 'reply_received', 'mention_received'].includes(event.event_type)
      && postId && postIds.includes(postId) && !postBodies.has(postId)) continue;
    const preview = (replyId ? replyBodies.get(replyId) : postId ? postBodies.get(postId) : null)?.trim() || null;
    if (['reply_received', 'mention_received'].includes(event.event_type)
      && replyId && checkedReplies.has(replyId) && !availableReplies.has(replyId)) continue;

    if (event.event_type === 'achievement_unlocked') {
      const achievement = event.achievement_id ? achievementMap.get(event.achievement_id) : null;
      if (!achievement) continue;

      notifications.push({
        id: event.id,
        title: achievement.title,
        description: achievement.description,
        createdAt: event.created_at,
        productId: event.item_id,
        href: event.item_id ? `/library/item/${event.item_id}` : '/library',
        kind: 'achievement',
        achievementCode: achievement.code,
        achievementIcon: achievement.icon,
        achievementArtworkUrl: itemArtworkMap.get(event.item_id ?? '') ?? null,
      });
      continue;
    }

    if (event.event_type === 'reply_received') {
      const actorUserId = typeof event.metadata?.actor_user_id === 'string' ? event.metadata.actor_user_id : null;
      const actorName = typeof event.metadata?.actor_name === 'string' ? event.metadata.actor_name : 'Someone';
      const postId = typeof event.metadata?.post_id === 'string' ? event.metadata.post_id : null;
      const postSlug = typeof event.metadata?.post_slug === 'string' ? event.metadata.post_slug : null;
      const replyId = typeof event.metadata?.reply_id === 'string' ? event.metadata.reply_id : null;
      const threadIdentifier = postSlug || postId;
      notifications.push({
        id: event.id,
        title: actorName,
        description: 'replied to your post',
        createdAt: event.created_at,
        productId: null,
        href: threadIdentifier
          ? `/community/thread/${threadIdentifier}${replyId ? `/reply/${replyId}` : ''}`
          : '/notifications',
        kind: 'reply',
        preview,
        actorUserId,
        actorAvatarUrl: actorUserId ? actorAvatarMap.get(actorUserId) ?? null : null,
      });
      continue;
    }

    if (event.event_type === 'like_received') {
      const actorUserId = typeof event.metadata?.actor_user_id === 'string' ? event.metadata.actor_user_id : null;
      const actorName = typeof event.metadata?.actor_name === 'string' ? event.metadata.actor_name : 'Someone';
      const postId = typeof event.metadata?.post_id === 'string' ? event.metadata.post_id : null;
      const postSlug = typeof event.metadata?.post_slug === 'string' ? event.metadata.post_slug : null;

      notifications.push({
        id: event.id,
        title: actorName,
        description: 'liked your post',
        createdAt: event.created_at,
        productId: null,
        href: postSlug || postId ? `/community/thread/${postSlug || postId}` : '/notifications',
        kind: 'like',
        preview,
        actorUserId,
        actorAvatarUrl: actorUserId ? actorAvatarMap.get(actorUserId) ?? null : null,
      });
      continue;
    }

    if (event.event_type === 'message_received') {
      const actorUserId = typeof event.metadata?.actor_user_id === 'string' ? event.metadata.actor_user_id : null;
      const actorName = typeof event.metadata?.actor_name === 'string' ? event.metadata.actor_name : 'Someone';
      const conversationId = typeof event.metadata?.conversation_id === 'string' ? event.metadata.conversation_id : null;

      notifications.push({
        id: event.id,
        title: actorName,
        description: 'messaged you',
        createdAt: event.created_at,
        productId: null,
        href: conversationId ? `/inbox?conversation=${conversationId}` : '/inbox',
        preview: typeof event.metadata?.message_body === 'string' ? event.metadata.message_body.trim() || null : null,
        kind: 'message',
        actorUserId,
        actorAvatarUrl: actorUserId ? actorAvatarMap.get(actorUserId) ?? null : null,
      });
      continue;
    }

    if (event.event_type === 'mention_received') {
      const actorUserId = typeof event.metadata?.actor_user_id === 'string' ? event.metadata.actor_user_id : null;
      const actorName = typeof event.metadata?.actor_name === 'string' ? event.metadata.actor_name : 'Someone';
      const postId = typeof event.metadata?.post_id === 'string' ? event.metadata.post_id : null;
      const postSlug = typeof event.metadata?.post_slug === 'string' ? event.metadata.post_slug : null;
      const replyId = typeof event.metadata?.reply_id === 'string' ? event.metadata.reply_id : null;
      const threadIdentifier = postSlug || postId;

      notifications.push({
        id: event.id,
        title: actorName,
        description: 'mentioned you',
        createdAt: event.created_at,
        productId: null,
        href: threadIdentifier
          ? `/community/thread/${threadIdentifier}${replyId ? `/reply/${replyId}` : ''}`
          : '/notifications',
        kind: 'mention',
        preview,
        actorUserId,
        actorAvatarUrl: actorUserId ? actorAvatarMap.get(actorUserId) ?? null : null,
      });
      continue;
    }

    if (event.event_type === 'creator_access_granted') {
      notifications.push({
        id: event.id,
        title: 'You are now a Creator',
        description: 'Creator access is ready. Open Studio to add your first release.',
        createdAt: event.created_at,
        productId: null,
        href: '/studio',
        kind: 'system',
      });
      continue;
    }

    if (event.event_type === 'team_access_granted') {
      notifications.push({
        id: event.id,
        title: 'Team access is ready',
        description: 'Open the private Team workspace and current Handbook.',
        createdAt: event.created_at,
        productId: null,
        href: '/team',
        kind: 'system',
      });
    }
  }

  if (!sellerNotices.error) {
    const rows = sellerNotices.data as unknown as Array<{
      id: string; title: string; body: string; href: string; created_at: string;
    }>;
    rows.forEach(notice => notifications.push({
      id: notice.id,
      title: notice.title,
      description: notice.body,
      createdAt: notice.created_at,
      href: notice.href,
      kind: 'system',
    }));
  }

  return notifications.sort((left, right) => (
    new Date(right.createdAt ?? 0).getTime() - new Date(left.createdAt ?? 0).getTime()
  ));
}
