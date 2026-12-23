'use client';

import Link from 'next/link';
import { CreatorCarousel } from '@/components/CreatorCarousel';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageShell, ProductCard, ProductGrid, HubHero, HubSection, EmptyMessage, RouteLoading } from '@/components/Ui';
import { getProductExperience, type ProductExperience } from '@/lib/experience';
import { comparePublicCatalogProducts, newestPublishedMusicPerCreator, type Product } from '@/lib/products';
import type { StoreCategory } from '@/lib/storeRoutes';
import { useAuth } from '@/lib/useAuth';
import { useMobileViewport } from '@/lib/useMobileViewport';
import { isMobileCatalogItem } from '@/lib/mobileCatalog';
import {
  listHomeFeaturedItemIds,
  listNewDiscoveryCreators,
  loadStoreDiscoveryCatalog,
  listLatestMusicReleasesByCreator,
  listArtistDiscoveryShelves,
  type ArtistDiscoveryShelf,
  type DiscoveryCreator,
} from '@/lib/domain/catalog';
import { listHomeVideoPreviews, type HomeVideoPreview } from '@/lib/domain/releaseFeatures';
import { listVisibleLibraryItemIds } from '@/lib/domain/library';
import { itemMatchesStoreType } from '@/lib/storeTaxonomy';
import { listFollowedProfileIds } from '@/lib/domain/community';
import { FilterPopover } from '@/components/FilterPopover';
import { Ui44SectionArrow } from '@/components/ui44/Controls';
import { Ui44SelectInput, Ui44TextInput } from '@/components/ui44/Inputs';
import { StoreFilterSelect } from '@/components/StoreFilterSelect';
import { beatReviewSurfacesEnabled } from '@/lib/domain/beats';
import { SectionTab, SectionTabs } from '@/components/SectionTabs';
import { useTopbarMobileTrailingAction } from '@/components/TopbarContext';
import { PublicArtwork } from '@/components/PublicArtwork';
import { VideoThumbnailPreviewCard } from '@/components/VideoThumbnailPreviewCard';
import VideosBrowseApp from '@/components/VideosBrowseApp';
import { MobileBrowseTabs } from '@/components/MobileBrowseTabs';
import { creatorHref } from '@/lib/platform';

const CATEGORY_EXPERIENCE: Partial<Record<StoreCategory, ProductExperience>> = {
  music: 'music',
  beats: 'music',
  books: 'book',
  'sample-packs': 'asset',
  merch: 'physical',
  games: 'interactive',
};

const CATEGORY_COPY: Record<StoreCategory, { title: string; copy: string; empty: string }> = {
  all: {
    title: 'Store',
    copy: 'Find releases, books, Beats, sample packs, and merch from independent creators.',
    empty: 'No items are published yet.',
  },
  music: {
    title: 'Browse Music',
    copy: 'Explore albums, EPs, singles, and releases built to grow over time.',
    empty: 'No music releases are published yet.',
  },
  beats: {
    title: 'Browse Beats',
    copy: 'Explore Beats with clear non-exclusive Basic, Premium, and Trackout licenses.',
    empty: 'No Beats are available yet.',
  },
  books: {
    title: 'Browse Books',
    copy: 'Explore art books, poetry, and stories from independent creators.',
    empty: 'No books are published yet.',
  },
  'sample-packs': {
    title: 'Browse Assets',
    copy: 'Explore downloadable Beats and sample packs from independent creators.',
    empty: 'No assets are published yet.',
  },
  games: {
    title: 'Browse Games',
    copy: 'Explore games and interactive releases from independent creators.',
    empty: 'No games are published yet.',
  },
  merch: {
    title: 'Browse Merch',
    copy: 'Explore apparel, accessories, and physical goods from creators.',
    empty: 'No merch is published yet.',
  },
};

type StoreFilter = 'all' | 'music' | 'book' | 'interactive' | 'asset' | 'physical';
type StoreSort = 'release-date' | 'recently-added';

const EMPTY_PRODUCTS: Product[] = [];

const STORE_FILTER_LABELS: Record<StoreFilter, string> = {
  all: 'All Categories',
  music: 'Music',
  book: 'Books',
  asset: 'Assets',
  physical: 'Merch',
  interactive: 'Games',
};

const STORE_FILTER_ORDER: StoreFilter[] = ['all', 'music', 'physical', 'asset', 'book', 'interactive'];
const MOBILE_DISCOVER_CATEGORIES: Array<{
  category: StoreCategory | 'videos';
  filter: StoreFilter;
  label: string;
  href?: string;
}> = [
  { category: 'all', filter: 'all', label: 'Featured', href: '/' },
  { category: 'music', filter: 'music', label: 'Music', href: '/store/music' },
  { category: 'videos', filter: 'all', label: 'Videos', href: '/?tab=videos' },
  { category: 'sample-packs', filter: 'asset', label: 'Assets', href: '/store/sample-packs' },
  { category: 'books', filter: 'book', label: 'Books', href: '/store/books' },
  { category: 'games', filter: 'interactive', label: 'Games', href: '/store/games' },
];

