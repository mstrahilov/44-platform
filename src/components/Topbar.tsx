'use client';

import Link from 'next/link';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/lib/useAuth';
import { supabase } from '@/lib/supabase';
import {
  ACHIEVEMENT_NOTIFICATIONS_UPDATED,
  loadAchievementNotifications,
  type AchievementNotification,
} from '@/lib/achievementNotifications';
import { notificationIsEnabled } from '@/lib/notificationPreferences';
import { usePathname, useRouter } from 'next/navigation';
import { useTopbar, type TopbarOverflowAction } from './TopbarContext';
import { useCart } from '@/lib/cart';
import { COMMERCE_PAUSED } from '@/lib/commerceAvailability';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import {
  loadNotificationReadState,
  NOTIFICATION_STATE_UPDATED,
  saveNotificationReadState,
} from '@/lib/notificationState';
import { getMobileTopbarState, getMobileTopbarTitle } from '@/lib/osApps';
import { MobileSearchOverlay } from '@/components/MobileSearchOverlay';
import { MobileToolbar } from '@/components/MobileToolbar';
import { ContextualPopover } from '@/components/ContextualPopover';
import { CalendarToolbarSymbol } from '@/components/CalendarToolbarSymbol';
import {
  deliverNewDesktopNotifications,
  primeDesktopNotificationRows,
} from '@/lib/deviceNotifications';

export type { TopbarTab } from './TopbarContext';

const IconBell = () => <span className="os-icon os-icon-notifications os-icon-sm" aria-hidden="true" />;
const IconToolbarSearch = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
    <circle cx="10.5" cy="10.5" r="7.5" />
    <path d="m16 16 5 5" />
  </svg>
);
const IconCart = () => (
  <svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M3 4h2.4l2.2 10.2a1.6 1.6 0 0 0 1.6 1.3h7.2a1.6 1.6 0 0 0 1.6-1.2L19.5 7H6.2" />
    <circle cx="9.2" cy="18.4" r="1.2" />
    <circle cx="16.8" cy="18.4" r="1.2" />
  </svg>
);

const IconPlus = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M12 5v14M5 12h14" />
  </svg>
);

const IconCompose = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 5H5.5A2.5 2.5 0 0 0 3 7.5v11A2.5 2.5 0 0 0 5.5 21h11a2.5 2.5 0 0 0 2.5-2.5V11" />
    <path d="m10 14 1-4 8.8-8.8a1.8 1.8 0 0 1 2.5 2.5L13.5 12.5 10 14Z" />
  </svg>
);

const IconNewPost = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M13 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7" />
    <path d="m11 13 1-.3L21.5 3.2a1.8 1.8 0 0 0-2.5-2.5L9.5 10.2 9 14l2-.7Z" />
  </svg>
);

const IconMore = ({ size = 19 }: { size?: number }) => (
  <svg className="toolbar-more-symbol" width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="19" cy="12" r="1.7" />
  </svg>
);

const IconSort = () => (
  <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M7 3v16m0 0-4-4m4 4 4-4M15 19V3m0 0 4 4m-4-4-4 4" />
  </svg>
);

const IconClose = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

const IconCheck = () => (
  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12.5l4.2 4.2L19 7" />
  </svg>
);

const CURRENT_PATH_KEY = '44-current-path';
const PREVIOUS_PATH_KEY = '44-previous-path';
const SCROLL_PREFIX = '44-scroll:';
type NotificationState = {
  userId: string;
  rows: AchievementNotification[];
};

function labelForPath(path: string | null | undefined) {
  if (!path) return null;
  if (path.startsWith('/library')) return 'Library';
  if (path.startsWith('/browse') || path.startsWith('/store') || path.startsWith('/product') || path.startsWith('/cart')) return 'Browse';
  if (path.startsWith('/community')) return 'Community';
  if (path.startsWith('/orders')) return 'Orders';
  if (path.startsWith('/studio') || path.startsWith('/dashboard')) return 'Studio';
  if (path.startsWith('/profile')) return 'Profile';
  if (path.startsWith('/music')) return 'Music';
  if (path.startsWith('/books')) return 'Books';
  if (path.startsWith('/sample-packs') || path.startsWith('/assets')) return 'Sample Packs';
  if (path.startsWith('/merch') || path.startsWith('/shop')) return 'Merch';
  if (path === '/') return 'Browse';
  return null;
}

