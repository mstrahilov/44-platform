'use client';

import Link from 'next/link';
import { PublicArtwork } from '@/components/PublicArtwork';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PageShell, HubHero, EmptyMessage, RouteLoading, SectionHeader } from '@/components/Ui';
import { Ui44Panel } from '@/components/ui44/Spacing';
import { Ui44RowChevron, Ui44RowCopy } from '@/components/ui44/Rows';
import { useAuth } from '@/lib/useAuth';
import { useMobileViewport } from '@/lib/useMobileViewport';
import { comparePublicCatalogItems, type Product } from '@/lib/products';
import { getProductExperience } from '@/lib/experience';
import { isCreatorProfile, loadStudioProfile, type StudioProfile } from '@/lib/studioProfiles';
import { STUDIO_CATALOG_SECTIONS } from '@/lib/studioCatalog';
import { getCreatorCatalogOverview, getCreatorTotalPlays, getCreatorTotalSaves, listCreatorSubmissionStatuses, type StudioCatalogHealth, type StudioSubmissionStatus } from '@/lib/domain/studio';
import { beatReviewSurfacesEnabled } from '@/lib/domain/beats';
import { listCreatorEvents, type CreatorEvent } from '@/lib/domain/events';
import { listCreatorUpdates, type CreatorUpdate } from '@/lib/domain/itemCommunity';
import { useTopbarOverflow } from '@/components/TopbarContext';
import { OS44Button } from '@/components/OS44Button';
import {
  creatorVideoMetadataUpdatedEvent,
  enrichCreatorVideoRows,
  listCreatorVideos,
  type CreatorVideoPage,
} from '@/lib/domain/releaseFeatures';

type StudioRowIconName = 'calendar' | 'calendarPlus' | 'play' | 'video' | 'music' | 'book' | 'game' | 'asset' | 'waveform';

type OverviewState = {
  products: Product[];
  catalogHealth: StudioCatalogHealth[];
  events: CreatorEvent[];
  submissions: StudioSubmissionStatus[];
  updates: CreatorUpdate[];
  videos: CreatorVideoPage[];
  metricsError: string;
  totalPlays: number | null;
  totalSaves: number | null;
};

type StudioOverviewEntry = {
  key: string;
  createdAt?: string;
  href: string;
  title: string;
  subtitle: string;
  secondary?: string;
  imageUrl?: string | null;
  icon: StudioRowIconName;
  status?: string;
};

