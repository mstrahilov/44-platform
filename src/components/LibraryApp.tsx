'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useContextMenu, type ContextMenuEntry } from '@/components/ContextMenu';
import { FilterPopover } from '@/components/FilterPopover';
import { OS44Button } from '@/components/OS44Button';
import { PageShell, HubHero, EmptyMessage, RouteLoading } from '@/components/Ui';
import { StoreFilterSelect } from '@/components/StoreFilterSelect';
import { useTopbarMobileTrailingAction } from '@/components/TopbarContext';
import { getProductExperience, productLibraryHref } from '@/lib/experience';
import { pinDockItem } from '@/lib/dockPreferences';
import type { Product } from '@/lib/products';
import { creatorHref } from '@/lib/platform';
import { useAuth } from '@/lib/useAuth';
import { useMobileViewport } from '@/lib/useMobileViewport';
import { isMobileCatalogItem, MOBILE_MUSIC_FORMATS, mobileMusicFormat, type MobileMusicFormat } from '@/lib/mobileCatalog';
import { hideLibraryItem, isSavedMusicContractMissing, listSavedMusicAlbums, listVisibleLibraryItems, type SavedMusicAlbum } from '@/lib/domain/library';
import { listPlaylists, type Playlist } from '@/lib/domain/playlists';
import { CATALOG_ARTWORK_SIZES, PublicArtwork } from '@/components/PublicArtwork';
import { PlaylistArtworkPlaceholder } from '@/components/PlaylistArtworkPlaceholder';

type LibraryFormat = 'all' | 'music' | 'book' | 'interactive' | 'asset' | 'playlist' | MobileMusicFormat;
type LibrarySort = 'recently-added' | 'release-date';

const FORMAT_LABELS: Record<Exclude<LibraryFormat, 'all'>, string> = {
  music: 'Music', book: 'Books', interactive: 'Games', asset: 'Assets', playlist: 'Playlist',
  Album: 'Album', Single: 'Single', Mixtape: 'Mixtape', EP: 'EP',
};

const LIBRARY_FILTER_STORAGE_KEY = '44os:library-filter';

function readSavedLibraryFilters() {
  if (typeof window === 'undefined') return null;
  try {
    const parsed = JSON.parse(window.sessionStorage.getItem(LIBRARY_FILTER_STORAGE_KEY) || 'null') as Partial<{
      formatFilter: LibraryFormat;
      creatorFilter: string;
      sortMode: LibrarySort;
    }> | null;
    if (!parsed) return null;
    return {
      formatFilter: ['all', 'music', 'book', 'interactive', 'asset', 'playlist', ...MOBILE_MUSIC_FORMATS].includes(parsed.formatFilter || '') ? parsed.formatFilter as LibraryFormat : 'all',
      creatorFilter: typeof parsed.creatorFilter === 'string' ? parsed.creatorFilter : 'all',
      sortMode: parsed.sortMode === 'release-date' ? 'release-date' as const : 'recently-added' as const,
    };
  } catch {
    return null;
  }
}

function isBeatProduct(product: Product) {
  return product.browse_type?.slug === 'beat' || product.capability_keys?.includes('beat_licensing') || Boolean(product.beat);
}

interface LibraryRow {
  id: string;
  item_id: string;
  acquisition_type: string;
  acquired_at: string;
  status: 'visible' | 'hidden' | 'archived';
  products: Product | null;
}

type LibraryEntry =
  | { kind: 'playlist'; date: string; playlist: Playlist }
  | { kind: 'item'; date: string; row: LibraryRow }
  | { kind: 'saved-album'; date: string; album: SavedMusicAlbum };

function creatorName(product: Pick<Product, 'creator' | 'creators'> | SavedMusicAlbum['product']) {
  return product.creators?.display_name || product.creator || '';
}

