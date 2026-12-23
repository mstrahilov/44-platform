import type { LibraryItemRow, SavedMusicTrack } from '@/lib/domain/library';
import type { Playlist } from '@/lib/domain/playlists';
import { getProductExperience, productLibraryHref } from '@/lib/experience';

export type LibrarySearchCollection = {
  items: LibraryItemRow[];
  tracks: SavedMusicTrack[] | null;
  playlists: Playlist[];
};

export type LibrarySearchResult = {
  id: string;
  title: string;
  detail: string;
  href: string;
  image?: string | null;
  shape?: 'portrait' | 'square';
  isSystemFavorites?: boolean;
};

const CATEGORIES = [
  { id: 'music', title: 'Music', experience: 'music' },
  { id: 'books', title: 'Books', experience: 'book' },
  { id: 'assets', title: 'Assets', experience: 'asset' },
  { id: 'games', title: 'Games', experience: 'interactive' },
] as const;

export function searchLibraryCollection(collection: LibrarySearchCollection, query: string) {
  const q = query.trim().toLocaleLowerCase();
  if (!q) return [];
  const matches = (...values: Array<string | null | undefined>) => values.filter(Boolean).join(' ').toLocaleLowerCase().includes(q);
  const albums = new Map<string, LibrarySearchResult>();
  const groups = CATEGORIES.map(category => ({ ...category, results: [] as LibrarySearchResult[] }));
  const visibleItems = collection.items.filter(item => item.status !== 'hidden' && item.status !== 'archived');
  const itemsByProduct = new Map(visibleItems.flatMap(item => item.products ? [[item.products.id, item] as const] : []));

  for (const item of visibleItems) {
    const product = item.products;
    if (!product || !matches(product.title, product.creator, product.creators?.display_name, product.item_type)) continue;
    const experience = getProductExperience(product);
    const result: LibrarySearchResult = {
      id: item.id, title: product.title, detail: product.creators?.display_name || product.creator,
      href: productLibraryHref(product, item.id), image: product.cover_url || product.hero_url,
      shape: experience === 'book' ? 'portrait' : 'square',
    };
    if (experience === 'music') albums.set(product.id, result);
    else groups.find(group => group.experience === experience)?.results.push(result);
  }
  for (const track of collection.tracks ?? []) {
    const product = track.product;
    if (!matches(track.title, product.title, product.creator, product.creators?.display_name) || albums.has(product.id)) continue;
    const entry = itemsByProduct.get(product.id);
    albums.set(product.id, {
      id: entry?.id ?? product.id, title: product.title,
      detail: product.creators?.display_name || product.creator,
      href: entry ? productLibraryHref(product, entry.id) : `/library/music/${product.id}`,
      image: product.cover_url || product.hero_url,
    });
  }
  groups[0].results = [...albums.values()];
  const playlistResults: LibrarySearchResult[] = collection.playlists.filter(playlist => matches(playlist.title)).map(playlist => ({
    id: playlist.id, title: playlist.title, detail: 'Playlist',
    href: `/library/playlists/${playlist.id}`, image: playlist.artwork_url,
    isSystemFavorites: playlist.system_key === 'favorites',
  }));
  return [...groups, { id: 'playlists', title: 'Playlists', results: playlistResults }]
    .filter(group => group.results.length > 0);
}