function matchesStoreExperience(product: Product, experience: StoreFilter | ProductExperience | null) {
  const productExperience = getProductExperience(product);
  if (experience === 'asset') return productExperience === 'asset' || isBeatProduct(product);
  return !experience || productExperience === experience;
}

function creatorFilterKey(product: Product) {
  return product.author_id || product.creators?.id || product.creator;
}

function isBeatProduct(product: Product) {
  return product.browse_type?.slug === 'beat' || product.capability_keys?.includes('beat_licensing') || Boolean(product.beat);
}

function compareRecentlyAddedProducts(a: Product, b: Product) {
  const createdAtDifference = new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
  return createdAtDifference || a.id.localeCompare(b.id);
}

export default function StoreApp({ category, frontDoor = false, standalone = false }: { category: StoreCategory; frontDoor?: boolean; standalone?: boolean }) {
  const router = useRouter();
  const mobile = useMobileViewport();
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const viewerId = userId ?? null;
  const [catalog, setCatalog] = useState<{ ownerId: string | null; products: Product[] } | null>(null);
  const [ownedProductIds, setOwnedProductIds] = useState<Set<string>>(new Set());
  const [followedProfileIds, setFollowedProfileIds] = useState<Set<string>>(new Set());
  const [newCreators, setNewCreators] = useState<DiscoveryCreator[]>([]);
  const [artistShelves, setArtistShelves] = useState<ArtistDiscoveryShelf[]>([]);
  const [homeVideoPreviews, setHomeVideoPreviews] = useState<HomeVideoPreview[]>([]);
  const [featuredItemIds, setFeaturedItemIds] = useState<string[]>([]);
  const [latestReleases, setLatestReleases] = useState<Product[] | null>(null);
  const [latestReleasesExclusion, setLatestReleasesExclusion] = useState<string | null>(null);
  const [latestReleasesError, setLatestReleasesError] = useState(false);
  const [latestReleasesAttempt, setLatestReleasesAttempt] = useState(0);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<StoreFilter>('all');
  const [videoTab, setVideoTab] = useState(false);
  const [videoFilterActive, setVideoFilterActive] = useState(false);
  const [sortBy, setSortBy] = useState<StoreSort>('release-date');
  const [typeFilter, setTypeFilter] = useState('all');
  const [urlFilterReady, setUrlFilterReady] = useState(false);
  const [creatorFilter, setCreatorFilter] = useState('all');
  const [beatBpmMin, setBeatBpmMin] = useState('');
  const [beatBpmMax, setBeatBpmMax] = useState('');
  const [beatKey, setBeatKey] = useState('all');
  const [beatMood, setBeatMood] = useState('all');
  const [beatInstrument, setBeatInstrument] = useState('all');
  const [beatTier, setBeatTier] = useState('all');
  const catalogProducts = catalog?.ownerId === viewerId ? catalog.products : EMPTY_PRODUCTS;
  const products = useMemo(() => mobile ? catalogProducts.filter(isMobileCatalogItem) : catalogProducts, [catalogProducts, mobile]);
  const loading = catalogLoading || catalog?.ownerId !== viewerId;
  const featuredProduct = useMemo(() => featuredItemIds
    .map(itemId => products.find(product => product.id === itemId))
    .find(Boolean) ?? products.filter(product => getProductExperience(product) === 'music' && !isBeatProduct(product))
      .sort(comparePublicCatalogProducts)[0] ?? null, [featuredItemIds, products]);
  const featuredProductId = featuredProduct?.id ?? null;

  useEffect(() => {
    if (!mobile) return;
    if (category === 'games' || category === 'books') { router.replace('/'); return; }
    if (frontDoor && (activeFilter === 'interactive' || activeFilter === 'book')) {
      const url = new URL(window.location.href);
      url.searchParams.delete('tab');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
  }, [activeFilter, category, frontDoor, mobile, router]);

  useEffect(() => {
    if (!frontDoor || category !== 'all') return;
    function syncDiscoverTab() {
      const tab = new URLSearchParams(window.location.search).get('tab');
      const option = MOBILE_DISCOVER_CATEGORIES.find(item => item.category === tab);
      setVideoTab(tab === 'videos');
      setActiveFilter(option?.filter ?? 'all');
    }
    queueMicrotask(syncDiscoverTab);
    window.addEventListener('popstate', syncDiscoverTab);
    return () => window.removeEventListener('popstate', syncDiscoverTab);
  }, [category, frontDoor]);

  useEffect(() => {
    if (!mobile || !frontDoor) return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    const destination = tab === 'music' ? '/music' : tab === 'videos' ? '/videos' : tab === 'sample-packs' ? '/assets' : null;
    if (destination) router.replace(destination);
  }, [mobile, frontDoor, router]);

  useEffect(() => {
    if (authLoading || loading || category !== 'all') return;
    let active = true;
    void listLatestMusicReleasesByCreator(featuredProductId).then(releases => {
      if (!active) return;
      setLatestReleases(releases);
      setLatestReleasesExclusion(featuredProductId);
      setLatestReleasesError(false);
    }).catch(() => { if (active) setLatestReleasesError(true); });
    return () => { active = false; };
  }, [authLoading, category, featuredProductId, latestReleasesAttempt, loading]);

  useEffect(() => {
    if (authLoading) return;
    let alive = true;

    async function load() {
      setCatalogLoading(true);
      setError('');

      try {
        const [items, featuredIds] = await Promise.all([
          loadStoreDiscoveryCatalog(200, viewerId),
          frontDoor ? listHomeFeaturedItemIds().catch(() => []) : [],
        ]);
        if (!alive) return;
        setCatalog({ ownerId: viewerId, products: items });
        setFeaturedItemIds(featuredIds);
      } catch (loadError) {
        if (!alive) return;
        setError(loadError instanceof Error ? loadError.message : 'Could not load Browse.');
        setCatalog({ ownerId: viewerId, products: EMPTY_PRODUCTS });
      }
      setCatalogLoading(false);
    }

    load();
    return () => { alive = false; };
  }, [authLoading, frontDoor, viewerId]);

  useEffect(() => {
    if (authLoading || loading || !frontDoor || !mobile) return;
    let alive = true;
    let refreshing = false;
    const refresh = () => {
      if (document.visibilityState !== 'visible' || refreshing) return;
      refreshing = true;
      void listArtistDiscoveryShelves(featuredProductId)
        .then(shelves => { if (alive) setArtistShelves(shelves); })
        .catch(() => undefined)
        .finally(() => { refreshing = false; });
    };
    refresh();
    const timer = window.setInterval(refresh, 60_000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      alive = false;
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [authLoading, featuredProductId, frontDoor, loading, mobile]);

  useEffect(() => {
    if (authLoading || !frontDoor) return;
    let alive = true;
    void listNewDiscoveryCreators()
      .then(creators => { if (alive) setNewCreators(creators); })
      .catch(() => undefined);
    return () => { alive = false; };
  }, [authLoading, frontDoor]);

  useEffect(() => {
    if (authLoading || !frontDoor || mobile) return;
    let alive = true;
    void listHomeVideoPreviews(8)
      .then(videos => { if (alive) setHomeVideoPreviews(videos); })
      .catch(() => { if (alive) setHomeVideoPreviews([]); });
    return () => { alive = false; };
  }, [authLoading, frontDoor, mobile]);

  useEffect(() => {
    let alive = true;
    if (authLoading) return () => { alive = false; };
    if (!userId) {
      Promise.resolve().then(() => {
        if (alive) setOwnedProductIds(new Set());
        if (alive) setFollowedProfileIds(new Set());
      });
      return () => { alive = false; };
    }

    void listVisibleLibraryItemIds(userId)
      .then(itemIds => { if (alive) setOwnedProductIds(new Set(itemIds)); })
      .catch(() => { if (alive) setOwnedProductIds(new Set()); });
    if (frontDoor) void listFollowedProfileIds(userId)
      .then(followedIds => { if (alive) setFollowedProfileIds(new Set(followedIds)); })
      .catch(() => { if (alive) setFollowedProfileIds(new Set()); });

    return () => { alive = false; };
  }, [authLoading, frontDoor, userId]);

  useEffect(() => {
    let alive = true;
    if (typeof window === 'undefined') return;
    const requestedType = beatReviewSurfacesEnabled && category === 'music'
      ? new URLSearchParams(window.location.search).get('type') || 'all'
      : category === 'beats' ? 'Beat' : 'all';
    Promise.resolve().then(() => {
      if (!alive) return;
      setTypeFilter(requestedType);
      setUrlFilterReady(true);
    });
    return () => { alive = false; };
  }, [category]);

  const availableStoreFilters = useMemo(() => {
    const expected = CATEGORY_EXPERIENCE[category] as StoreFilter | undefined;
    return expected ? [expected] : STORE_FILTER_ORDER.filter(filter => (
      filter === 'all' || products.some(product => matchesStoreExperience(product, filter))
    ));
  }, [category, products]);
  const hasBeatProducts = beatReviewSurfacesEnabled && products.some(isBeatProduct);
  const effectiveFilter = CATEGORY_EXPERIENCE[category] as StoreFilter | undefined
    ?? (availableStoreFilters.includes(activeFilter) ? activeFilter : 'all');
  const selectedExperience = CATEGORY_EXPERIENCE[category] ?? (effectiveFilter === 'all' ? null : effectiveFilter);
  const availableTypes = useMemo(() => {
    const types = new Set(products
      .filter(product => matchesStoreExperience(product, selectedExperience))
      .flatMap(product => product.browse_type?.label ? [product.browse_type.label] : []));
    if (hasBeatProducts && selectedExperience === 'music') types.add('Beat');
    return Array.from(types).sort((a, b) => a.localeCompare(b));
  }, [hasBeatProducts, products, selectedExperience]);
  const effectiveTypeFilter = category === 'beats'
    ? 'Beat'
    : selectedExperience && availableTypes.length > 1
    ? availableTypes.find(type => type.toLowerCase() === typeFilter.toLowerCase()) ?? 'all'
    : 'all';
  const browsingBeats = beatReviewSurfacesEnabled
    && effectiveFilter === 'music'
    && effectiveTypeFilter.toLowerCase() === 'beat';
  const beatFiltersVisible = beatReviewSurfacesEnabled && (category === 'beats' || (selectedExperience === 'music' && effectiveTypeFilter.toLowerCase() === 'beat'));
  const availableBeatKeys = useMemo(() => Array.from(new Set(products.filter(isBeatProduct).map(product => (
    product.beat?.keyNotApplicable ? 'Atonal / N/A' : [product.beat?.keyRoot, product.beat?.keyMode].filter(Boolean).join(' ')
  )).filter(Boolean))).sort(), [products]);
  const availableBeatMoods = useMemo(() => Array.from(new Set(products.filter(isBeatProduct).flatMap(product => product.beat?.moods ?? []))).sort(), [products]);
  const availableBeatInstruments = useMemo(() => Array.from(new Set(products.filter(isBeatProduct).flatMap(product => product.beat?.instruments ?? []))).sort(), [products]);
  const availableCreators = useMemo(() => {
    const creators = new Map<string, string>();
    products
      .filter(product => {
        if (!matchesStoreExperience(product, selectedExperience)) return false;
        if (effectiveTypeFilter !== 'all' && !itemMatchesStoreType(product, effectiveTypeFilter)) return false;
        return true;
      })
      .forEach(product => creators.set(
        creatorFilterKey(product),
        product.creators?.display_name || product.creators?.username || product.creator,
      ));
    return Array.from(creators, ([id, label]) => ({ id, label })).sort((a, b) => a.label.localeCompare(b.label));
  }, [effectiveTypeFilter, products, selectedExperience]);
  const effectiveCreatorFilter = creatorFilter === 'following' && followedProfileIds.size > 0
    ? 'following'
    : availableCreators.some(creator => creator.id === creatorFilter) ? creatorFilter : 'all';

  const visibleProducts = useMemo(() => {
    const expected = CATEGORY_EXPERIENCE[category];
    const normalizedQuery = query.trim().toLowerCase();
    return products.filter(product => {
      const experience = getProductExperience(product);
      if (!['music', 'book', 'interactive', 'asset', 'physical'].includes(experience)) return false;
      if (expected && !matchesStoreExperience(product, expected)) return false;
      if (category === 'beats' && !isBeatProduct(product)) return false;
      if (category === 'music' && isBeatProduct(product)) return false;
      if (frontDoor && effectiveFilter === 'music' && effectiveTypeFilter === 'all' && isBeatProduct(product)) return false;
      if (effectiveFilter !== 'all' && !matchesStoreExperience(product, effectiveFilter)) return false;
      if (effectiveTypeFilter !== 'all' && !itemMatchesStoreType(product, effectiveTypeFilter)) return false;
      if (beatFiltersVisible) {
        if (!product.beat) return false;
        const minimum = Number(beatBpmMin || 0);
        const maximum = Number(beatBpmMax || 999);
        const key = product.beat.keyNotApplicable ? 'Atonal / N/A' : [product.beat.keyRoot, product.beat.keyMode].filter(Boolean).join(' ');
        if (product.beat.bpm < minimum || product.beat.bpm > maximum) return false;
        if (beatKey !== 'all' && key !== beatKey) return false;
        if (beatMood !== 'all' && !product.beat.moods.includes(beatMood)) return false;
        if (beatInstrument !== 'all' && !product.beat.instruments.includes(beatInstrument)) return false;
        if (beatTier !== 'all' && !product.beat.availableTierCodes.includes(beatTier)) return false;
      }
      if (effectiveCreatorFilter === 'following' && !(product.author_id && followedProfileIds.has(product.author_id))) return false;
      if (effectiveCreatorFilter !== 'all' && effectiveCreatorFilter !== 'following' && creatorFilterKey(product) !== effectiveCreatorFilter) return false;
      if (!normalizedQuery) return true;
      const creator = product.creators?.display_name || product.creator || '';
      const taxonomy = [product.browse_type?.label, ...(product.browse_tags ?? []).map(tag => tag.label)].filter(Boolean).join(' ');
      return `${product.title} ${creator} ${taxonomy}`.toLowerCase().includes(normalizedQuery);
    }).sort(sortBy === 'recently-added' ? compareRecentlyAddedProducts : comparePublicCatalogProducts);
  }, [beatBpmMax, beatBpmMin, beatFiltersVisible, beatInstrument, beatKey, beatMood, beatTier, category, effectiveCreatorFilter, effectiveFilter, effectiveTypeFilter, followedProfileIds, frontDoor, products, query, sortBy]);
  const hasActiveFacetFilters = (Boolean(selectedExperience) && sortBy !== 'release-date')
    || (effectiveTypeFilter !== 'all' && !browsingBeats)
    || effectiveCreatorFilter !== 'all'
    || (beatFiltersVisible && Boolean(beatBpmMin || beatBpmMax || beatKey !== 'all' || beatMood !== 'all' || beatInstrument !== 'all' || beatTier !== 'all'));
  const showProductGrid = category !== 'all'
    || effectiveFilter !== 'all'
    || hasActiveFacetFilters
    || Boolean(query.trim());
  const showStoreFilter = videoTab || !frontDoor || effectiveFilter !== 'all' || hasActiveFacetFilters;
  const copy = CATEGORY_COPY[category];
  const pageTitle = standalone ? CATEGORY_COPY[category].title.replace('Browse ', '') : mobile && frontDoor ? 'Home' : 'Discover';
  const surfaceName = frontDoor
    ? effectiveFilter === 'all' ? 'Home' : browsingBeats ? 'Beats' : STORE_FILTER_LABELS[effectiveFilter]
    : category === 'sample-packs' ? 'Assets' : category === 'beats' ? 'Beats' : copy.title.replace('Browse ', '');
  const storeFilterLabel = videoTab ? 'Filter Videos' : `Filter ${surfaceName}`;
  const filterIsActive = videoTab ? videoFilterActive : hasActiveFacetFilters;
  const mobileFilterAction = useMemo(() => {
    if (!showStoreFilter) return undefined;
    return <button
      type="button"
      data-filter-popover-trigger="true"
      aria-pressed={filterIsActive}
      className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${filterIsActive ? ' page-filter-button-has-selection' : ''}`}
      aria-label={storeFilterLabel}
      title={storeFilterLabel}
      onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: storeFilterLabel } }))}
    ><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>;
  }, [filterIsActive, showStoreFilter, storeFilterLabel]);
  useTopbarMobileTrailingAction(mobileFilterAction);

  const storeFilterMenu = () => <>
    {selectedExperience && category !== 'beats' && <label className="store-filter-group store-filter-group-inline">
      <span className="store-filter-select-row">
        <span className="os-icon os-icon-filter-sort" aria-hidden="true" />
        <StoreFilterSelect ariaLabel="Sort by" value={sortBy} active={sortBy !== 'release-date'} onChange={next => setSortBy(next as StoreSort)} options={[{ value: 'release-date', label: 'Release Date' }, { value: 'recently-added', label: 'Recently Added' }]} />
      </span>
    </label>}
    {selectedExperience && availableTypes.length > 1 && <label className="store-filter-group store-filter-group-inline">
      <span className="store-filter-select-row">
        <span className="os-icon os-icon-filter-format" aria-hidden="true" />
        <StoreFilterSelect ariaLabel="Format" value={effectiveTypeFilter} active={effectiveTypeFilter !== 'all'} onChange={next => {
          setTypeFilter(next);
          if (creatorFilter !== 'all' && creatorFilter !== 'following' && next !== 'all') {
            const creatorHasSelectedType = products.some(product => (
              matchesStoreExperience(product, selectedExperience)
              && itemMatchesStoreType(product, next)
              && creatorFilterKey(product) === creatorFilter
            ));
            if (!creatorHasSelectedType) setCreatorFilter('all');
          }
        }} options={[{ value: 'all', label: 'All Formats' }, ...availableTypes.map(type => ({ value: type, label: type }))]} />
      </span>
    </label>}
    {beatFiltersVisible && <>
      <div className="store-filter-group">
        <span className="store-filter-label">BPM range</span>
        <div className="store-beat-range">
          <Ui44TextInput inputMode="numeric" value={beatBpmMin} onChange={event => setBeatBpmMin(event.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="40" aria-label="Minimum BPM" />
          <Ui44TextInput inputMode="numeric" value={beatBpmMax} onChange={event => setBeatBpmMax(event.target.value.replace(/\D/g, '').slice(0, 3))} placeholder="240" aria-label="Maximum BPM" />
        </div>
      </div>
      <label className="store-filter-group"><span className="store-filter-label">Key</span><Ui44SelectInput value={beatKey} onChange={event => setBeatKey(event.target.value)}><option value="all">Any key</option>{availableBeatKeys.map(value => <option key={value} value={value}>{value}</option>)}</Ui44SelectInput></label>
      <label className="store-filter-group"><span className="store-filter-label">Mood</span><Ui44SelectInput value={beatMood} onChange={event => setBeatMood(event.target.value)}><option value="all">Any mood</option>{availableBeatMoods.map(value => <option key={value} value={value}>{value}</option>)}</Ui44SelectInput></label>
      <label className="store-filter-group"><span className="store-filter-label">Instrument</span><Ui44SelectInput value={beatInstrument} onChange={event => setBeatInstrument(event.target.value)}><option value="all">Any instrument</option>{availableBeatInstruments.map(value => <option key={value} value={value}>{value}</option>)}</Ui44SelectInput></label>
      <label className="store-filter-group"><span className="store-filter-label">License</span><Ui44SelectInput value={beatTier} onChange={event => setBeatTier(event.target.value)}><option value="all">Any tier</option>{['basic','premium','trackout','exclusive'].map(value => <option key={value} value={value}>{value[0].toUpperCase() + value.slice(1)}</option>)}</Ui44SelectInput></label>
    </>}
    <label className="store-filter-group store-filter-group-inline">
      <span className="store-filter-select-row">
        <span className="os-icon os-icon-filter-creator" aria-hidden="true" />
        <StoreFilterSelect ariaLabel="Creator" value={effectiveCreatorFilter} active={effectiveCreatorFilter !== 'all'} onChange={setCreatorFilter} options={[{ value: 'all', label: 'All Creators' }, ...availableCreators.map(creator => ({ value: creator.id, label: creator.label }))]} />
      </span>
    </label>
  </>;

  const storeTools = (
    <div className="page-header-tools">
      {!frontDoor && category !== 'beats' && <label className="page-search-control ui44-composed-field ui44-composed-field-search">
        <span className="os-icon os-icon-search os-icon-sm" aria-hidden="true" />
        <Ui44TextInput surface="bare" value={query} onChange={event => setQuery(event.target.value)} placeholder={`Search ${surfaceName}`} aria-label={`Search ${surfaceName}`} />
      </label>}
      {showStoreFilter && <button
        type="button"
        data-filter-popover-trigger="true"
        aria-pressed={filterIsActive}
        className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button store-filter-desktop-trigger${filterIsActive ? ' page-filter-button-has-selection' : ''}`}
        aria-label={storeFilterLabel}
        title={storeFilterLabel}
        onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: storeFilterLabel } }))}
      ><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>}
      {showStoreFilter && !videoTab && <FilterPopover label={storeFilterLabel} active={hasActiveFacetFilters} hideTrigger popoverClassName="store-filter-popover">{storeFilterMenu}</FilterPopover>}
    </div>
  );

  const storeHeader = (
    <div className="store-browse-header">
      <HubHero title={pageTitle} actions={storeTools} />
    </div>
  );

  function browseCategory(filter: StoreFilter, nextSort: StoreSort = 'release-date') {
    setVideoTab(false);
    setActiveFilter(filter);
    setSortBy(nextSort);
    setTypeFilter('all');
    setCreatorFilter('all');
    setQuery('');
    if (frontDoor && category === 'all' && typeof window !== 'undefined') {
      const nextTab = filter === 'all'
        ? null
        : MOBILE_DISCOVER_CATEGORIES.find(item => item.filter === filter && item.category !== 'videos')?.category ?? null;
      const url = new URL(window.location.href);
      if (nextTab) url.searchParams.set('tab', nextTab);
      else url.searchParams.delete('tab');
      window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
      window.dispatchEvent(new PopStateEvent('popstate'));
    }
    document.querySelector<HTMLElement>('.app-main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function browseVideos() {
    setVideoTab(true);
    setActiveFilter('all');
    setQuery('');
    const url = new URL(window.location.href);
    url.searchParams.set('tab', 'videos');
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
    window.dispatchEvent(new PopStateEvent('popstate'));
    document.querySelector<HTMLElement>('.app-main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  useEffect(() => {
    if (!beatReviewSurfacesEnabled || !urlFilterReady || typeof window === 'undefined' || category !== 'music') return;
    const url = new URL(window.location.href);
    if (effectiveTypeFilter === 'all') url.searchParams.delete('type');
    else url.searchParams.set('type', effectiveTypeFilter.toLowerCase());
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`);
  }, [category, effectiveTypeFilter, urlFilterReady]);

  if (authLoading || loading) {
    return <RouteLoading label="Loading Discover" />;
  }

  const discoverOptions = mobile ? MOBILE_DISCOVER_CATEGORIES.filter(option => option.category !== 'games' && option.category !== 'books') : MOBILE_DISCOVER_CATEGORIES;
  function discoverOptionSelected(option: (typeof MOBILE_DISCOVER_CATEGORIES)[number]) {
    if (option.category === 'videos') return videoTab;
    if (videoTab) return false;
    return category === 'all'
      ? option.category === 'music'
          ? effectiveFilter === 'music' && !browsingBeats
          : effectiveFilter === option.filter
      : category === option.category;
  }
  const discoverTopbarTabs = discoverOptions.map(option => ({
    id: option.category,
    label: option.label,
    href: category === 'all' && frontDoor ? undefined : option.href,
    onClick: category === 'all' && frontDoor
      ? () => option.category === 'videos' ? browseVideos() : browseCategory(option.filter)
      : undefined,
    active: discoverOptionSelected(option),
    variant: 'section' as const,
  }));
  // Do not expose a partial Featured tab while Home is still showing its
  // loading state. Register the shared rail only after discovery is ready.
  const mobileDiscoverRail = !loading && !authLoading && !error ? (
    <SectionTabs ariaLabel="Discover categories" dockToTopbar toolbarSpacing topbarTabs={discoverTopbarTabs}>
      {discoverOptions.map(option => {
        const selected = discoverOptionSelected(option);
        if (option.category === 'videos' && (category !== 'all' || !frontDoor)) {
          return <SectionTab key={option.category} href={option.href} active={selected}>{option.label}</SectionTab>;
        }
        return category === 'all' ? (
          <SectionTab
            key={option.category}
            active={selected}
            onClick={() => option.category === 'videos' ? browseVideos() : browseCategory(option.filter)}
          >
            {option.label}
          </SectionTab>
        ) : (
          <SectionTab
            key={option.category}
            href={option.href}
            active={selected}
          >
            {option.label}
          </SectionTab>
        );
      })}
    </SectionTabs>
  ) : null;

  const storeOpening = (
    <div className={`store-discover-opening section-tab-page-opening${frontDoor ? ' store-front-door-opening' : ''}`}>
      {storeHeader}
      {(frontDoor || standalone) && <MobileBrowseTabs active={frontDoor ? 'featured' : category === 'music' ? 'music' : 'assets'} />}
      {!standalone && !(mobile && frontDoor) && mobileDiscoverRail}
    </div>
  );

  if (frontDoor && videoTab) {
    return <PageShell><main className="app-page store-app-page store-home-page">
      {storeOpening}
      <VideosBrowseApp onFilterActiveChange={setVideoFilterActive} />
    </main></PageShell>;
  }

  if (category === 'all') {
    const musicProducts = products.filter(product => getProductExperience(product) === 'music' && !isBeatProduct(product));
    const shelfProducts = (filter: StoreFilter) => products
      .filter(product => getProductExperience(product) === filter)
      .sort(comparePublicCatalogProducts)
      .slice(0, 8);
    const gameShelf = shelfProducts('interactive');
    const bookShelf = shelfProducts('book');
    const assetShelf = products.filter(product => matchesStoreExperience(product, 'asset')).sort(comparePublicCatalogProducts).slice(0, 8);
    const newReleaseProducts = latestReleasesExclusion === featuredProductId && latestReleases
      ? latestReleases : newestPublishedMusicPerCreator(musicProducts, featuredProductId);

    return (
      <PageShell>
        <main className={`app-page store-app-page${frontDoor ? ' store-home-page' : ''}`}>
          {storeOpening}
          {loading ? (
            <EmptyMessage status>Loading...</EmptyMessage>
          ) : error ? (
            <EmptyMessage>{error}</EmptyMessage>
          ) : visibleProducts.length === 0 ? (
            <EmptyMessage>{query ? 'No items match your search.' : 'No items match this filter.'}</EmptyMessage>
          ) : (
            <>
              {showProductGrid ? (
                <ProductGrid>
                  {visibleProducts.map(product => (
                    <ProductCard key={product.id} product={product} owned={ownedProductIds.has(product.id)} singleLineTitle={frontDoor} />
                  ))}
                </ProductGrid>
              ) : <>
                <div className="store-home-content">
                  {featuredProduct ? <DiscoverFeature product={featuredProduct} /> : null}
                  {mobile && artistShelves.map(({ creator, releases }) => {
                    const name = creator.display_name || creator.username || 'Creator';
                    return <HubSection key={creator.id} title={`New from ${name}`} action={<Ui44SectionArrow href={creatorHref(creator)} label={`View ${name}'s profile`} />}>
                      <ArtistReleaseShelf releases={releases} ownedProductIds={ownedProductIds} />
                    </HubSection>;
                  })}
                  {!mobile && (newReleaseProducts.length > 0 || latestReleasesError) && (
                    <HubSection title="New Releases" action={<Ui44SectionArrow label="Open Browse Music" onClick={() => browseCategory('music', 'release-date')} />}>
                      {latestReleasesError ? <div role="alert">
                        Could not load all creators’ latest releases.
                        <button type="button" className="os-button os-button-secondary" onClick={() => setLatestReleasesAttempt(value => value + 1)}>Try Again</button>
                      </div> : null}
                      <ProductGrid className="store-mobile-shelf">
                        {newReleaseProducts.map(product => (
                          <ProductCard key={product.id} product={product} owned={ownedProductIds.has(product.id)} singleLineTitle={frontDoor} />
                        ))}
                      </ProductGrid>
                    </HubSection>
                  )}
                  {!mobile && newCreators.length > 0 && <HubSection title="New Creators">
                    <CreatorCarousel creators={newCreators} preferredTabForCreator={id => preferredCreatorContentTab(id, products)} />
                  </HubSection>}
                  {!mobile && homeVideoPreviews.length > 0 && <HomeVideoShelf videos={homeVideoPreviews} onBrowse={browseVideos} />}
                  {!mobile && assetShelf.length > 0 && <HomeProductShelf title="Browse Assets" products={assetShelf} ownedProductIds={ownedProductIds} onBrowse={() => browseCategory('asset')} singleLineTitles={frontDoor} />}
                  {!mobile && bookShelf.length > 0 && <HomeProductShelf title="Browse Books" products={bookShelf} ownedProductIds={ownedProductIds} onBrowse={() => browseCategory('book')} singleLineTitles={frontDoor} />}
                  {!mobile && gameShelf.length > 0 && <HomeProductShelf title="Browse Games" products={gameShelf} ownedProductIds={ownedProductIds} onBrowse={() => browseCategory('interactive')} singleLineTitles={frontDoor} />}
                  {mobile && newCreators.length > 0 && <HubSection title="New Creators" action={<Ui44SectionArrow href="/creators" label="View New Creators" />}>
                    <CreatorCarousel creators={newCreators} preferredTabForCreator={id => preferredCreatorContentTab(id, products)} />
                  </HubSection>}
                </div>
              </>}
            </>
          )}
        </main>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <main className={`app-page store-app-page${standalone ? ' store-standalone-browse' : ''}`}>
        {storeOpening}
        {loading ? (
          <EmptyMessage status>Loading...</EmptyMessage>
        ) : error ? (
          <EmptyMessage>{error}</EmptyMessage>
        ) : visibleProducts.length === 0 ? (
          <EmptyMessage>{query ? 'No items match your search.' : effectiveFilter === 'all' ? copy.empty : `No ${STORE_FILTER_LABELS[effectiveFilter].toLowerCase()} match this view.`}</EmptyMessage>
        ) : (
          <ProductGrid>
            {visibleProducts.map(product => (
              <ProductCard key={product.id} product={product} owned={ownedProductIds.has(product.id)} />
            ))}
          </ProductGrid>
        )}
      </main>
    </PageShell>
  );
}

