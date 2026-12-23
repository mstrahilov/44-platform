'use client';

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { useRouter } from 'next/navigation';
import { PageShell, HubHero, RouteLoading } from '@/components/Ui';
import { useAuth } from '@/lib/useAuth';
import { supabase } from '@/lib/supabase';
import { OptionPopover } from '@/components/OptionPopover';
import {
  ACHIEVEMENT_NOTIFICATIONS_UPDATED,
  loadAchievementNotifications,
  type AchievementNotification,
} from '@/lib/achievementNotifications';
import { notificationIsEnabled } from '@/lib/notificationPreferences';
import { shouldDismissNotificationSwipe } from '@/lib/notificationGestures';
import {
  loadNotificationReadState,
  NOTIFICATION_STATE_UPDATED,
  saveNotificationReadState,
} from '@/lib/notificationState';
import { OS44Button } from '@/components/OS44Button';
import { Ui44RowChevron } from '@/components/ui44/Rows';

type TabId = 'all' | 'likes' | 'replies' | 'mentions';

function hasInAppHistory() {
  if (window.history.length <= 1 || !document.referrer) return false;
  try { return new URL(document.referrer).origin === window.location.origin; }
  catch { return false; }
}

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'likes', label: 'Likes' },
  { id: 'replies', label: 'Replies' },
  { id: 'mentions', label: 'Mentions' },
];

