'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { useContextMenu, type ContextMenuEntry } from '@/components/ContextMenu';
import { FilterPopover } from '@/components/FilterPopover';
import { OS44Button } from '@/components/OS44Button';
import { PageShell, HubHero, EmptyMessage, RouteLoading } from '@/components/Ui';
import { Ui44SelectInput } from '@/components/ui44/Inputs';
import { useTopbarMobileTrailingAction } from '@/components/TopbarContext';
import { getProductExperience, productLibraryHref } from '@/lib/experience';
import { pinDockItem } from '@/lib/dockPreferences';
import type { Product } from '@/lib/products';
import { creatorHref } from '@/lib/platform';
import { useAuth } from '@/lib/useAuth';
import { hideLibraryItem, isSavedMusicContractMissing, listSavedMusicAlbums, listVisibleLibraryItems, type SavedMusicAlbum } from '@/lib/domain/library';
import { listPlaylists, type Playlist } from '@/lib/domain/playlists';
import { CATALOG_ARTWORK_SIZES, PublicArtwork } from '@/components/PublicArtwork';

type LibraryFormat = 'all' | 'music' | 'book' | 'interactive' | 'asset';
type LibrarySort = 'recently-added' | 'release-date';

const FORMAT_LABELS: Record<Exclude<LibraryFormat, 'all'>, string> = {
  music: 'Music', book: 'Books', interactive: 'Games', asset: 'Assets',
};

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
  const experience = getProductExperience(product);
  if (format === 'music') return experience === 'music' && !isBeatProduct(product);
  if (format === 'asset') return experience === 'asset' || isBeatProduct(product);
  return experience === format;
}

