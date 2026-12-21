'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { HubHero, PageShell, EmptyMessage } from '@/components/Ui';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import { Ui44RowChevron, Ui44RowCopy } from '@/components/ui44/Rows';
import { AdminAccessBoundary } from '@/components/admin/AdminPrimitives';
import { listAdminContent, type AdminContentRow } from '@/lib/domain/adminOperations';
import { listAdminPeople, type AdminPersonRow } from '@/lib/domain/adminOperations';
import { PublicArtwork } from '@/components/PublicArtwork';
import { useRouter, useSearchParams } from 'next/navigation';
import { FilterPopover } from '@/components/FilterPopover';
import { useTopbarBack, useTopbarMobileTrailingAction } from '@/components/TopbarContext';

export default function AdminSocialMediaApp() {
  return <AdminAccessBoundary><SocialMediaDirectory /></AdminAccessBoundary>;
}

function SocialMediaDirectory() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
  const creatorId = searchParams.get('creator') || '';
  const [search, setSearch] = useState(query);
  const [rows, setRows] = useState<AdminContentRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const moreRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);
  const generationRef = useRef(0);
  const [creators, setCreators] = useState<AdminPersonRow[]>([]);
  const [creatorsLoading, setCreatorsLoading] = useState(true);
  const activeCreator = creators.find(person => person.profile_id === creatorId) ?? null;
  const creatorReady = !creatorId || Boolean(activeCreator);
  const creatorQuery = activeCreator?.username || activeCreator?.display_name || '';

  useTopbarBack({ href: '/admin', label: 'Admin', alwaysNavigate: true });
  const mobileFilterAction = useMemo(() => <button
    type="button"
    data-filter-popover-trigger="true"
    aria-pressed={Boolean(creatorId)}
    className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${creatorId ? ' ui44-symbol-button-active page-filter-button-active' : ''}`}
    aria-label="Filter by artist"
    title="Filter by artist"
    onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter by artist' } }))}
  ><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>, [creatorId]);
  useTopbarMobileTrailingAction(mobileFilterAction);

  useEffect(() => { setSearch(query); }, [query]);

  useEffect(() => {
    let alive = true;
    setCreatorsLoading(true);
    void listAdminPeople({ role: 'creator' }).then(result => {
      if (!alive) return;
      setCreators(result.filter(person => person.item_count > 0));
      setCreatorsLoading(false);
    }).catch(() => {
      if (alive) setCreatorsLoading(false);
    });
    return () => { alive = false; };
  }, []);

  useEffect(() => {
    if (!creatorReady) return;
    let alive = true;
    generationRef.current += 1;
    loadingMoreRef.current = false;
    setLoading(true);
    setLoadingMore(false);
    setRows([]);
    setTotal(0);
    setPage(1);
    setError('');
    void listAdminContent({ query: creatorQuery || query, page: 1 }).then(result => {
      if (!alive) return;
      const visible = creatorId ? result.rows.filter(item => item.creator_id === creatorId) : result.rows;
      setRows(visible);
      setTotal(creatorId ? visible.length : result.total);
      setLoading(false);
    }).catch(loadError => {
      if (!alive) return;
      setError(loadError instanceof Error ? loadError.message : 'Could not load releases.');
      setLoading(false);
    });
    return () => { alive = false; };
  }, [creatorId, creatorQuery, creatorReady, query]);

  async function loadMore() {
    if (loading || loadingMoreRef.current || rows.length >= total) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    const generation = generationRef.current;
    const nextPage = page + 1;
    try {
      const result = await listAdminContent({ query: creatorQuery || query, page: nextPage });
      if (generation !== generationRef.current) return;
      const visible = creatorId ? result.rows.filter(item => item.creator_id === creatorId) : result.rows;
      setRows(current => [...current, ...visible]);
      setTotal(current => creatorId ? current + visible.length : result.total);
      setPage(nextPage);
    } catch (loadError) {
      if (generation === generationRef.current) setError(loadError instanceof Error ? loadError.message : 'Could not load more releases.');
    } finally {
      loadingMoreRef.current = false;
      if (generation === generationRef.current) setLoadingMore(false);
    }
  }

  useEffect(() => {
    if (loading || loadingMore || rows.length >= total || !moreRef.current) return;
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) void loadMore();
    }, { rootMargin: '400px 0px' });
    observer.observe(moreRef.current);
    return () => observer.disconnect();
  }, [creatorId, creatorQuery, loading, loadingMore, page, query, rows.length, total]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const next = search.trim();
      const params = new URLSearchParams();
      if (next) params.set('q', next);
      if (creatorId) params.set('creator', creatorId);
      const nextSearch = params.toString();
      const href = `/admin/social-media${nextSearch ? `?${nextSearch}` : ''}`;
      if (window.location.pathname === '/admin/social-media' && window.location.search !== (nextSearch ? `?${nextSearch}` : '')) {
        router.replace(href, { scroll: false });
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [creatorId, router, search]);

  function buildHref(nextCreatorId: string) {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (nextCreatorId) params.set('creator', nextCreatorId);
    const nextSearch = params.toString();
    return `/admin/social-media${nextSearch ? `?${nextSearch}` : ''}`;
  }

  return <PageShell><main className="dashboard-page admin-page admin-users-page admin-social-media-list-page">
    <HubHero title="Social Media" hideDivider />
    <div className="admin-users-search">
      <span className="os-icon os-icon-search os-icon-sm admin-users-search-icon" aria-hidden="true" />
      <Ui44TextInput surface="bare" type="search" className="admin-users-search-input" value={search} onChange={event => setSearch(event.target.value)} placeholder="Filter releases" aria-label="Filter releases" />
    </div>
    <div className="admin-users-filter-anchor"><FilterPopover
      label="Filter by artist"
      active={Boolean(creatorId)}
      hideTrigger
      popoverClassName="admin-users-filter-popover admin-social-media-artist-popover"
      popoverStyle={{ position: 'fixed', zIndex: 1200, top: 'calc(var(--os-topbar-height) + 8px)', right: 'var(--os-content-inset)', left: 'auto', width: 'min(280px, calc(100vw - (var(--os-content-inset) * 2)))' }}
    >
      {({ close }) => <div role="menu" aria-label="Filter by artist">
        <button type="button" role="menuitemradio" aria-checked={!creatorId} className={!creatorId ? 'ui44-paper-menu-item ui44-paper-menu-item-selected page-filter-option page-filter-option-active' : 'ui44-paper-menu-item page-filter-option'} onClick={() => { router.push(buildHref('')); close(); }}>All artists</button>
        {creators.map(creator => {
          const label = creator.display_name || creator.username || 'Unnamed artist';
          return <button key={creator.profile_id} type="button" role="menuitemradio" aria-checked={creator.profile_id === creatorId} className={creator.profile_id === creatorId ? 'ui44-paper-menu-item ui44-paper-menu-item-selected page-filter-option page-filter-option-active' : 'ui44-paper-menu-item page-filter-option'} onClick={() => { router.push(buildHref(creator.profile_id)); close(); }}>{label}</button>;
        })}
        {creatorsLoading ? <span className="ui44-paper-menu-item" aria-disabled="true">Loading artists…</span> : null}
      </div>}
    </FilterPopover></div>
    {error ? <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">{error}</div> : null}
    <section className="dashboard-section admin-users-results">
      {loading || !creatorReady ? <div className="ui44-loading-shell" role="status" aria-label="Loading releases" /> : rows.length ? <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip admin-users-list admin-releases-list" role="list" aria-label="Social media releases">
        {rows.map(item => <SocialReleaseRow key={item.item_id} item={item} returnQuery={searchParams.toString()} />)}
      </div> : <EmptyMessage>No releases match this view.</EmptyMessage>}
      {rows.length < total ? <div ref={moreRef} className="admin-releases-load-more" role={loadingMore ? 'status' : undefined} aria-label={loadingMore ? 'Loading more releases' : undefined}>{loadingMore ? 'Loading more releases…' : null}</div> : null}
    </section>
  </main></PageShell>;
}

function SocialReleaseRow({ item, returnQuery }: { item: AdminContentRow; returnQuery: string }) {
  const returnSuffix = returnQuery ? `?${returnQuery}` : '';
  return <Link href={`/admin/social-media/${item.item_id}${returnSuffix}`} className="dashboard-list-row studio-overview-row ui44-list-row ui44-list-row-dashboard ui44-list-row-interactive admin-release-row" role="listitem">
    <span className={`studio-overview-artwork${item.cover_url ? '' : ' admin-release-artwork-empty'}`} aria-hidden="true">
      {item.cover_url ? <PublicArtwork className="studio-overview-artwork-image" src={item.cover_url} alt="" width={56} height={56} sizes="56px" /> : '44'}
    </span>
    <Ui44RowCopy className="studio-overview-copy">
      <span className="studio-overview-title">{item.title}</span>
      <span className="studio-overview-subtitle">{item.creator_name || 'Unknown creator'}</span>
    </Ui44RowCopy>
    <span className="studio-overview-trailing"><Ui44RowChevron className="studio-overview-chevron" /></span>
  </Link>;
}