export default function NotificationsPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [notifications, setNotifications] = useState<AchievementNotification[]>([]);
  const [activeTab, setActiveTab] = useState<TabId>('all');
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const [hiddenIds, setHiddenIds] = useState<Set<string>>(new Set());
  const [openRow, setOpenRow] = useState<string | null>(null);
  const [drag, setDrag] = useState<{ id: string; offset: number } | null>(null);
  const gesture = useRef<{ x: number; y: number; pointerId: number; rowId: string | null; width: number; horizontal: boolean } | null>(null);
  const suppressClick = useRef(false);
  const [dismissingId, setDismissingId] = useState<string | null>(null);
  const [readError, setReadError] = useState('');
  const [readErrorAction, setReadErrorAction] = useState<'load' | 'item' | 'all' | 'dismiss'>('load');
  const [failedReadId, setFailedReadId] = useState('');
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);

  useEffect(() => {
    let start: { x: number; y: number } | null = null;
    function touchStart(event: TouchEvent) {
      const touch = event.touches[0];
      const target = event.target;
      const onPage = target instanceof Element && Boolean(target.closest('.view-hub:has(.notifications-gesture-page), .os-topbar'));
      start = onPage && event.touches.length === 1 && touch.clientX <= 24
        ? { x: touch.clientX, y: touch.clientY } : null;
    }
    function touchMove(event: TouchEvent) {
      if (!start) return;
      const touch = event.touches[0];
      const dx = touch.clientX - start.x;
      const dy = touch.clientY - start.y;
      if (dx > 12 && dx > Math.abs(dy) * 1.5 && event.cancelable) event.preventDefault();
      else if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) start = null;
    }
    function touchEnd(event: TouchEvent) {
      if (start) {
        const touch = event.changedTouches[0];
        const dx = touch.clientX - start.x;
        if (dx > 70 && dx > Math.abs(touch.clientY - start.y) * 1.5) {
          if (hasInAppHistory()) router.back();
          else router.push('/you');
        }
      }
      start = null;
    }
    function touchCancel() { start = null; }
    document.addEventListener('touchstart', touchStart, { passive: true });
    document.addEventListener('touchmove', touchMove, { passive: false });
    document.addEventListener('touchend', touchEnd);
    document.addEventListener('touchcancel', touchCancel);
    return () => {
      document.removeEventListener('touchstart', touchStart);
      document.removeEventListener('touchmove', touchMove);
      document.removeEventListener('touchend', touchEnd);
      document.removeEventListener('touchcancel', touchCancel);
    };
  }, [router]);

  useEffect(() => {
    function onStateUpdated(event: Event) {
      const detail = (event as CustomEvent<{ hiddenIds: string[] }>).detail;
      if (detail?.hiddenIds) setHiddenIds(new Set(detail.hiddenIds));
    }
    window.addEventListener(NOTIFICATION_STATE_UPDATED, onStateUpdated);
    return () => window.removeEventListener(NOTIFICATION_STATE_UPDATED, onStateUpdated);
  }, []);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('44:notifications-filter-state', { detail: { active: activeTab !== 'all' } }));
    return () => {
      window.dispatchEvent(new CustomEvent('44:notifications-filter-state', { detail: { active: false } }));
    };
  }, [activeTab]);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, router, user]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!user) return;
      try {
        const [rows, readState] = await Promise.all([
          loadAchievementNotifications(user.id, 500, true),
          loadNotificationReadState(user.id),
        ]);
        if (!active) return;
        setNotifications(rows);
        setHiddenIds(readState.hiddenIds);
        setNewIds(new Set(rows.filter(item => item.kind !== 'achievement' && item.kind !== 'message' && notificationIsEnabled(item) && !readState.hiddenIds.has(item.id) && !readState.seenIds.has(item.id)).map(item => item.id)));
        setReadError('');
      } catch {
        if (!active) return;
        setReadError('Notifications or their read state could not be loaded. Try again.');
        setReadErrorAction('load');
      } finally {
        if (active) setLoadedUserId(user.id);
      }
    }
    void load();
    return () => { active = false; };
  }, [loadAttempt, user]);

  useEffect(() => {
    if (!user) return;
    const userId = user.id;

    async function refresh() {
      try {
        const [rows, readState] = await Promise.all([
          loadAchievementNotifications(userId, 500, true),
          loadNotificationReadState(userId),
        ]);
        setNotifications(rows);
        setHiddenIds(readState.hiddenIds);
        setNewIds(new Set(rows.filter(item => item.kind !== 'achievement' && item.kind !== 'message' && notificationIsEnabled(item) && !readState.hiddenIds.has(item.id) && !readState.seenIds.has(item.id)).map(item => item.id)));
        setReadError('');
      } catch {
        setReadError('Notifications or their read state could not be refreshed. Try again.');
        setReadErrorAction('load');
      }
    }

    function onAchievementUpdate() {
      refresh();
    }

    window.addEventListener(ACHIEVEMENT_NOTIFICATIONS_UPDATED, onAchievementUpdate);
    const channel = supabase
      .channel(`notification-page:${userId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'achievement_events', filter: `user_id=eq.${userId}`,
      }, onAchievementUpdate)
      .subscribe();
    return () => {
      window.removeEventListener(ACHIEVEMENT_NOTIFICATIONS_UPDATED, onAchievementUpdate);
      void supabase.removeChannel(channel);
    };
  }, [user]);

  const enabledNotifications = notifications.filter(item => !hiddenIds.has(item.id) && item.kind !== 'message' && item.kind !== 'achievement' && notificationIsEnabled(item));

  function startGesture(event: ReactPointerEvent<HTMLElement>) {
    suppressClick.current = false;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    const target = event.target as Element;
    if (target.closest('button, a')) return;
    gesture.current = {
      x: event.clientX, y: event.clientY, pointerId: event.pointerId,
      rowId: target.closest<HTMLElement>('[data-notification-id]')?.dataset.notificationId ?? null,
      width: target.closest('.notification-swipe-row')?.getBoundingClientRect().width ?? 0,
      horizontal: false,
    };
  }

  function moveGesture(event: ReactPointerEvent<HTMLElement>) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    if (!current.horizontal) {
      if (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      if (Math.abs(dx) < 12 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      current.horizontal = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    if (current.rowId && !(current.x <= 24 && dx > 0)) {
      setDrag({ id: current.rowId, offset: Math.max(-current.width, Math.min(0, (openRow === current.rowId ? -72 : 0) + dx)) });
    }
  }

  function endGesture(event: ReactPointerEvent<HTMLElement>, cancelled = false) {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    gesture.current = null;
    setDrag(null);
    if (cancelled || !current.horizontal) return;
    const dx = event.clientX - current.x;
    suppressClick.current = true;
    if (current.x <= 24 && dx > 0) {
      if (event.pointerType === 'mouse' && dx > 70) {
        if (hasInAppHistory()) router.back();
        else router.push('/you');
      }
      return;
    }
    if (current.rowId && shouldDismissNotificationSwipe(dx, current.width, openRow === current.rowId)) {
      setOpenRow(current.rowId);
      void dismissNotification(current.rowId);
    } else if (current.rowId && dx < -36) {
      setOpenRow(current.rowId);
    } else if (dx > 36 || (current.rowId && openRow !== current.rowId)) {
      setOpenRow(null);
    }
  }

  async function dismissNotification(id: string) {
    if (!user || dismissingId) return;
    setDismissingId(id);
    setReadError('');
    try {
      const current = await loadNotificationReadState(user.id);
      const next = new Set(current.hiddenIds);
      next.add(id);
      await saveNotificationReadState(user.id, { ...current, hiddenIds: next });
      setHiddenIds(next);
      setNewIds(ids => { const updated = new Set(ids); updated.delete(id); return updated; });
      setOpenRow(null);
    } catch {
      setReadError('Could not dismiss this notification. Please try again.');
      setFailedReadId(id);
      setReadErrorAction('dismiss');
    } finally {
      setDismissingId(null);
    }
  }

  if (loading || !user || loadedUserId !== user.id) {
    return <RouteLoading label="Loading Notifications" />;
  }

  const visibleNotifications = enabledNotifications.filter(item => {
    if (activeTab === 'all') return true;
    if (activeTab === 'replies') return item.kind === 'reply';
    if (activeTab === 'mentions') return item.kind === 'mention';
    if (activeTab === 'likes') return item.kind === 'like';
    return false;
  });
  async function markRead(id: string) {
    if (!user) return;
    setReadError('');
    setFailedReadId(id);
    try {
      const current = await loadNotificationReadState(user.id);
      const seenIds = new Set(current.seenIds);
      seenIds.add(id);
      await saveNotificationReadState(user.id, { ...current, seenIds });
      setNewIds(ids => { const next = new Set(ids); next.delete(id); return next; });
    } catch {
      setReadError('Could not save notification read state. Try again.');
      setReadErrorAction('item');
    }
  }

  async function markAllRead() {
    if (!user) return;
    setReadError('');
    try {
      const current = await loadNotificationReadState(user.id);
      const seenIds = new Set(current.seenIds);
      enabledNotifications.forEach(item => seenIds.add(item.id));
      await saveNotificationReadState(user.id, { ...current, seenIds });
      setNewIds(new Set());
    } catch {
      setReadError('Could not save notification read state. Try again.');
      setReadErrorAction('all');
    }
  }

  const emptyCopyByTab: Record<TabId, string> = {
    all: 'Likes, replies, mentions, and other account activity will appear here.',
    mentions: 'Posts and replies that mention you will appear here.',
    replies: 'Replies to your posts and comments will appear here.',
    likes: 'Likes on your posts will appear here.',
  };
  const notificationTools = (
    <div className="page-header-tools">
      {newIds.size > 0 && <OS44Button type="button" className="os-button os-button-secondary os-button-compact" onClick={() => { void markAllRead(); }}>Mark all read</OS44Button>}
      <OptionPopover
        label="Filter Notifications"
        value={activeTab}
        active={activeTab !== 'all'}
        options={[
          ...(newIds.size > 0 ? [{ value: '__mark-all-read', label: 'Mark all read' }] : []),
          ...TABS.map(tab => ({ value: tab.id, label: tab.label })),
        ]}
        onSelect={next => {
          if (next === '__mark-all-read') {
            void markAllRead();
            return;
          }
          setActiveTab(next as TabId);
        }}
      />
    </div>
  );

  function openNotification(item: AchievementNotification) {
    void markRead(item.id);
    if (item.href) router.push(item.href);
  }

  return (
    <PageShell>
      <main
        className="dashboard-page notifications-gesture-page"
        onPointerDown={startGesture}
        onPointerMove={moveGesture}
        onPointerUp={event => endGesture(event)}
        onPointerCancel={event => endGesture(event, true)}
        onClickCapture={event => {
          if (!suppressClick.current) return;
          suppressClick.current = false;
          event.preventDefault();
          event.stopPropagation();
        }}
      >
        <HubHero
          title="Notifications"
          actions={notificationTools}
          className="notifications-page-header"
        />
        <section className="dashboard-section">
          {readError && <p className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">{readError}{' '}<OS44Button type="button" className="os-button os-button-secondary os-button-compact" onClick={() => {
            if (readErrorAction === 'dismiss' && failedReadId) void dismissNotification(failedReadId);
            else if (readErrorAction === 'all') void markAllRead();
            else if (readErrorAction === 'item' && failedReadId) void markRead(failedReadId);
            else setLoadAttempt(value => value + 1);
          }}>Try again</OS44Button></p>}
          {visibleNotifications.length > 0 ? (
            <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
              {visibleNotifications.map(item => (
                <div
                  className="notification-swipe-row"
                  key={item.id}
                  data-dragging={drag?.id === item.id}
                  style={(() => {
                    const reveal = drag?.id === item.id ? -drag.offset : openRow === item.id ? 72 : 0;
                    return reveal > 0
                      ? { background: `linear-gradient(to left, #c93642 ${reveal}px, transparent ${reveal}px)` }
                      : undefined;
                  })()}
                >
                  <button
                    type="button"
                    className="notification-dismiss-button"
                    style={{ transform: `translateX(${Math.max(0, 72 + (drag?.id === item.id ? drag.offset : openRow === item.id ? -72 : 0))}px)` }}
                    aria-label={`Dismiss notification from ${item.title}`}
                    disabled={dismissingId === item.id}
                    onFocus={() => setOpenRow(item.id)}
                    onClick={() => { void dismissNotification(item.id); }}
                  >
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </button>
                <article
                  data-notification-id={item.id}
                  style={{ transform: `translateX(${drag?.id === item.id ? drag.offset : openRow === item.id ? -72 : 0}px)` }}
                  className={`dashboard-list-row notification-page-row ui44-list-row ui44-list-row-notification${item.href ? ' ui44-list-row-interactive' : ''}${newIds.has(item.id) ? ' notification-page-row-new' : ''}`}
                  role={item.href ? 'link' : undefined}
                  tabIndex={item.href ? 0 : undefined}
                  onClick={() => {
                    if (openRow === item.id) { setOpenRow(null); return; }
                    openNotification(item);
                  }}
                  onKeyDown={event => {
                    if (!item.href || (event.key !== 'Enter' && event.key !== ' ')) return;
                    event.preventDefault();
                    if (openRow === item.id) { setOpenRow(null); return; }
                    openNotification(item);
                  }}
                >
                  <NotificationArt item={item} />
                  <div className="dashboard-row-copy">
                    <div className="notification-page-title-line">
                      <div className="dashboard-row-title">
                        {item.kind === 'like' || item.kind === 'reply' || item.kind === 'mention'
                            ? `${item.title} ${item.description}`
                            : item.title}
                      </div>
                      {newIds.has(item.id) ? <span className="notification-page-new-dot" aria-label="New notification" /> : null}
                    </div>
                    {(item.preview || (item.kind === 'system' && item.description)) && (
                      <div className="dashboard-row-subtitle notification-page-preview">
                        {item.preview || item.description}
                      </div>
                    )}
                  </div>
                  {item.href ? <NotificationChevron /> : null}
                </article>
                </div>
              ))}
            </div>
          ) : readError && readErrorAction === 'load' ? null : (
            <div className="app-empty-text">{emptyCopyByTab[activeTab]}</div>
          )}
        </section>
      </main>
    </PageShell>
  );
}

function NotificationArt({ item }: { item: AchievementNotification }) {
  const image = item.actorAvatarUrl;
  const fallback = item.title.charAt(0).toUpperCase();

  return (
    <div className="notification-art notification-art-user ui44-identity-avatar ui44-identity-avatar-inline" aria-hidden="true">
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" />
      ) : (
        <span>{fallback}</span>
      )}
    </div>
  );
}

function NotificationChevron() {
  return (
    <Ui44RowChevron className="notification-page-chevron" />
  );
}