export function Topbar() {
  const pathname = usePathname();
  const pageStartToolbar = Boolean(pathname && (
    /^\/profile\/(?!edit$)[^/]+$/.test(pathname)
    || /^\/store\/item\/[^/]+$/.test(pathname)
    || /^\/library\/(?:item|music)\/(?!saved-tracks$)[^/]+$/.test(pathname)
    || /^\/library\/playlists\/(?!new$)[^/]+$/.test(pathname)
  ));
  const router = useRouter();
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const { tabs, back, overflowActions, toolbarTitle, overlay: topbarOverlay, leadingAction: registeredLeadingAction, mobileTrailingAction: registeredMobileTrailingAction } = useTopbar();
  const [overflowOpen, setOverflowOpen] = useState(false);
  const { count: cartCount } = useCart();
  const [notificationState, setNotificationState] = useState<NotificationState | null>(null);
  const [notificationLoadError, setNotificationLoadError] = useState(false);
  const [notificationLoadAttempt, setNotificationLoadAttempt] = useState(0);
  const [seenIds, setSeenIds] = useState<Set<string>>(new Set());
  const [hiddenNotificationIds, setHiddenNotificationIds] = useState<Set<string>>(new Set());
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [libraryFilterActive, setLibraryFilterActive] = useState(false);
  const [communityFilterActive, setCommunityFilterActive] = useState(() => (
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('filter') === 'following'
  ));
  const [notificationFilterActive, setNotificationFilterActive] = useState(false);
  const [searchDraft, setSearchDraft] = useState('');
  const [previousPath, setPreviousPath] = useState<string | null>(null);
  // Keep the first render identical on the server and client. The URL query is
  // applied in the effect below once hydration has completed.
  const [searchKey, setSearchKey] = useState('');
  const notifWrapRef = useRef<HTMLDivElement | null>(null);
  const searchWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!pageStartToolbar) return;
    const toolbar = document.querySelector<HTMLElement>('.os-topbar');
    const scroller = document.querySelector<HTMLElement>('.app-main-content');
    if (!toolbar || !scroller) return;
    const update = () => toolbar.style.setProperty('--page-toolbar-scroll', `${Math.max(0, scroller.scrollTop)}px`);
    update();
    scroller.addEventListener('scroll', update, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', update);
      toolbar.style.removeProperty('--page-toolbar-scroll');
    };
  }, [pageStartToolbar, pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateSearchKey = () => setSearchKey(window.location.search.replace(/^\?/, ''));
    updateSearchKey();
    window.addEventListener('popstate', updateSearchKey);
    return () => window.removeEventListener('popstate', updateSearchKey);
  }, [pathname]);

  useEffect(() => {
    const toolbar = document.querySelector<HTMLElement>('.os-topbar');
    const isAmbientHub = pathname === '/' || pathname === '/community' || pathname === '/library' || pathname === '/search';
    if (!toolbar || !isAmbientHub) {
      toolbar?.classList.remove('os-topbar-scrolled');
      return;
    }

    const scrollers = [
      document.querySelector<HTMLElement>('.app-main'),
      document.querySelector<HTMLElement>('.app-main-content'),
    ].filter((element): element is HTMLElement => Boolean(element));
    const updateToolbarState = () => {
      const scrolled = scrollers.some(element => element.scrollTop > 2);
      toolbar.classList.toggle('os-topbar-scrolled', scrolled);
    };

    updateToolbarState();
    scrollers.forEach(element => element.addEventListener('scroll', updateToolbarState, { passive: true }));
    return () => {
      scrollers.forEach(element => element.removeEventListener('scroll', updateToolbarState));
      toolbar.classList.remove('os-topbar-scrolled');
    };
  }, [pathname]);

  useEffect(() => {
    function updateLibraryFilter(event: Event) {
      setLibraryFilterActive(Boolean((event as CustomEvent<{ active?: boolean }>).detail?.active));
    }
    window.addEventListener('44:library-filter-state', updateLibraryFilter);
    return () => window.removeEventListener('44:library-filter-state', updateLibraryFilter);
  }, []);

  useEffect(() => {
    function updateCommunityFilter(event: Event) {
      setCommunityFilterActive(Boolean((event as CustomEvent<{ active?: boolean }>).detail?.active));
    }
    window.addEventListener('44:community-filter-state', updateCommunityFilter);
    return () => window.removeEventListener('44:community-filter-state', updateCommunityFilter);
  }, []);

  useEffect(() => {
    function updateNotificationsFilter(event: Event) {
      setNotificationFilterActive(Boolean((event as CustomEvent<{ active?: boolean }>).detail?.active));
    }
    window.addEventListener('44:notifications-filter-state', updateNotificationsFilter);
    return () => window.removeEventListener('44:notifications-filter-state', updateNotificationsFilter);
  }, []);

  useEffect(() => {
    if (!userId) {
      Promise.resolve().then(() => {
        setSeenIds(new Set());
        setHiddenNotificationIds(new Set());
      });
      return;
    }
    let alive = true;
    const activeUserId = userId;

    async function refreshReadState() {
      try {
        const state = await loadNotificationReadState(activeUserId);
        if (!alive) return;
        setSeenIds(state.seenIds);
        setHiddenNotificationIds(state.hiddenIds);
      } catch {
        // Keep the current badge state visible; the Notifications page offers
        // an explicit error when the cross-device read state cannot load.
      }
    }

    void refreshReadState();
    window.addEventListener(NOTIFICATION_STATE_UPDATED, refreshReadState);
    return () => {
      alive = false;
      window.removeEventListener(NOTIFICATION_STATE_UPDATED, refreshReadState);
    };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    let alive = true;
    const activeUserId = userId;
    Promise.all([
      loadAchievementNotifications(activeUserId),
      loadAchievementNotifications(activeUserId, 24, true),
    ]).then(([deliveryRows, rows]) => {
      if (alive) {
        const visibleRows = rows.slice(0, 24);
        primeDesktopNotificationRows(activeUserId, deliveryRows);
        setNotificationState({ userId: activeUserId, rows: visibleRows });
        setNotificationLoadError(false);
      }
    }).catch(() => { if (alive) setNotificationLoadError(true); });
    return () => { alive = false; };
  }, [notificationLoadAttempt, userId]);

  useEffect(() => {
    if (!userId) return;
    const activeUserId = userId;

    async function refreshNotifications() {
      try {
        const [deliveryRows, rows] = await Promise.all([
          loadAchievementNotifications(activeUserId),
          loadAchievementNotifications(activeUserId, 24, true),
        ]);
        const visibleRows = rows.slice(0, 24);
        void deliverNewDesktopNotifications(activeUserId, deliveryRows);
        setNotificationState({ userId: activeUserId, rows: visibleRows });
        setNotificationLoadError(false);
      } catch {
        setNotificationLoadError(true);
      }
    }

    function onAchievementUpdate() {
      refreshNotifications();
    }

    window.addEventListener(ACHIEVEMENT_NOTIFICATIONS_UPDATED, onAchievementUpdate);
    const channel = supabase
      .channel(`topbar-notifications:${activeUserId}`)
      .on('postgres_changes', {
        event: 'INSERT', schema: 'public', table: 'achievement_events', filter: `user_id=eq.${activeUserId}`,
      }, onAchievementUpdate)
      .subscribe();
    return () => {
      window.removeEventListener(ACHIEVEMENT_NOTIFICATIONS_UPDATED, onAchievementUpdate);
      void supabase.removeChannel(channel);
    };
  }, [notificationLoadAttempt, userId]);

  useEffect(() => {
    Promise.resolve().then(() => {
      setNotifMenuOpen(false);
      setOverflowOpen(false);
      setSearchOpen(false);
      setMobileSearchOpen(false);
      if (pathname !== '/search') {
        setSearchDraft('');
        const mobileSearchInput = document.querySelector<HTMLInputElement>('.os-topbar-search-mobile-input');
        if (mobileSearchInput && mobileSearchInput === document.activeElement) mobileSearchInput.blur();
      }
    });
  }, [pathname]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pathWithQuery = searchKey ? `${pathname}?${searchKey}` : pathname;
    const current = window.sessionStorage.getItem(CURRENT_PATH_KEY);
    let nextPreviousPath: string | null;
    if (current && current !== pathWithQuery) {
      window.sessionStorage.setItem(PREVIOUS_PATH_KEY, current);
      nextPreviousPath = current;
    } else {
      nextPreviousPath = window.sessionStorage.getItem(PREVIOUS_PATH_KEY);
    }
    window.sessionStorage.setItem(CURRENT_PATH_KEY, pathWithQuery);
    const frame = window.requestAnimationFrame(() => setPreviousPath(nextPreviousPath));
    return () => window.cancelAnimationFrame(frame);
  }, [pathname, searchKey]);

  useEffect(() => {
    if (pathname !== '/search' && !pathname.startsWith('/library')) return;
    const query = pathname === '/search' || pathname === '/library/search' ? new URLSearchParams(searchKey).get('q') ?? '' : '';
    Promise.resolve().then(() => setSearchDraft(query));
  }, [pathname, searchKey]);

  useEffect(() => {
    if (pathname !== '/search' || typeof window === 'undefined') return;
    if (!window.matchMedia('(max-width: 768px)').matches) return;

    const query = searchDraft.trim();
    const currentQuery = new URLSearchParams(searchKey).get('q')?.trim() ?? '';
    if (query === currentQuery) return;

    const timer = window.setTimeout(() => {
      const nextSearchKey = query ? `q=${encodeURIComponent(query)}` : '';
      setSearchKey(nextSearchKey);
      router.replace(query ? `/search?${nextSearchKey}` : '/search', { scroll: false });
    }, 240);

    return () => window.clearTimeout(timer);
  }, [pathname, router, searchDraft, searchKey]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const pathWithQuery = searchKey ? `${pathname}?${searchKey}` : pathname;
    const storageKey = `${SCROLL_PREFIX}${pathWithQuery}`;
    const scrollerElement = document.querySelector<HTMLElement>('.app-main-content');
    if (!scrollerElement) return;
    const scroller: HTMLElement = scrollerElement;
    const isStudioEditorPath = /^\/studio\/(?:products|videos|assets|events)\//.test(pathname);
    const resetScrollPosition = isStudioEditorPath || pathname === '/search';

    // Studio editors should always open at their toolbar. Restoring a prior
    // list position here can drop creators into Achievements or another
    // lower section when they reopen an item.
    if (resetScrollPosition) window.sessionStorage.removeItem(storageKey);
    const saved = resetScrollPosition ? null : window.sessionStorage.getItem(storageKey);
    const target = saved === null ? 0 : Number(saved);
    let restoreFrame = 0;
    let saveFrame = 0;
    let restoring = Number.isFinite(target) && target > 0;
    const restoreDeadline = window.performance.now() + 3_000;

    // Store lists load asynchronously. Retry until their content is tall enough
    // to accept the saved offset, while yielding immediately if the user starts
    // interacting with the returned page.
    function restoreScroll() {
      if (!restoring) return;
      scroller.scrollTo({ top: target, left: 0, behavior: 'auto' });
      if (Math.abs(scroller.scrollTop - target) <= 1 || window.performance.now() >= restoreDeadline) {
        restoring = false;
        return;
      }
      restoreFrame = window.requestAnimationFrame(restoreScroll);
    }

    function cancelRestore() {
      restoring = false;
      window.cancelAnimationFrame(restoreFrame);
    }

    function persistScroll() {
      if (resetScrollPosition) return;
      window.sessionStorage.setItem(storageKey, String(scroller.scrollTop));
    }

    function schedulePersist() {
      if (restoring) return;
      window.cancelAnimationFrame(saveFrame);
      saveFrame = window.requestAnimationFrame(persistScroll);
    }

    // Capture the position before a link/button can start a route transition.
    // Next may reset the shared scroller before this effect's cleanup runs.
    function handleInteraction() {
      cancelRestore();
      persistScroll();
    }

    if (restoring) restoreFrame = window.requestAnimationFrame(restoreScroll);
    else scroller.scrollTo({ top: 0, left: 0, behavior: 'auto' });

    scroller.addEventListener('scroll', schedulePersist, { passive: true });
    scroller.addEventListener('pointerdown', handleInteraction, { passive: true });
    scroller.addEventListener('touchstart', handleInteraction, { passive: true });
    scroller.addEventListener('wheel', handleInteraction, { passive: true });
    window.addEventListener('keydown', handleInteraction);
    window.addEventListener('pagehide', persistScroll);
    return () => {
      cancelRestore();
      window.cancelAnimationFrame(saveFrame);
      scroller.removeEventListener('scroll', schedulePersist);
      scroller.removeEventListener('pointerdown', handleInteraction);
      scroller.removeEventListener('touchstart', handleInteraction);
      scroller.removeEventListener('wheel', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
      window.removeEventListener('pagehide', persistScroll);
    };
  }, [pathname, searchKey]);

  function openNotifMenu() {
    setNotifMenuOpen(value => !value);
  }

  useEffect(() => {
    if (!notifMenuOpen && !searchOpen) return;
    function onClick(e: MouseEvent) {
      if (notifMenuOpen && notifWrapRef.current && !notifWrapRef.current.contains(e.target as Node)) setNotifMenuOpen(false);
      if (searchOpen && searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) setSearchOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      const returnTarget = notifMenuOpen ? notifWrapRef.current : searchWrapRef.current;
      setNotifMenuOpen(false);
      setSearchOpen(false);
      window.requestAnimationFrame(() => returnTarget?.querySelector<HTMLElement>('button, a')?.focus());
    }
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [notifMenuOpen, searchOpen]);

  const notifications = notificationState && notificationState.userId === userId ? notificationState.rows : [];
  const visibleNotifications = notifications.filter(notification => (
    notificationIsEnabled(notification) &&
    !hiddenNotificationIds.has(notification.id)
  ));
  const unreadNotificationCount = visibleNotifications.filter(n => !seenIds.has(n.id)).length;
  const backLabel = labelForPath(previousPath?.split('?')[0]) ?? back?.label ?? 'Back';
  const mobileTopbarState = getMobileTopbarState(pathname);
  const isNewCommunityPost = pathname === '/community/new';
  const communityComposerParams = new URLSearchParams(searchKey);
  const isEditingCommunityPost = isNewCommunityPost && communityComposerParams.has('edit');
  const communityComposerReturn = communityComposerParams.get('returnTo');
  const communityComposerCancelHref = communityComposerReturn?.startsWith('/') && !communityComposerReturn.startsWith('//') ? communityComposerReturn : '/community';
  const isNewPlaylist = pathname === '/library/playlists/new';
  const isPlaylistTrackPicker = /^\/library\/playlists\/[^/]+\/add$/.test(pathname);
  const isPlaylistPickerRoute = pathname === '/library/add-to-playlist';
  const isSavedTracksPage = pathname === '/library/music/saved-tracks';
  const isPlaylistDetailPage = /^\/library\/playlists\/[^/]+$/.test(pathname) && !isNewPlaylist;
  const playlistTrackPickerHref = back?.href ?? '/library';
  const mobileTopbarTitle = isPlaylistDetailPage || isSavedTracksPage || pathname === '/radio' ? '' : toolbarTitle ?? (isNewCommunityPost ? (isEditingCommunityPost ? 'Edit Post' : 'New Post') : isNewPlaylist ? 'New Playlist' : isPlaylistTrackPicker ? 'Add Track' : getMobileTopbarTitle(pathname));
  const isCommunityRoot = pathname === '/community';
  const isCommunitySurface = pathname === '/community' || (pathname.startsWith('/community/') && pathname !== '/community/new' && !pathname.startsWith('/community/thread/'));
  const isAccountRoot = pathname === '/you';
  const isSignupRoute = pathname === '/signup';
  const isLoginRoute = pathname === '/login';
  const isAuthRoute = isSignupRoute || isLoginRoute;
  const isNotificationsPage = pathname === '/notifications';
  const isInboxRoot = pathname === '/inbox';
  const isStudioRoot = pathname === '/studio';
  const isProfilePage = /^\/profile\/[^/]+$/.test(pathname);
  const isRadioRoot = pathname === '/radio';
  const isLibraryRoot = pathname === '/library' || (pathname.startsWith('/library/') && !pathname.startsWith('/library/item/') && !pathname.startsWith('/library/playlists/') && !pathname.startsWith('/library/music/') && pathname !== '/library/search' && pathname !== '/library/add-to-playlist');
  const isDiscoverSurface = pathname === '/' || pathname === '/videos' || (pathname.startsWith('/store') && !pathname.startsWith('/store/item/'));
  const isDetailRoute = mobileTopbarState.mode === 'back' || Boolean(back);
  const hasSectionTabs = Boolean(tabs?.some(tab => tab.variant === 'section'));
  const activeDiscoverTab = tabs?.find(tab => tab.variant === 'section' && tab.active);
  const discoverTabFromURL = new URLSearchParams(searchKey).get('tab');
  const showHomeCalendarAction = pathname === '/' && (
    activeDiscoverTab?.id === 'all'
      || (!activeDiscoverTab && (!discoverTabFromURL || discoverTabFromURL === 'all'))
  );

  const mobileBackAction = isDetailRoute ? (
    <button
      type="button"
      className="ui44-symbol-button ui44-symbol-button-back os-topbar-back"
      aria-label={backLabel}
      title={backLabel}
      onClick={() => {
        if (back?.alwaysNavigate) {
          router.push(back.href);
          return;
        }
        if (typeof window !== 'undefined' && window.history.length > 1) {
          router.back();
          return;
        }
        router.push(back?.href ?? (mobileTopbarState.mode === 'back' ? mobileTopbarState.fallbackHref : '/'));
      }}
    >
      <svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13 5l-6 6 6 6" />
      </svg>
    </button>
  ) : null;

  function hideNotification(id: string) {
    const next = new Set(hiddenNotificationIds);
    next.add(id);
    setHiddenNotificationIds(next);
    if (userId) void saveNotificationReadState(userId, { seenIds, hiddenIds: next }).catch(() => {});
  }

  function clearNotifications() {
    const next = new Set(hiddenNotificationIds);
    visibleNotifications.forEach(notification => next.add(notification.id));
    setHiddenNotificationIds(next);
    if (userId) void saveNotificationReadState(userId, { seenIds, hiddenIds: next }).catch(() => {});
  }

  function markNotificationRead(id: string) {
    const wasSeen = seenIds.has(id);
    const next = new Set(seenIds);
    next.add(id);
    setSeenIds(next);
    if (userId) void saveNotificationReadState(userId, { seenIds: next, hiddenIds: hiddenNotificationIds }).catch(() => {
      if (wasSeen) return;
      setSeenIds(current => { const reverted = new Set(current); reverted.delete(id); return reverted; });
    });
  }

  function markAllNotificationsRead() {
    const next = new Set(seenIds);
    visibleNotifications.forEach(notification => next.add(notification.id));
    setSeenIds(next);
    if (userId) void saveNotificationReadState(userId, { seenIds: next, hiddenIds: hiddenNotificationIds }).catch(() => {
      setSeenIds(seenIds);
    });
  }

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = searchDraft.trim();
    setSearchKey(query ? `q=${encodeURIComponent(query)}` : '');
    const librarySearch = pathname.startsWith('/library');
    router.push(query ? `${librarySearch ? '/library/search' : '/search'}?q=${encodeURIComponent(query)}` : librarySearch ? '/library/search' : '/search');
  }

  const closeMobileSearch = useCallback(() => {
    setMobileSearchOpen(false);
  }, []);

  const openMobileSearch = useCallback(() => {
    setMobileSearchOpen(true);
    setNotifMenuOpen(false);
  }, []);

  const submitMobileSearch = useCallback((value: string, href?: string) => {
    const query = value.trim();
    setMobileSearchOpen(false);
    const librarySearch = pathname.startsWith('/library');
    if (href && !librarySearch) {
      router.push(href);
      return;
    }
    setSearchKey(query ? `q=${encodeURIComponent(query)}` : '');
    router.push(query ? `${librarySearch ? '/library/search' : '/search'}?q=${encodeURIComponent(query)}` : librarySearch ? '/library/search' : '/search');
  }, [pathname, router]);

  const mobileSearchAction = isLibraryRoot ? (
    <button type="button" className="ui44-symbol-button ui44-symbol-button-search os-topbar-icon-button" aria-label="Search Library" aria-expanded={mobileSearchOpen} onClick={openMobileSearch}>
      <IconToolbarSearch />
    </button>
  ) : isDiscoverSurface ? (
    <button
      type="button"
      className="ui44-symbol-button ui44-symbol-button-search os-topbar-icon-button"
      aria-label="Search"
      aria-expanded={mobileSearchOpen}
      onClick={openMobileSearch}
    >
      <IconToolbarSearch />
    </button>
  ) : null;

  const mobileLeadingAction = registeredLeadingAction ?? (isPlaylistPickerRoute ? (
    <button type="button" className="ui44-symbol-button" aria-label="Close playlist picker" title="Close" onClick={() => router.replace(back?.href ?? '/library')}>
      <IconClose />
    </button>
  ) : isNewCommunityPost ? (
    <button type="button" className="ui44-symbol-button" aria-label={isEditingCommunityPost ? 'Cancel edit post' : 'Cancel new post'} title="Cancel" onClick={() => router.push(communityComposerCancelHref)}>
      <IconClose />
    </button>
  ) : isNewPlaylist ? (
    <button type="button" className="ui44-symbol-button" aria-label="Cancel new playlist" title="Cancel" onClick={() => router.push('/library/playlists')}>
      <IconClose />
    </button>
  ) : isPlaylistTrackPicker ? (
    <button type="button" className="ui44-symbol-button" aria-label="Close Add Track" title="Close" onClick={() => router.push(playlistTrackPickerHref)}>
      <IconClose />
    </button>
  ) : !isAuthRoute && isDetailRoute ? mobileBackAction : isCommunitySurface ? (
    <Link href="/community/new" className="ui44-symbol-button" aria-label="New Post" title="New Post">
      <IconNewPost />
    </Link>
  ) : isAccountRoot ? (
    <Link href="/notifications" className="ui44-symbol-button" aria-label={unreadNotificationCount > 0 ? `Notifications, ${unreadNotificationCount} unread` : 'Notifications'} title="Notifications">
      <span className="os-topbar-icon-wrapper">
        <IconBell />
        {unreadNotificationCount > 0 && <span className="os-topbar-notification-dot" aria-hidden="true" />}
      </span>
    </Link>
  ) : isRadioRoot ? null : isLibraryRoot ? (
    <button type="button" className="ui44-symbol-button" aria-label="Search Library" title="Search Library" onClick={openMobileSearch}>
      <IconToolbarSearch />
    </button>
  ) : mobileSearchAction);

  const mobileTrailingAction = registeredMobileTrailingAction ?? (isSignupRoute ? null : isPlaylistPickerRoute ? (
    <button type="button" className="ui44-symbol-button" aria-label={toolbarTitle === 'New Playlist' ? 'Create playlist' : 'Create new playlist'} title="Create playlist" onClick={() => window.dispatchEvent(new CustomEvent('playlist-picker:primary-action'))}>
      {toolbarTitle === 'New Playlist' ? <IconCheck /> : <IconPlus />}
    </button>
  ) : isRadioRoot && overflowActions?.length ? (
    <button type="button" className="ui44-symbol-button" aria-label="Radio options" title="Radio options" aria-haspopup="menu" aria-expanded={overflowOpen} onClick={() => setOverflowOpen(open => !open)}>
      <IconMore size={24} />
    </button>
  ) : isProfilePage && overflowActions?.length ? (
    <button type="button" className="ui44-symbol-button" aria-label="Profile options" title="Profile options" aria-haspopup="menu" aria-expanded={overflowOpen} onClick={() => setOverflowOpen(open => !open)}>
      <IconMore />
    </button>
  ) : isNewCommunityPost ? (
    <button type="button" className="ui44-symbol-button" aria-label={isEditingCommunityPost ? 'Save post' : 'Post'} title={isEditingCommunityPost ? 'Save' : 'Post'} onClick={() => window.dispatchEvent(new CustomEvent('community:new-post-submit'))}>
      <IconCheck />
    </button>
  ) : isNewPlaylist ? (
    <button type="button" className="ui44-symbol-button" aria-label="Save playlist" title="Save playlist" onClick={() => window.dispatchEvent(new CustomEvent('playlist:create-submit'))}>
      <IconCheck />
    </button>
  ) : isPlaylistTrackPicker ? (
    <button type="button" className="ui44-symbol-button" aria-label="Done adding tracks" title="Done" onClick={() => router.push(playlistTrackPickerHref)}>
      <IconCheck />
    </button>
  ) : isSavedTracksPage ? (
    <button type="button" data-filter-popover-trigger="true" aria-pressed={false} className="ui44-symbol-button" aria-label="Sort Saved Tracks" title="Sort Saved Tracks" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Sort Saved Tracks' } }))}><IconSort /></button>
  ) : isNotificationsPage ? (
    <button type="button" data-filter-popover-trigger="true" aria-pressed={notificationFilterActive} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${notificationFilterActive ? ' page-filter-button-has-selection' : ''}`} aria-label="Filter Notifications" title="Filter Notifications" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Notifications' } }))}>
      <span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span>
    </button>
  ) : isCommunitySurface ? (
    <button type="button" data-filter-popover-trigger="true" aria-pressed={communityFilterActive} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${communityFilterActive ? ' page-filter-button-has-selection' : ''}`} aria-label="Filter Community" title="Filter Community" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Community' } }))}>
      <span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span>
    </button>
  ) : showHomeCalendarAction ? (
    <Link href="/calendar" className="ui44-symbol-button" aria-label="Calendar" title="Calendar">
      <CalendarToolbarSymbol />
    </Link>
  ) : isCommunityRoot ? (
    <Link href="/community/new" className="ui44-symbol-button" aria-label="New Post" title="New Post">
      <IconPlus />
    </Link>
  ) : isInboxRoot ? (
    <button type="button" className="ui44-symbol-button" aria-label="New Message" title="New Message" onClick={() => router.push('/conversation/new')}>
      <IconCompose />
    </button>
  ) : isStudioRoot ? (
    <button type="button" className="ui44-symbol-button" aria-label="Add Studio content" title="Add Studio content" aria-haspopup="menu" aria-expanded={overflowOpen} disabled={!overflowActions?.length} onClick={() => setOverflowOpen(open => !open)}>
      <IconPlus />
    </button>
  ) : isAccountRoot ? (
    <Link href="/settings" className="ui44-symbol-button" aria-label="Settings" title="Settings">
      <span className="os-icon os-icon-settings os-icon-sm" aria-hidden="true" />
    </Link>
  ) : isLibraryRoot ? (
    <button type="button" data-filter-popover-trigger="true" aria-pressed={libraryFilterActive} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${libraryFilterActive ? ' page-filter-button-has-selection' : ''}`} aria-label="Filter Library" title="Filter Library" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Library' } }))}><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>
  ) : isDetailRoute && overflowActions?.length ? (
    <button type="button" className="ui44-symbol-button" aria-label="More actions" title="More actions" aria-expanded={overflowOpen} onClick={() => setOverflowOpen(open => !open)}>
      <IconMore />
    </button>
  ) : null);

  return (
    <>
      <div className={`os-topbar os-topbar-mode-${mobileTopbarState.mode}${pageStartToolbar ? ' os-topbar-page-start' : ''}${hasSectionTabs ? ' os-topbar-has-section-tabs' : ''}${topbarOverlay ? ' os-topbar-overlay' : ''}`}>
        <div className="os-topbar-left">
          <Link href="/" className="os-mobile-logo os-mobile-brand-logo" aria-label="44OS Home">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/brand/44-topbar-logo.png" alt="" />
          </Link>
          {registeredLeadingAction ? <div className="os-topbar-desktop-leading">{registeredLeadingAction}</div> : null}
        {!registeredLeadingAction && back && (
          <button
            type="button"
            className="ui44-symbol-button ui44-symbol-button-back os-topbar-back"
            aria-label={isPlaylistPickerRoute ? 'Close playlist picker' : isPlaylistTrackPicker ? 'Close Add Track' : backLabel}
            title={isPlaylistPickerRoute || isPlaylistTrackPicker ? 'Close' : backLabel}
            onClick={() => {
              if (isPlaylistPickerRoute) {
                router.replace(back?.href ?? '/library');
                return;
              }
              if (isPlaylistTrackPicker) {
                router.push(playlistTrackPickerHref);
                return;
              }
              if (back.alwaysNavigate) {
                router.push(back.href);
                return;
              }
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
                return;
              }
              router.push(back.href);
            }}
          >
            {isPlaylistPickerRoute || isPlaylistTrackPicker ? <IconClose /> : <svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 5l-6 6 6 6"/>
            </svg>}
          </button>
        )}
        {!registeredLeadingAction && !back && !isAuthRoute && (mobileTopbarState.mode === 'back' || mobileTopbarState.mode === 'search-back') && (
          <button
            type="button"
            className="ui44-symbol-button ui44-symbol-button-back os-topbar-back os-topbar-back-mobile-only"
            aria-label={backLabel}
            title={backLabel}
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
                return;
              }
              router.push(mobileTopbarState.fallbackHref);
            }}
          >
            <svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 5l-6 6 6 6"/>
            </svg>
          </button>
        )}
        {tabs?.map((tab, index) => {
          const className = [
            'os-topbar-tab',
            tab.variant === 'section' ? 'os-topbar-tab-section' : '',
            tab.variant === 'section' && index === 0 ? 'os-topbar-tab-section-first' : '',
            tab.active ? 'os-topbar-tab-active' : '',
          ].filter(Boolean).join(' ');
          return tab.href ? (
            <Link key={tab.id} href={tab.href} className={className} scroll={false}>{tab.label}</Link>
          ) : (
            <button key={tab.id} type="button" className={className} onClick={tab.onClick}>{tab.label}</button>
          );
        })}
        </div>

        <MobileToolbar
          title={mobileTopbarTitle}
          hideTitle={isAccountRoot || isAuthRoute || topbarOverlay || mobileTopbarState.mode === 'search-back'}
          leading={mobileLeadingAction}
          trailing={<div className="os-mobile-toolbar-overflow">
            {mobileTrailingAction}
            {overflowOpen && overflowActions?.length ? <ContextualPopover
              label="More actions"
              className={`os-mobile-toolbar-menu${isRadioRoot ? ' os-radio-options-popover' : ''}`}
              actions={[...overflowActions].sort((a, b) => Number(Boolean(b.mobileFirst)) - Number(Boolean(a.mobileFirst)))}
              onClose={() => setOverflowOpen(false)}
            /> : null}
          </div>}
        />

        <div className="os-topbar-right">
        {isRadioRoot && overflowActions?.length ? <div className="os-topbar-profile-menu os-topbar-radio-menu">
          <button type="button" className="ui44-symbol-button os-topbar-icon-button" aria-label="Radio options" title="Radio options" aria-haspopup="menu" aria-expanded={overflowOpen} onClick={() => setOverflowOpen(open => !open)}><IconMore size={24} /></button>
          {overflowOpen ? <div className="ui44-paper-menu os-topbar-profile-menu-popover" role="menu">{overflowActions.filter(action => !action.mobileOnly).map((action: TopbarOverflowAction) => <button key={action.id} className={`ui44-paper-menu-item${action.danger ? ' os-topbar-overflow-danger' : ''}`} type="button" role="menuitem" disabled={action.disabled} onClick={() => { setOverflowOpen(false); action.onSelect?.(); }}>{action.label}</button>)}</div> : null}
        </div> : null}
        {isPlaylistPickerRoute ? <button type="button" className="ui44-symbol-button os-topbar-icon-button" aria-label={toolbarTitle === 'New Playlist' ? 'Create playlist' : 'Create new playlist'} title={toolbarTitle === 'New Playlist' ? 'Create playlist' : 'Create playlist'} onClick={() => window.dispatchEvent(new CustomEvent('playlist-picker:primary-action'))}>{toolbarTitle === 'New Playlist' ? <IconCheck /> : <IconPlus />}</button> : null}
        {isPlaylistTrackPicker && (
          <button type="button" className="ui44-symbol-button os-topbar-icon-button" aria-label="Done adding tracks" title="Done" onClick={() => router.push(playlistTrackPickerHref)}>
            <IconCheck />
          </button>
        )}
        <div className="os-topbar-search os-topbar-search-desktop" ref={searchWrapRef}>
          {searchOpen ? (
            <form className="os-topbar-search-form ui44-composed-field ui44-composed-field-search" role="search" onSubmit={submitSearch}>
              <span className="os-topbar-search-icon os-icon os-icon-search os-icon-sm" aria-hidden="true" />
              <Ui44TextInput
                surface="bare"
                autoFocus
                className="os-topbar-search-input"
                value={searchDraft}
                onChange={event => setSearchDraft(event.target.value)}
                placeholder={pathname.startsWith('/library') ? 'Search Library' : 'Search'}
                aria-label={pathname.startsWith('/library') ? 'Search Library' : 'Search'}
              />
              {searchDraft && <button type="button" className="os-topbar-search-clear" aria-label="Clear search" onClick={() => setSearchDraft('')}>×</button>}
            </form>
          ) : (
            <button type="button" className="ui44-symbol-button ui44-symbol-button-search os-topbar-icon-button" aria-label={pathname.startsWith('/library') ? 'Search Library' : 'Search'} onClick={() => {
              setSearchOpen(true);
              setNotifMenuOpen(false);
            }}>
              <IconToolbarSearch />
            </button>
          )}
        </div>
        {isSavedTracksPage ? <button type="button" data-filter-popover-trigger="true" aria-pressed={false} className="ui44-symbol-button os-topbar-icon-button" aria-label="Sort Saved Tracks" title="Sort Saved Tracks" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Sort Saved Tracks' } }))}><IconSort /></button> : null}
        {isLibraryRoot ? <button type="button" data-filter-popover-trigger="true" aria-pressed={libraryFilterActive} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button os-topbar-icon-button library-filter-desktop-trigger${libraryFilterActive ? ' page-filter-button-has-selection' : ''}`} aria-label="Filter Library" title="Filter Library" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Library' } }))}><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>
          : null}
        {isNotificationsPage ? <button type="button" data-filter-popover-trigger="true" aria-pressed={notificationFilterActive} className={`ui44-symbol-button os-topbar-icon-button ui44-symbol-button-filter${notificationFilterActive ? ' ui44-symbol-button-active' : ''}`} aria-label="Filter Notifications" title="Filter Notifications" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Notifications' } }))}><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button> : null}
        {isProfilePage && overflowActions?.length ? <div className="os-topbar-profile-menu">
          <button type="button" className="ui44-symbol-button os-topbar-icon-button" aria-label="Profile options" title="Profile options" aria-haspopup="menu" aria-expanded={overflowOpen} onClick={() => setOverflowOpen(open => !open)}><IconMore /></button>
          {overflowOpen ? <div className="ui44-paper-menu os-topbar-profile-menu-popover" role="menu">{overflowActions.map((action: TopbarOverflowAction) => <button key={action.id} className={`ui44-paper-menu-item${action.danger ? ' os-topbar-overflow-danger' : ''}`} type="button" role="menuitem" disabled={action.disabled} onClick={() => { setOverflowOpen(false); action.onSelect?.(); }}>{action.label}</button>)}</div> : null}
        </div> : null}
        {mobileTopbarState.mode === 'search-back' && <form
          className="os-topbar-search-mobile"
          role="search"
          onSubmit={submitSearch}
        >
          <span className="os-icon os-icon-search os-icon-sm" aria-hidden="true" />
          <Ui44TextInput
            surface="bare"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            className="os-topbar-search-mobile-input"
            value={searchDraft}
            onFocus={() => {
              if (pathname !== '/search') router.push('/search');
            }}
            onChange={event => {
              const value = event.target.value;
              const query = value.trim();
              setSearchDraft(value);
              if (pathname !== '/search' && query) {
                const nextSearchKey = `q=${encodeURIComponent(query)}`;
                setSearchKey(nextSearchKey);
                router.push(`/search?${nextSearchKey}`);
              }
            }}
            placeholder="Search"
            aria-label="Search 44OS"
          />
        </form>}
        {mobileTopbarState.mode === 'search-back' && <button
          type="button"
          className="ui44-symbol-button os-topbar-search-close-mobile"
          aria-label="Close search"
          onClick={() => router.push('/')}
        ><IconClose /></button>}

        {user && (
          <div ref={notifWrapRef} className="os-topbar-notification-menu">
            <button
              type="button"
              className={notifMenuOpen ? 'ui44-symbol-button ui44-symbol-button-notifications os-topbar-icon-button os-topbar-icon-button-active' : 'ui44-symbol-button ui44-symbol-button-notifications os-topbar-icon-button'}
              aria-label={unreadNotificationCount > 0 ? `Notifications, ${unreadNotificationCount} unread` : 'Notifications'}
              aria-expanded={notifMenuOpen}
              onClick={openNotifMenu}
            >
              <span className="os-topbar-icon-wrapper">
                <IconBell />
                {unreadNotificationCount > 0 && (
                  <span className="os-topbar-notification-count" aria-hidden="true">
                    {unreadNotificationCount > 99 ? '99+' : unreadNotificationCount}
                  </span>
                )}
              </span>
            </button>
            {notifMenuOpen && (
              <div className="ui44-paper-menu os-popover os-popover-wide" role="dialog" aria-label="Notifications">
                <div className="os-popover-header">
                  <span className="os-popover-heading">Notifications</span>
                  {visibleNotifications.some(item => !seenIds.has(item.id)) && (
                    <button type="button" className="os-popover-text-button" onClick={markAllNotificationsRead}>
                      Mark shown read
                    </button>
                  )}
                  {visibleNotifications.length > 0 && (
                    <button type="button" className="os-popover-text-button" onClick={clearNotifications}>
                      Clear All
                    </button>
                  )}
                </div>
                {notificationLoadError ? (
                  <div className="os-notification-empty" role="alert">Notifications could not be loaded. <button type="button" className="os-popover-text-button" onClick={() => setNotificationLoadAttempt(value => value + 1)}>Try again</button></div>
                ) : visibleNotifications.length === 0 ? (
                  <div className="os-notification-empty">You&rsquo;re all caught up.</div>
                ) : (
                  <div className="os-notification-list">
                    {visibleNotifications.map(item => (
                      <div key={item.id} className="os-notification-row">
                        <Link href={item.href || '/notifications'} className="os-notification-item" onClick={() => markNotificationRead(item.id)}>
                          <div className="os-notification-title">{item.title}</div>
                          {item.description && <div className="os-notification-body">{item.description}</div>}
                        </Link>
                        <button
                          type="button"
                          className="os-notification-remove"
                          aria-label={`Remove ${item.title}`}
                          onClick={() => hideNotification(item.id)}
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                <Link href="/notifications" className="ui44-paper-menu-item os-popover-footer-link">
                  View all notifications
                </Link>
              </div>
            )}
          </div>
        )}

        {!COMMERCE_PAUSED && cartCount > 0 && (
          <Link href="/cart" className="ui44-symbol-button ui44-symbol-button-cart os-topbar-icon-button os-topbar-cart-button" aria-label={`Cart · ${cartCount} item${cartCount === 1 ? '' : 's'}`}>
            <IconCart />
            <span className="os-topbar-cart-count">{cartCount}</span>
          </Link>
        )}

        </div>
      </div>
      <MobileSearchOverlay
        key={userId ?? 'guest'}
        viewerId={userId}
        open={mobileSearchOpen}
        value={searchDraft}
        onValueChange={setSearchDraft}
        onClose={closeMobileSearch}
        onSubmit={submitMobileSearch}
        libraryScope={pathname.startsWith('/library')}
      />
    </>
  );
}