function DiscoverFeature({ product }: { product: Product }) {
  const imageUrl = product.hero_url || product.cover_url;
  return <Link href={`/store/item/${product.slug || product.id}`} className="discover-feature">
    <span className="discover-feature-art">
      {imageUrl ? <PublicArtwork src={imageUrl} alt="" sizes="(max-width: 768px) 100vw, (max-width: 1500px) 80vw, 1200px" loading="eager" fetchPriority="high" className="discover-feature-artwork" /> : null}
      <span className="discover-feature-shade" aria-hidden="true" />
    </span>
    <span className="discover-feature-copy">
      <span className="discover-feature-title">{product.title}</span>
      <span className="discover-feature-artist">{product.creators?.display_name || product.creator}</span>
    </span>
  </Link>;
}

function preferredCreatorContentTab(creatorId: string, products: Product[]) {
  const creatorProducts = products.filter(product => product.author_id === creatorId && product.status === 'published');
  if (creatorProducts.some(product => getProductExperience(product) === 'music' && !isBeatProduct(product))) return 'music';
  if (creatorProducts.some(isBeatProduct)) return 'beats';
  if (creatorProducts.some(product => getProductExperience(product) === 'book')) return 'books';
  if (creatorProducts.some(product => getProductExperience(product) === 'asset')) return 'sample-packs';
  if (creatorProducts.some(product => getProductExperience(product) === 'interactive')) return 'games';
  if (creatorProducts.some(product => getProductExperience(product) === 'physical')) return 'merch';
  return null;
}