export default function LibraryApp() {
  const { user, loading: authLoading } = useAuth();
  const userId = user?.id;
  const [rows, setRows] = useState<LibraryRow[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [savedAlbums, setSavedAlbums] = useState<SavedMusicAlbum[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadedUserId, setLoadedUserId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [formatFilter, setFormatFilter] = useState<LibraryFormat>('all');
  const [creatorFilter, setCreatorFilter] = useState('all');
  const [sortMode, setSortMode] = useState<LibrarySort>('recently-added');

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
  const availableFormats = useMemo(() => {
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
    return [...formats];
  }, [rowProductIds, rows, savedAlbums]);
  const availableCreators = useMemo(() => {
    const creators = new Set<string>();
    rows.forEach(row => { if (row.products) { const name = creatorName(row.products); if (name) creators.add(name); } });
    savedAlbums.forEach(album => { const name = creatorName(album.product); if (name) creators.add(name); });
    return [...creators].sort((left, right) => left.localeCompare(right, undefined, { sensitivity: 'base' }));
  }, [rows, savedAlbums]);
  const visibleRows = useMemo(() => rows.filter(row => {
    const product = row.products;
    return Boolean(product) && matchesFormat(product!, formatFilter) && (creatorFilter === 'all' || creatorName(product!) === creatorFilter);
  }), [creatorFilter, formatFilter, rows]);
  const libraryEntries = useMemo<LibraryEntry[]>(() => {
    const entries: LibraryEntry[] = [];
    if (formatFilter === 'all' && creatorFilter === 'all') entries.push(...playlists.map(playlist => ({ kind: 'playlist' as const, date: playlist.updated_at, playlist })));
    entries.push(...visibleRows.map(row => ({ kind: 'item' as const, date: row.acquired_at ?? '', row })));
    if (formatFilter === 'all' || formatFilter === 'music') entries.push(...savedAlbums.filter(album => !rowProductIds.has(album.item_id) && (creatorFilter === 'all' || creatorName(album.product) === creatorFilter)).map(album => ({ kind: 'saved-album' as const, date: album.saved_at, album })));
    return entries;
  }, [creatorFilter, formatFilter, playlists, rowProductIds, savedAlbums, visibleRows]);
  const releaseDateAvailable = libraryEntries.some(entry => entry.kind !== 'playlist' && (entry.kind === 'item' ? entry.row.products?.release_date : entry.album.product.release_date));
  const activeFilters = formatFilter !== 'all' || creatorFilter !== 'all' || sortMode !== 'recently-added';
  const sortedEntries = useMemo(() => [...libraryEntries].sort((left, right) => {
    if (sortMode === 'release-date') {
      const leftDate = left.kind === 'item' ? left.row.products?.release_date : left.kind === 'saved-album' ? left.album.product.release_date : null;
      const rightDate = right.kind === 'item' ? right.row.products?.release_date : right.kind === 'saved-album' ? right.album.product.release_date : null;
      if (leftDate && rightDate && leftDate !== rightDate) return rightDate.localeCompare(leftDate);
      if (leftDate && !rightDate) return -1;
      if (!leftDate && rightDate) return 1;
    }
    return right.date.localeCompare(left.date);
  }), [libraryEntries, sortMode]);

  const mobileFilterAction = useMemo(() => <button type="button" data-filter-popover-trigger="true" aria-pressed={activeFilters} className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${activeFilters ? ' ui44-symbol-button-active page-filter-button-active' : ''}`} aria-label="Filter Library" title="Filter Library" onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Library' } }))}><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>, [activeFilters]);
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

  const libraryFilterMenu = ({ close }: { close: () => void }) => <>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-sort" aria-hidden="true" /><Ui44SelectInput aria-label="Sort by" value={sortMode} onChange={event => setSortMode(event.target.value as LibrarySort)}><option value="recently-added">Recently Added</option>{releaseDateAvailable ? <option value="release-date">Release Date</option> : null}</Ui44SelectInput></span></label>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-format" aria-hidden="true" /><Ui44SelectInput aria-label="Format" value={formatFilter} onChange={event => { setFormatFilter(event.target.value as LibraryFormat); setCreatorFilter('all'); }}><option value="all">All Formats</option>{availableFormats.map(format => <option key={format} value={format}>{FORMAT_LABELS[format]}</option>)}</Ui44SelectInput></span></label>
    <label className="store-filter-group store-filter-group-inline"><span className="store-filter-select-row"><span className="os-icon os-icon-filter-creator" aria-hidden="true" /><Ui44SelectInput aria-label="Creator" value={creatorFilter} onChange={event => setCreatorFilter(event.target.value)}><option value="all">Any Creator</option>{availableCreators.map(creator => <option key={creator} value={creator}>{creator}</option>)}</Ui44SelectInput></span></label>
    {activeFilters ? <button type="button" className="ui44-paper-menu-item page-filter-option" onClick={() => { setSortMode('recently-added'); setFormatFilter('all'); setCreatorFilter('all'); close(); }}><span className="store-clear-filters">Clear filters</span></button> : null}
  </>;

  return <PageShell><main className="app-page library-app-page"><div className="library-opening"><HubHero title="Library" /></div><FilterPopover label="Filter Library" active={activeFilters} hideTrigger popoverClassName="library-filter-popover">{libraryFilterMenu}</FilterPopover>{error ? <EmptyMessage>{error}</EmptyMessage> : !sortedEntries.length ? <EmptyMessage>Your library is empty.</EmptyMessage> : <div className="library-item-groups"><div className="app-grid ui44-catalog-grid">{sortedEntries.map(entry => entry.kind === 'playlist' ? <LibraryPlaylistCard key={`playlist-${entry.playlist.id}`} playlist={entry.playlist} /> : entry.kind === 'saved-album' ? <SavedMusicAlbumCard key={`saved-${entry.album.item_id}`} product={entry.album.product} /> : <LibraryCard key={entry.row.id} row={entry.row} onRemove={removeLibraryRow} />)}</div></div>}</main></PageShell>;
}

function SavedMusicAlbumCard({ product }: { product: SavedMusicAlbum['product'] }) {
  const artwork = product.cover_url || product.hero_url;
  return <Link className="product-tile ui44-catalog-card" href={`/library/music/${product.id}`}><span className="product-tile-art product-tile-art-square ui44-catalog-art">{artwork ? <PublicArtwork src={artwork} alt="" sizes={CATALOG_ARTWORK_SIZES} /> : null}</span><span className="product-tile-info ui44-catalog-copy"><span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{product.title}</span><span className="product-tile-subtitle ui44-catalog-subheadline">{product.creators?.display_name || product.creator}</span></span></Link>;
}

function LibraryPlaylistCard({ playlist }: { playlist: Playlist }) {
  const artwork = playlist.artwork_url || playlist.cover_url;
  return <Link className="product-tile ui44-catalog-card library-playlist-card" href={`/library/playlists/${playlist.id}`}><span className="product-tile-art product-tile-art-square ui44-catalog-art library-playlist-art">{artwork ? <PublicArtwork src={artwork} alt="" sizes={CATALOG_ARTWORK_SIZES} /> : null}</span><span className="product-tile-info ui44-catalog-copy"><span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{playlist.title}</span><span className="product-tile-subtitle ui44-catalog-subheadline">Playlist</span></span></Link>;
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