export default function StudioPage() {
  const router = useRouter();
  const mobile = useMobileViewport();
  const { user, loading } = useAuth();
  const userId = user?.id;
  const [studioStatus, setStudioStatus] = useState<string | null>(() => (
    typeof window === 'undefined' ? null : new URLSearchParams(window.location.search).get('studioStatus')
  ));
  const [profile, setProfile] = useState<StudioProfile | null>(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const studioToolbarActions = useMemo(() => STUDIO_CREATE_ACTIONS.map(action => ({
    id: action.href,
    label: action.label,
    icon: <StudioRowIcon name={action.icon} />,
    onSelect: () => router.push(action.href),
  })), [router]);
  useTopbarOverflow(user && profile && isCreatorProfile(profile) ? studioToolbarActions : undefined);

  useEffect(() => {
    if (!studioStatus) return;
    const timeout = window.setTimeout(() => setStudioStatus(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [studioStatus]);
  const [overview, setOverview] = useState<OverviewState>({
    products: [],
    catalogHealth: [],
    events: [],
    submissions: [],
    updates: [],
    videos: [],
    metricsError: '',
    totalPlays: null,
    totalSaves: null,
  });

  useEffect(() => {
    if (!userId) return;
    let active = true;

    async function fetchOverview(activeUserId: string) {
      const profileResult = await loadStudioProfile(activeUserId);
      if (!active) return;
      setProfile(profileResult.profile);
      if (profileResult.profile && !isCreatorProfile(profileResult.profile)) {
        setOverviewLoading(false);
        return;
      }
      const profileId = profileResult.profile?.id ?? activeUserId;
      const results = await Promise.allSettled([
        getCreatorCatalogOverview(profileId),
        listCreatorEvents(activeUserId),
        listCreatorSubmissionStatuses(profileId),
        listCreatorUpdates([profileId, activeUserId]),
        listCreatorVideos(200, profileId),
        getCreatorTotalPlays(),
        getCreatorTotalSaves(),
      ] as const);
      if (!active) return;

      const [catalog, events, submissions, updates, videos] = results;
      const catalogValue = catalog.status === 'fulfilled' ? catalog.value : null;
      const errorMessages = [
        'Could not load Studio metrics.',
        'Could not load Studio events.',
        'Could not load submission statuses.',
        'Could not load creator updates.',
        'Could not load creator videos.',
        'Could not load total plays.',
        'Could not load total saves.',
      ];
      const nextOverview: OverviewState = {
        products: catalogValue?.items ?? [],
        catalogHealth: catalogValue?.catalogHealth ?? [],
        events: events.status === 'fulfilled' ? events.value.filter(event => event.lifecycle_state !== 'removed') : [],
        submissions: submissions.status === 'fulfilled' ? submissions.value : [],
        updates: updates.status === 'fulfilled' ? updates.value : [],
        videos: videos.status === 'fulfilled' ? videos.value : [],
        metricsError: results.map((result, index) => result.status === 'rejected'
          ? result.reason instanceof Error ? result.reason.message : errorMessages[index]
          : '').filter(Boolean).join(' '),
        totalPlays: results[5].status === 'fulfilled' ? results[5].value : null,
        totalSaves: results[6].status === 'fulfilled' ? results[6].value : null,
      };
      setOverview(nextOverview);
      setOverviewLoading(false);
      if (videos.status === 'fulfilled') {
        void enrichCreatorVideoRows(videos.value).then(enriched => {
          if (active) setOverview(current => ({ ...current, videos: enriched }));
        });
      }
    }

    void fetchOverview(userId);
    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    function handleVideoMetadata(event: Event) {
      const video = (event as CustomEvent<CreatorVideoPage>).detail;
      if (!video) return;
      setOverview(current => ({
        ...current,
        videos: current.videos.some(row => row.id === video.id)
          ? current.videos.map(row => row.id === video.id ? video : row)
          : [video, ...current.videos],
      }));
    }
    window.addEventListener(creatorVideoMetadataUpdatedEvent, handleVideoMetadata);
    return () => window.removeEventListener(creatorVideoMetadataUpdatedEvent, handleVideoMetadata);
  }, []);

  if (loading) {
    return <RouteLoading label="Loading Studio" />;
  }

  if (user && overviewLoading) {
    return <RouteLoading label="Loading Studio" />;
  }

  if (!user) {
    return (
      <PageShell>
        <main className="dashboard-page">
          <HubHero
            title="Studio"
            copy="Creator tools and catalog health live here once you sign in."
          />
          <EmptyMessage>Log in to use your creator Studio.</EmptyMessage>
          <div className="ui44-centered-action">
            <OS44Button href="/login" className="os-button os-button-primary">Log In</OS44Button>
          </div>
        </main>
      </PageShell>
    );
  }

  if (profile && !isCreatorProfile(profile)) {
    return (
      <PageShell>
        <main className="dashboard-page">
          <Ui44Panel overflow="visible" className="ui44-creator-gate">
            <h1 className="os-type-panel-title ui44-creator-gate-title">Creator Access Required</h1>
            <p className="os-type-body ui44-creator-gate-copy">
              Studio publishing is available to approved creator accounts. Your fan account, Library, and Community access remain available while approval is pending.
            </p>
            <div className="ui44-creator-gate-actions">
              <OS44Button href="/profile" className="os-button os-button-primary">Open Public Profile</OS44Button>
              <OS44Button href="/" className="os-button os-button-ghost">Back to Home</OS44Button>
            </div>
          </Ui44Panel>
        </main>
      </PageShell>
    );
  }

  const healthByItemId = new Map(overview.catalogHealth.map(health => [health.item_id, health]));
  const pendingSubmissionByItemId = new Map(
    overview.submissions
      .filter(submission => submission.status === 'pending')
      .map(submission => [submission.item_id, submission]),
  );
  const productSections = [
    ...(beatReviewSurfacesEnabled ? [{ id: 'beats', label: 'Beats', itemLabel: 'Beat', href: '/studio#assets', typeOptions: ['Beat'] }] : []),
    ...STUDIO_CATALOG_SECTIONS.filter(section => section.id !== 'merch' || profile?.role === 'admin'),
  ].map(section => ({
    ...section,
    items: overview.products.filter(item => {
      const experience = getProductExperience(item);
      if (section.id === 'beats') return item.browse_type?.slug === 'beat' || item.browse_type?.slug === 'vocal-acapella';
      if (section.id === 'music') return experience === 'music' && item.browse_type?.slug !== 'beat' && item.browse_type?.slug !== 'vocal-acapella';
      if (section.id === 'books') return experience === 'book';
      if (section.id === 'games') return experience === 'interactive';
      if (section.id === 'assets') return experience === 'asset';
      return experience === 'physical';
    }).sort((a, b) => comparePublicCatalogItems(a, b)),
  }));

  const mobileEntries: StudioOverviewEntry[] = [
    ...productSections.filter(section => ['music', 'assets', 'beats', 'merch'].includes(section.id)).flatMap(section =>
      section.items.filter(product => {
        const hiddenType = /^(beats?|sample[ _-]?packs?)$/i;
        return ![product.browse_type?.slug, product.browse_type?.label, product.item_type]
          .some(value => value != null && hiddenType.test(value.trim()));
      }).map(product => {
        const issues = healthByItemId.get(product.id)?.issue_count ?? 0;
        const icon: StudioRowIconName = section.id === 'music' ? 'music' : section.id === 'beats' ? 'waveform' : 'asset';
        return {
          key: `product-${product.id}`, createdAt: product.created_at,
          href: section.id === 'beats' || section.id === 'assets' ? `/studio/assets/${product.id}` : `/studio/products/${product.id}`,
          title: product.title,
          subtitle: product.browse_type?.slug === 'sample-pack' || /sample[ -]?pack/i.test(product.item_type) ? 'Sample Pack' : product.browse_type?.label || product.item_type || section.itemLabel,
          imageUrl: product.cover_url || product.hero_url, icon,
          status: issues > 0 ? `${issues} ${issues === 1 ? 'issue' : 'issues'}` : pendingSubmissionByItemId.has(product.id) ? 'Under Review' : undefined,
        };
      })),
    ...overview.videos.map(video => ({
      key: `video-${video.id}`, createdAt: video.created_at, href: `/studio/videos/${video.id}`,
      title: video.title, subtitle: 'Video',
      imageUrl: `https://img.youtube.com/vi/${encodeURIComponent(video.youtube_video_id)}/mqdefault.jpg`, icon: 'play' as const,
    })),
    ...overview.events.map(event => ({
      key: `event-${event.id}`, createdAt: event.created_at, href: `/studio/events/${event.id}`,
      title: event.title, subtitle: 'Event', secondary: formatStudioEventDateTime(event.starts_at, event.timezone, eventYearIsCurrent(event.starts_at, event.timezone)),
      imageUrl: event.cover_url, icon: 'calendar' as const, status: event.lifecycle_state === 'cancelled' ? 'Cancelled' : undefined,
    })),
    ...overview.updates.map(update => ({
      key: `update-${update.id}`, createdAt: update.created_at, href: `/studio/updates/${update.id}`,
      title: update.title, subtitle: 'Update', secondary: new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(update.created_at)),
      imageUrl: update.items?.cover_url || update.items?.hero_url, icon: 'asset' as const,
      status: update.status === 'published' ? 'Published' : 'Under Review',
    })),
  ].sort((a, b) => (Date.parse(b.createdAt ?? '') || 0) - (Date.parse(a.createdAt ?? '') || 0) || a.key.localeCompare(b.key));

  return (
    <PageShell>
      <main className={mobile ? 'dashboard-page studio-mobile-page' : 'dashboard-page'}>
        <HubHero
          title="Studio"
          actions={<StudioCreateMenu />}
          className="studio-page-header"
        />

        {studioStatus === 'submitted' && (
          <div className="dashboard-status dashboard-status-warning ui44-status ui44-status-warning studio-submission-banner" role="status">
            Submitted for review. Your release will remain in its current published state until an administrator approves the update.
          </div>
        )}
        {studioStatus === 'game-submitted' && (
          <div className="dashboard-status dashboard-status-warning ui44-status ui44-status-warning studio-submission-banner" role="status">
            Game package saved for review. 44OS will inspect and host the WebGL build before it can go live.
          </div>
        )}

        {overview.metricsError && (
          <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">
            Some Studio data could not be loaded: {overview.metricsError}
          </div>
        )}

        {profile && isCreatorProfile(profile) && <div className="dashboard-overview-grid studio-stats-grid" aria-label="Studio totals">
          <StudioMetric label="Total Plays" value={overview.totalPlays} />
          <StudioMetric label="Total Saves" value={overview.totalSaves} />
        </div>}

        <div className="studio-catalog-sections">
          {mobile ? <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip studio-mobile-overview">
            {mobileEntries.length ? mobileEntries.map(({ key, ...entry }) => <StudioOverviewRow key={key} {...entry} />)
              : <div className="dashboard-empty">No Studio content yet.</div>}
          </div> : <>
          {productSections.filter(section => section.id === 'music' && section.items.length > 0).map(section => (
            <StudioProductSection key={section.id} id={section.id} title={section.label} itemLabel={section.itemLabel} items={section.items} healthByItemId={healthByItemId} pendingSubmissionByItemId={pendingSubmissionByItemId} />
          ))}
          <StudioVideosSection videos={overview.videos} />
          {!mobile && productSections.filter(section => section.id === 'books' && section.items.length > 0).map(section => (
            <StudioProductSection key={section.id} id={section.id} title={section.label} itemLabel={section.itemLabel} items={section.items} healthByItemId={healthByItemId} pendingSubmissionByItemId={pendingSubmissionByItemId} />
          ))}
          {productSections.filter(section => section.id === 'assets' || section.id === 'beats').some(section => section.items.length > 0) && <StudioProductSection
            id="assets"
            title="Assets"
            itemLabel="asset"
            items={productSections.filter(section => section.id === 'assets' || section.id === 'beats').flatMap(section => section.items)}
            healthByItemId={healthByItemId}
            pendingSubmissionByItemId={pendingSubmissionByItemId}
          />}
          {!mobile && productSections.filter(section => section.id === 'games' && section.items.length > 0).map(section => (
            <StudioProductSection key={section.id} id={section.id} title={section.label} itemLabel={section.itemLabel} items={section.items} healthByItemId={healthByItemId} pendingSubmissionByItemId={pendingSubmissionByItemId} />
          ))}
          {overview.events.length > 0 && <section className="dashboard-section" id="events">
            <SectionHeader title="Events" />
            <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
              {overview.events.map(event => (
                <StudioOverviewRow key={event.id} href={`/studio/events/${event.id}`} title={event.title} subtitle={formatStudioEventDateTime(event.starts_at, event.timezone, eventYearIsCurrent(event.starts_at, event.timezone))} imageUrl={event.cover_url} icon="calendar" status={event.lifecycle_state === 'cancelled' ? 'Cancelled' : undefined} />
              ))}
            </div>
          </section>}
          {productSections.filter(section => section.id === 'merch' && section.items.length > 0).map(section => (
            <StudioProductSection key={section.id} id={section.id} title={section.label} itemLabel={section.itemLabel} items={section.items} healthByItemId={healthByItemId} pendingSubmissionByItemId={pendingSubmissionByItemId} />
          ))}
          {overview.updates.length > 0 && <StudioUpdatesSection updates={overview.updates} />}
          </>}
        </div>

      </main>
    </PageShell>
  );
}

function StudioUpdatesSection({ updates }: { updates: CreatorUpdate[] }) {
  return <section className="dashboard-section" id="updates">
    <SectionHeader title="Updates" />
    <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
      {updates.map(update => <Link key={update.id} href={`/studio/updates/${update.id}`} className="dashboard-list-row studio-update-row ui44-list-row ui44-list-row-studio ui44-list-row-interactive">
        <div className="dashboard-row-copy">
          <div className="dashboard-row-title">{update.title}</div>
          <div className="dashboard-row-subtitle">{new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(update.created_at))}</div>
          <div className={update.status === 'published' ? 'dashboard-status-pill dashboard-status-pill-success studio-publication-status' : 'dashboard-status-pill dashboard-status-pill-warning studio-publication-status'}>{update.status === 'published' ? 'Published' : 'Under Review'}</div>
        </div>
      </Link>)}
    </div>
  </section>;
}

function StudioVideosSection({ videos }: { videos: CreatorVideoPage[] }) {
  return <section className="dashboard-section" id="videos">
    <SectionHeader title="Videos" />
    <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
      {videos.length === 0 ? <div className="dashboard-empty">No videos yet.</div> : videos.map(video => (
        <StudioOverviewRow
          key={video.id}
          href={`/studio/videos/${video.id}`}
          title={video.title}
          subtitle="YouTube"
          imageUrl={`https://img.youtube.com/vi/${encodeURIComponent(video.youtube_video_id)}/mqdefault.jpg`}
          icon="play"
        />
      ))}
    </div>
  </section>;
}

function StudioOverviewRow({
  href,
  title,
  subtitle,
  secondary,
  imageUrl,
  icon,
  status,
  external = false,
}: {
  href: string;
  title: string;
  subtitle: string;
  secondary?: string;
  imageUrl?: string | null;
  icon: StudioRowIconName;
  status?: string;
  external?: boolean;
}) {
  const content = <>
    <span className="studio-overview-artwork" aria-hidden="true">
      {imageUrl ? <PublicArtwork className="studio-overview-artwork-image" src={imageUrl} alt="" width={56} height={56} sizes="56px" /> : <StudioRowIcon name={icon} />}
    </span>
    <Ui44RowCopy className="studio-overview-copy">
      <span className="studio-overview-title">{title}</span>
      <span className="studio-overview-subtitle">{subtitle}</span>
      {secondary ? <span className="studio-overview-secondary">{secondary}</span> : null}
    </Ui44RowCopy>
    <span className="studio-overview-trailing">
      {status ? <span className="dashboard-status-pill studio-status-pill-draft ui44-badge">{status}</span> : null}
      <Ui44RowChevron className="studio-overview-chevron" />
    </span>
  </>;
  const className = "dashboard-list-row studio-overview-row ui44-list-row ui44-list-row-dashboard ui44-list-row-interactive";
  return external
    ? <a href={href} className={className} target="_blank" rel="noreferrer">{content}</a>
    : <Link href={href} className={className}>{content}</Link>;
}

function StudioRowIcon({ name }: { name: StudioRowIconName }) {
  const paths: Record<StudioRowIconName, ReactNode> = {
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></>,
    calendarPlus: <><rect x="3" y="4" width="15" height="16" rx="2" /><path d="M16 2v5M7 2v5M3 9h15M19 15v6M16 18h6" /></>,
    play: <><path d="m8 5 12 7-12 7z" /></>,
    video: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m10 9 5 3-5 3z" /></>,
    music: <><path d="M9 18V5l12-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="18" cy="16" r="3" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 5.5v14A2.5 2.5 0 0 1 6.5 17H20" /></>,
    game: <><path d="M6 8h12a4 4 0 0 1 3.8 5.3l-1 3A2.5 2.5 0 0 1 17 18l-2.5-2h-3L9 18a2.5 2.5 0 0 1-3.8-1.7l-1-3A4 4 0 0 1 8 8" /><path d="M8 11v4M6 13h4M16 12h.01M18 14h.01" /></>,
    asset: <><path d="m12 3 8 4-8 4-8-4 8-4Z" /><path d="m4 12 8 4 8-4M4 17l8 4 8-4" /></>,
    waveform: <><path d="M3 10v4M7 6v12M11 3v18M15 7v10M19 10v4M22 11v2" /></>,
  };
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function formatStudioEventDateTime(value: string, timezone: string, includeYear: boolean) {
  const date = new Date(value);
  const datePart = new Intl.DateTimeFormat(undefined, {
    month: 'long', day: 'numeric', ...(includeYear ? { year: 'numeric' as const } : {}), timeZone: timezone,
  }).format(date);
  const timePart = new Intl.DateTimeFormat(undefined, {
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: timezone,
  }).format(date);
  return `${datePart} at ${timePart}`;
}

function eventYearIsCurrent(value: string, timezone: string) {
  const eventYear = new Intl.DateTimeFormat(undefined, { year: 'numeric', timeZone: timezone }).format(new Date(value));
  const currentYear = new Intl.DateTimeFormat(undefined, { year: 'numeric', timeZone: timezone }).format(new Date());
  return eventYear !== currentYear;
}


const STUDIO_CREATE_ACTIONS: Array<{ label: string; href: string; icon: StudioRowIconName }> = [
  { label: 'Add Music', href: '/studio/products/new?section=music', icon: 'music' as const },
  { label: 'Add Video', href: '/studio/videos/new', icon: 'video' as const },
  { label: 'Add Event', href: '/studio/events/new', icon: 'calendarPlus' as const },
];

function StudioCreateMenu() {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const firstAction = rootRef.current?.querySelector<HTMLElement>('[role="menuitem"]');
    firstAction?.focus();
    function closeMenu(event: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      setOpen(false);
      rootRef.current?.querySelector<HTMLButtonElement>('.page-compose-button')?.focus();
    }
    document.addEventListener('mousedown', closeMenu);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeMenu);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div className="page-header-tools studio-create-tools">
      <div ref={rootRef} className={open ? 'page-filter-menu page-filter-menu-open' : 'page-filter-menu'}>
        <button
          type="button"
          className="ui44-symbol-button ui44-symbol-button-add page-filter-button studio-create-button"
          aria-label="Add Studio content"
          title="Add Studio content"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => setOpen(current => !current)}
        >
          <span className="ui44-symbol-plus" aria-hidden="true">+</span>
        </button>
        {open && <div className="ui44-paper-menu page-filter-popover studio-create-popover" role="menu" aria-label="Add Studio content">
          {STUDIO_CREATE_ACTIONS.map(action => (
            <Link key={action.href} href={action.href} className="ui44-paper-menu-item page-filter-option" role="menuitem" onClick={() => setOpen(false)}>
              <span className="studio-create-action-icon" aria-hidden="true"><StudioRowIcon name={action.icon} /></span>
              {action.label}
            </Link>
          ))}
        </div>}
      </div>
    </div>
  );
}