function ArtistReleaseShelf({ releases, ownedProductIds }: { releases: Product[]; ownedProductIds: Set<string> }) {
  const shelfRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const shelf = shelfRef.current;
    if (!shelf) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const bounds = shelf.getBoundingClientRect();
      if (!bounds.width) return;
      let bottom = bounds.top;
      for (const card of shelf.querySelectorAll<HTMLElement>('.product-tile')) {
        const cardBounds = card.getBoundingClientRect();
        if (cardBounds.right <= bounds.left || cardBounds.left >= bounds.right) continue;
        const subtitle = card.querySelector('.ui44-catalog-subheadline');
        bottom = Math.max(bottom, subtitle?.getBoundingClientRect().bottom ?? cardBounds.bottom);
      }
      if (bottom > bounds.top) {
        const height = `${Math.ceil(bottom - bounds.top)}px`;
        if (shelf.style.getPropertyValue('--artist-shelf-height') !== height) {
          shelf.style.setProperty('--artist-shelf-height', height);
        }
      }
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(shelf);
    shelf.querySelectorAll('.product-tile').forEach(card => observer.observe(card));
    shelf.addEventListener('scroll', schedule, { passive: true });
    measure();
    return () => {
      observer.disconnect();
      shelf.removeEventListener('scroll', schedule);
      window.cancelAnimationFrame(frame);
    };
  }, [releases]);

  return <div ref={shelfRef} className="app-grid ui44-catalog-grid store-mobile-shelf artist-release-shelf">
    {releases.map(product => <ProductCard key={product.id} product={product} owned={ownedProductIds.has(product.id)} singleLineTitle />)}
  </div>;
}