function matchesFormat(product: Product, format: LibraryFormat) {
  if (format === 'all') return true;
  if (format === 'playlist') return false;
  if (MOBILE_MUSIC_FORMATS.some(value => value === format)) return !isBeatProduct(product) && mobileMusicFormat(product) === format;
  const experience = getProductExperience(product);
  if (format === 'music') return experience === 'music' && !isBeatProduct(product);
  if (format === 'asset') return experience === 'asset' || isBeatProduct(product);
  return experience === format;
}

function matchesSavedAlbumFormat(album: SavedMusicAlbum, format: LibraryFormat) {
  return format === 'all' || format === 'music' || mobileMusicFormat(album.product) === format;
}

export default function LibraryApp() {
  const mobile = useMobileViewport();
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [initialFilters] = useState(readSavedLibraryFilters);
  const [rows, setRows] = useState<LibraryRow[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [savedAlbums, setSavedAlbums] = useState<SavedMusicAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [formatFilter, setFormatFilter] = useState<LibraryFormat>(initialFilters?.formatFilter || 'all');
  const [creatorFilter, setCreatorFilter] = useState(initialFilters?.creatorFilter || 'all');
  const [sortMode, setSortMode] = useState<LibrarySort>(initialFilters?.sortMode || 'recently-added');

  useEffect(() => {
    if (authLoading || !userId) return;
    let alive = true;
    async function load(activeUserId: string) {
      setLoading(true);
      setError('');
      try {
        const [data, playlistData, musicAlbums] = await Promise.all([
          listVisibleLibraryItems(activeUserId),
          listPlaylists(activeUserId),
          listSavedMusicAlbums(activeUserId).catch(musicError => {
            if (!isSavedMusicContractMissing(musicError)) throw musicError;
            return [];
          }),
        ]);
        if (!alive) return;
        setRows(data as LibraryRow[]);
        setPlaylists(playlistData);
        setSavedAlbums(musicAlbums);
      } catch (fetchError) {
        if (!alive) return;
        setError(fetchError instanceof Error ? fetchError.message : 'Could not load your Library.');
        setRows([]); setPlaylists([]); setSavedAlbums([]);
      }
      if (alive) { setLoadedUserId(activeUserId); setLoading(false); }
    }
    void load(userId);
    return () => { alive = false; };
  }, [authLoading, userId]);

  const collectionLoading = loading || loadedUserId !== userId;
  const rowProductIds = useMemo(() => new Set(rows.flatMap(row => row.products ? [row.products.id] : [])), [rows]);
  const availableFormats = useMemo<Array<Exclude<LibraryFormat, 'all'>>>(() => {
    if (mobile) return ['Album', 'Single', 'EP', 'playlist', 'Mixtape'] as const;
    const formats = new Set<Exclude<LibraryFormat, 'all'>>();
    for (const row of rows) {
      if (!row.products) continue;
      const experience = getProductExperience(row.products);
      if (experience === 'music' && !isBeatProduct(row.products)) formats.add('music');
      else if (experience === 'book') formats.add('book');
      else if (experience === 'interactive') formats.add('interactive');
      else if (experience === 'asset' || isBeatProduct(row.products)) formats.add('asset');
    }
    if (savedAlbums.some(album => !rowProductIds.has(album.item_id))) formats.add('music');
    if (playlists.length) formats.add('playlist');
    return [...formats];
  }, [mobile, playlists.length, rowProductIds, rows, savedAlbums]);
  const effectiveFormatFilter = formatFilter !== 'all' && !availableFormats.includes(formatFilter as Exclude<LibraryFormat, 'all'>) ? 'all' : formatFilter;
  const availableCreators = useMemo(() => {
    const creators = new Set<string>();
    rows.forEach(row => {
      if (row.products && (!mobile || (isMobileCatalogItem(row.products) && matchesFormat(row.products, effectiveFormatFilter)))) {
        const name = creatorName(row.products); if (name) creators.add(name);
      }
    });
    savedAlbums.forEach(album => {
      if (mobile && !matchesSavedAlbumFormat(album, effectiveFormatFilter)) return;
      const name = creatorName(album.product); if (name) creators.add(name);
    });
    return [...creators].sort((left, right) => left.localeCompare(right, undefined, { sensitivity: 'base' }));
  }, [effectiveFormatFilter, mobile, rows, savedAlbums]);
  const effectiveCreatorFilter = creatorFilter !== 'all' && !availableCreators.includes(creatorFilter) ? 'all' : creatorFilter;
  const visibleRows = useMemo(() => rows.filter(row => {
    const product = row.products;
    return Boolean(product) && (!mobile || isMobileCatalogItem(product!)) && matchesFormat(product!, effectiveFormatFilter) && (effectiveCreatorFilter === 'all' || creatorName(product!) === effectiveCreatorFilter);
  }), [effectiveCreatorFilter, effectiveFormatFilter, mobile, rows]);
  const libraryEntries = useMemo<LibraryEntry[]>(() => {
    const entries: LibraryEntry[] = [];
    if ((effectiveFormatFilter === 'all' || effectiveFormatFilter === 'playlist') && effectiveCreatorFilter === 'all') entries.push(...playlists.map(playlist => ({ kind: 'playlist' as const, date: playlist.updated_at, playlist })));
    entries.push(...visibleRows.map(row => ({ kind: 'item' as const, date: row.acquired_at ?? '', row })));
    entries.push(...savedAlbums.filter(album => matchesSavedAlbumFormat(album, effectiveFormatFilter) && !rowProductIds.has(album.item_id) && (effectiveCreatorFilter === 'all' || creatorName(album.product) === effectiveCreatorFilter)).map(album => ({ kind: 'saved-album' as const, date: album.saved_at, album })));
    return entries;
  }, [effectiveCreatorFilter, effectiveFormatFilter, playlists, rowProductIds, savedAlbums, visibleRows]);
  const activeFilters = effectiveFormatFilter !== 'all' || effectiveCreatorFilter !== 'all' || sortMode !== 'recently-added';
  const sortedEntries = useMemo(() => [...libraryEntries].sort((left, right) => {
    const leftFavorite = left.kind === 'playlist' && left.playlist.system_key === 'favorites';
    const rightFavorite = right.kind === 'playlist' && right.playlist.system_key === 'favorites';
    if (leftFavorite !== rightFavorite) return leftFavorite ? -1 : 1;
    if (sortMode === 'release-date') {
      const leftDate = left.kind === 'item' ? left.row.products?.release_date : left.kind === 'saved-album' ? left.album.product.release_date : null;
      const rightDate = right.kind === 'item' ? right.row.products?.release_date : right.kind === 'saved-album' ? right.album.product.release_date : null;
      if (leftDate && rightDate && leftDate !== rightDate) return rightDate.localeCompare(leftDate);
      if (leftDate && !rightDate) return -1;
      if (!leftDate && rightDate) return 1;
    }
    return right.date.localeCompare(left.date);
  }), [libraryEntries, sortMode]);

  useEffect(() => {
    if (collectionLoading) return;
    try {
      window.sessionStorage.setItem(LIBRARY_FILTER_STORAGE_KEY, JSON.stringify({ formatFilter: effectiveFormatFilter, creatorFilter: effectiveCreatorFilter, sortMode }));
    } catch {
      // Storage is optional; the in-memory filter still works when unavailable.
    }
  }, [collectionLoading, effectiveCreatorFilter, effectiveFormatFilter, sortMode]);

  const previousFilterKey = useRef<string | null>(null);
  useEffect(() => {
    if (collectionLoading) return;
    const filterKey = `${sortMode}:${effectiveFormatFilter}:${effectiveCreatorFilter}`;
    if (previousFilterKey.current !== null && previousFilterKey.current !== filterKey) {
      document.querySelector<HTMLElement>('.app-main-content')?.scrollTo({ top: 0, behavior: 'auto' });
    }
    previousFilterKey.current = filterKey;
  }, [collectionLoading, effectiveCreatorFilter, effectiveFormatFilter, sortMode]);

  const mobileFilterAction = useMemo(() => <button type="button" data-filter-popover-trigger="true" aria-pressed={activeFilters} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${activeFilters ? ' page-filter-button-has-selection' : ''}`} aria-label="Filter Library" title="Filter Library" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Library' } }))}><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>, [activeFilters]);
  useTopbarMobileTrailingAction(mobileFilterAction);
  useEffect(() => {
    window.dispatchEvent(new CustomEvent('44:library-filter-state', { detail: { active: activeFilters } }));
    return () => { window.dispatchEvent(new CustomEvent('44:library-filter-state', { detail: { active: false } })); };
  }, [activeFilters]);

  if (authLoading) return <RouteLoading label="Loading Library" />;
  if (!user) return <PageShell><main className="app-page"><HubHero title="Library" /><EmptyMessage>Log in to save items to your Library.</EmptyMessage><div className="ui44-centered-action"><OS44Button href="/login">Log In</OS44Button></div></main></PageShell>;
  if (collectionLoading) return <RouteLoading label="Loading Library" />;

  async function removeLibraryRow(row: LibraryRow) {
    if (!user) return;
    try { await hideLibraryItem(user.id, row.id); } catch (removeError) { setError(removeError instanceof Error ? removeError.message : 'Could not update your Library.'); return; }
    setRows(current => current.filter(item => item.id !== row.id));
  }

  const libraryFilterMenu = () => <>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-sort" aria-hidden="true" /><StoreFilterSelect ariaLabel="Sort by" value={sortMode} active={sortMode !== 'recently-added'} onChange={next => setSortMode(next as LibrarySort)} options={[{ value: 'recently-added', label: 'Recently Added' }, { value: 'release-date', label: 'Release Date' }]} /></span></label>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-format" aria-hidden="true" /><StoreFilterSelect ariaLabel="Format" value={effectiveFormatFilter} active={effectiveFormatFilter !== 'all'} onChange={next => {
      const nextFormat = next as LibraryFormat;
      setFormatFilter(nextFormat);
      if (creatorFilter !== 'all' && nextFormat !== 'all') {
        const creatorHasSelectedFormat = rows.some(row => row.products && creatorName(row.products) === creatorFilter && matchesFormat(row.products, nextFormat))
          || (savedAlbums.some(album => matchesSavedAlbumFormat(album, nextFormat) && creatorName(album.product) === creatorFilter));
        if (!creatorHasSelectedFormat) setCreatorFilter('all');
      }
    }} options={[{ value: 'all', label: 'All Formats' }, ...availableFormats.map(format => ({ value: format, label: FORMAT_LABELS[format] }))]} /></span></label>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-creator" aria-hidden="true" /><StoreFilterSelect ariaLabel="Creator" value={effectiveCreatorFilter} active={effectiveCreatorFilter !== 'all'} onChange={setCreatorFilter} options={[{ value: 'all', label: 'All Creators' }, ...availableCreators.map(creator => ({ value: creator, label: creator }))]} /></span></label>
  </>;

  return <PageShell><main className="app-page library-app-page"><div className="library-opening"><HubHero title="Library" /></div><FilterPopover label="Filter Library" active={activeFilters} hideTrigger popoverClassName="library-filter-popover">{libraryFilterMenu}</FilterPopover>{error ? <EmptyMessage>{error}</EmptyMessage> : !sortedEntries.length ? <EmptyMessage>Your library is empty.</EmptyMessage> : <div className="library-item-groups"><div className="app-grid ui44-catalog-grid">{sortedEntries.map(entry => entry.kind === 'playlist' ? <LibraryPlaylistCard key={`playlist-${entry.playlist.id}`} playlist={entry.playlist} /> : entry.kind === 'saved-album' ? <SavedMusicAlbumCard key={`saved-${entry.album.item_id}`} product={entry.album.product} /> : <LibraryCard key={entry.row.id} row={entry.row} onRemove={removeLibraryRow} />)}</div></div>}</main></PageShell>;
}

function SavedMusicAlbumCard({ product }: { product: SavedMusicAlbum['product'] }) {
  const artwork = product.cover_url || product.hero_url;
  return <Link className="product-tile ui44-catalog-card" href={`/library/music/${product.id}`}><span className="product-tile-art product-tile-art-square ui44-catalog-art">{artwork ? <PublicArtwork src={artwork} alt="" sizes={CATALOG_ARTWORK_SIZES} /> : null}</span><span className="product-tile-info ui44-catalog-copy"><span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{product.title}</span><span className="product-tile-subtitle ui44-catalog-subheadline">{product.creators?.display_name || product.creator}</span></span></Link>;
}

function LibraryPlaylistCard({ playlist }: { playlist: Playlist }) {
  const artwork = playlist.cover_url;
  return <Link className="product-tile ui44-catalog-card library-playlist-card" href={`/library/playlists/${playlist.id}`}>
    <span className="product-tile-art product-tile-art-square ui44-catalog-art library-playlist-art">
      {artwork ? <PublicArtwork src={artwork} alt="" sizes={CATALOG_ARTWORK_SIZES} /> : <PlaylistArtworkPlaceholder favorites={playlist.system_key === 'favorites'} />}
    </span>
    <span className="product-tile-info ui44-catalog-copy">
      <span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{playlist.title}</span>
      <span className="product-tile-subtitle ui44-catalog-subheadline">Playlist</span>
    </span>
  </Link>;
}

function LibraryCard({ row, onRemove }: { row: LibraryRow; onRemove: (row: LibraryRow) => void }) {
  const { openContextMenu } = useContextMenu();
  const product = row.products!;
  const image = product.cover_url || product.hero_url;
  const itemCreatorName = creatorName(product) || '44 Creator';
  const href = productLibraryHref(product, row.id);
  const experience = getProductExperience(product);
  const label = getLibraryItemLabel(product);
  const creatorLink = creatorHref(product.creators ?? product.creator);
  const entries: ContextMenuEntry[] = [
    { id: 'open', label: `Open ${label}`, href },
    { id: 'creator', label: 'View Creator', href: creatorLink },
    { id: 'pin', label: 'Pin to Sidebar', onSelect: () => pinDockItem({ id: `library:${row.id}`, label: product.title, href, iconClass: getDockIconForProduct(product), kind: experience === 'music' ? 'music' : experience === 'book' ? 'book' : experience === 'asset' ? 'asset' : 'item', imageUrl: image ?? null }) },
    { id: 'pin-creator', label: 'Pin Creator to Sidebar', onSelect: () => pinDockItem({ id: `profile:${product.creators?.id ?? creatorLink}`, label: itemCreatorName, href: creatorLink, iconClass: 'os-icon-user', kind: 'profile', imageUrl: product.creators?.avatar_url ?? null }) },
    { kind: 'divider', id: 'divider-1' }, { id: 'remove', label: 'Remove From Library', danger: true, onSelect: () => onRemove(row) },
  ];
  return <Link className="product-tile ui44-catalog-card" href={href} onContextMenu={event => openContextMenu(event, entries)}><span className="product-tile-art product-tile-art-square ui44-catalog-art">{image && <PublicArtwork src={image} alt="" sizes={CATALOG_ARTWORK_SIZES} />}</span><span className="product-tile-info ui44-catalog-copy"><span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{product.title}</span><span className="product-tile-subtitle ui44-catalog-subheadline">{itemCreatorName}</span></span></Link>;
}

function getLibraryItemLabel(product: Product) {
  const experience = getProductExperience(product);
  if (experience === 'music') return 'Release';
  if (experience === 'book') return 'Book';
  if (experience === 'asset') return isBeatProduct(product) ? 'Beat' : product.browse_type?.label || (product.item_type.toLowerCase().includes('sample') ? 'Sample Pack' : 'Asset');
  if (experience === 'interactive') return 'Game';
  return 'Item';
}

function getDockIconForProduct(product: Product) {
  const experience = getProductExperience(product);
  if (experience === 'music') return 'os-icon-music';
  if (experience === 'book') return 'os-icon-books';
  if (experience === 'asset') return 'os-icon-assets';
  if (experience === 'interactive') return 'os-icon-games';
  return 'os-icon-home';
}
