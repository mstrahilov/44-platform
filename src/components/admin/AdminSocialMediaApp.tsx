'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { HubHero, PageShell, EmptyMessage } from '@/components/Ui';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import { AdminAccessBoundary } from '@/components/admin/AdminPrimitives';
import { listAdminContent, type AdminContentRow } from '@/lib/domain/adminOperations';
import { PublicArtwork } from '@/components/PublicArtwork';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTopbarBack } from '@/components/TopbarContext';

export default function AdminSocialMediaApp() {
  return <AdminAccessBoundary><SocialMediaDirectory /></AdminAccessBoundary>;
}

function SocialMediaDirectory() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get('q') || '';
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

  useTopbarBack({ href: '/admin', label: 'Admin', alwaysNavigate: true });

  useEffect(() => { setSearch(query); }, [query]);

  useEffect(() => {
    let alive = true;
    generationRef.current += 1;
    loadingMoreRef.current = false;
    setLoading(true);
    setLoadingMore(false);
    setRows([]);
    setTotal(0);
    setPage(1);
    setError('');
    void listAdminContent({ query, page: 1 }).then(result => {
      if (!alive) return;
      setRows(result.rows);
      setTotal(result.total);
      setLoading(false);
    }).catch(loadError => {
      if (!alive) return;
      setError(loadError instanceof Error ? loadError.message : 'Could not load releases.');
      setLoading(false);
    });
    return () => { alive = false; };
  }, [query]);

  async function loadMore() {
    if (loading || loadingMoreRef.current || rows.length >= total) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    const generation = generationRef.current;
    const nextPage = page + 1;
    try {
      const result = await listAdminContent({ query, page: nextPage });
      if (generation !== generationRef.current) return;
      setRows(current => [...current, ...result.rows]);
      setTotal(result.total);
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
  }, [loading, loadingMore, page, query, rows.length, total]);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const next = search.trim();
      const href = next ? `/admin/social-media?q=${encodeURIComponent(next)}` : '/admin/social-media';
      if (window.location.pathname === '/admin/social-media' && window.location.search !== (next ? `?q=${encodeURIComponent(next)}` : '')) {
        router.replace(href, { scroll: false });
      }
    }, 250);
    return () => window.clearTimeout(timeout);
  }, [router, search]);

  return <PageShell><main className="dashboard-page admin-page admin-users-page admin-social-media-list-page">
    <HubHero title="Social Media" hideDivider />
    <p className="admin-social-media-intro">Choose a release to open its screenshot-ready artwork view.</p>
    <div className="admin-users-search">
      <span className="os-icon os-icon-search os-icon-sm admin-users-search-icon" aria-hidden="true" />
      <Ui44TextInput surface="bare" type="search" className="admin-users-search-input" value={search} onChange={event => setSearch(event.target.value)} placeholder="Filter releases" aria-label="Filter releases" />
    </div>
    {error ? <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">{error}</div> : null}
    <section className="dashboard-section admin-users-results">
      {loading ? <div className="ui44-loading-shell" role="status" aria-label="Loading releases" /> : rows.length ? <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip admin-users-list admin-releases-list" role="list" aria-label="Social media releases">
        {rows.map(item => <SocialReleaseRow key={item.item_id} item={item} />)}
      </div> : <EmptyMessage>No releases match this view.</EmptyMessage>}
      {rows.length < total ? <div ref={moreRef} className="admin-releases-load-more" role={loadingMore ? 'status' : undefined} aria-label={loadingMore ? 'Loading more releases' : undefined}>{loadingMore ? 'Loading more releases…' : null}</div> : null}
    </section>
  </main></PageShell>;
}

function SocialReleaseRow({ item }: { item: AdminContentRow }) {
  return <Link href={`/admin/social-media/${item.item_id}`} className="dashboard-list-row studio-overview-row ui44-list-row ui44-list-row-dashboard ui44-list-row-interactive admin-release-row" role="listitem">
    <span className={`studio-overview-artwork${item.cover_url ? '' : ' admin-release-artwork-empty'}`} aria-hidden="true">
      {item.cover_url ? <PublicArtwork className="studio-overview-artwork-image" src={item.cover_url} alt="" width={56} height={56} sizes="56px" /> : '44'}
    </span>
    <span className="studio-overview-copy">
      <span className="studio-overview-title">{item.title}</span>
      <span className="studio-overview-subtitle">{item.creator_name || 'Unknown creator'}</span>
    </span>
    <span className="studio-overview-trailing"><span className="studio-overview-chevron" aria-hidden="true">›</span></span>
  </Link>;
}