function HomeVideoShelf({ videos, onBrowse }: { videos: HomeVideoPreview[]; onBrowse: () => void }) {
  return <HubSection title="Browse Videos" action={<Ui44SectionArrow label="Open Browse Videos" onClick={onBrowse} />}>
    <div className="home-video-shelf" aria-label="Browse Videos">
      {videos.map(video => <HomeVideoPreviewCard key={video.id} video={video} />)}
    </div>
  </HubSection>;
}

function HomeVideoPreviewCard({ video }: { video: HomeVideoPreview }) {
  return <VideoThumbnailPreviewCard video={video} className="home-video-preview-card" />;
}

function HomeProductShelf({ title, products, ownedProductIds, onBrowse, singleLineTitles }: {
  title: string;
  products: Product[];
  ownedProductIds: Set<string>;
  onBrowse: () => void;
  singleLineTitles: boolean;
}) {
  return <HubSection title={title} action={<Ui44SectionArrow label={`Open ${title}`} onClick={onBrowse} />}>
    <ProductGrid className="store-mobile-shelf">{products.map(product => <ProductCard key={product.id} product={product} owned={ownedProductIds.has(product.id)} singleLineTitle={singleLineTitles} subtitleOverride={homeShelfTypeLabel(product)} />)}</ProductGrid>
  </HubSection>;
}

function homeShelfTypeLabel(product: Product) {
  if (getProductExperience(product) === 'interactive') return 'Interactive Experience';
  const label = product.browse_type?.label?.trim() || product.item_type?.trim() || 'Item';
  if (/^sample packs?$/i.test(label)) return 'Sample Pack';
  if (/^instrumental$/i.test(label)) return 'Beat';
  return label;
}