function StudioMetric({ label, value }: { label: string; value: number | null }) {
  const formattedValue = value === null || !Number.isFinite(value) ? '—' : new Intl.NumberFormat().format(value);
  return <Ui44Panel className="dashboard-metric-card studio-metric-card">
    <div className="dashboard-overview-card-inner">
      <div className="os-type-meta studio-metric-label">{label}</div>
      <div className="os-type-page-title">{formattedValue}</div>
    </div>
  </Ui44Panel>;
}

function StudioProductSection({
  id,
  title,
  itemLabel,
  items,
  healthByItemId,
  pendingSubmissionByItemId,
}: {
  id: string;
  title: string;
  itemLabel: string;
  items: Product[];
  healthByItemId: Map<string, StudioCatalogHealth>;
  pendingSubmissionByItemId: Map<string, StudioSubmissionStatus>;
}) {
  return (
    <section className="dashboard-section" id={id}>
      <SectionHeader title={title} />
      <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
        {items.length === 0 ? (
          <div className="dashboard-empty">No {itemLabel}s yet.</div>
        ) : (
          items.map(product => {
            const health = healthByItemId.get(product.id);
            const issueCount = health?.issue_count ?? 0;
            const icon: StudioRowIconName = id === 'music' ? 'music' : id === 'books' ? 'book' : id === 'games' ? 'game' : id === 'beats' ? 'waveform' : 'play';
            const pendingSubmission = pendingSubmissionByItemId.get(product.id);
            const status = issueCount > 0
              ? `${issueCount} ${issueCount === 1 ? 'issue' : 'issues'}`
              : pendingSubmission ? 'Under Review' : undefined;
            return <StudioOverviewRow
              key={product.id}
              href={id === 'beats' || id === 'assets' ? `/studio/assets/${product.id}` : `/studio/products/${product.id}`}
              title={product.title}
              subtitle={product.browse_type?.label || product.item_type || itemLabel}
              imageUrl={product.cover_url || product.hero_url}
              icon={icon}
              status={status}
            />;
          })
        )}
      </div>
    </section>
  );
}
