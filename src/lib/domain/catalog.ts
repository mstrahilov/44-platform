import type { Database } from '@/lib/database.types';
import { newestPublishedMusicPerCreator, type Product } from '@/lib/products';
import type { CommunityCatalogItem } from '@/lib/communityV11';
import { supabase } from '@/lib/supabase';
import { isMissingColumnError } from '@/lib/schemaCompat';
import { beatReviewSurfacesEnabled, loadBeatCatalogSummaries } from '@/lib/domain/beats';
import { hydratePaidSalesStatus } from '@/lib/domain/paidSalesStatus';
import { localMaskPreviewEnabled, localMaskProduct } from '@/lib/localMaskPreview';

export type PlayableTrack = Pick<
  Database['public']['Tables']['tracks']['Row'],
  'id' | 'title' | 'number' | 'duration_seconds' | 'audio_url'
> & { collaborator_ids?: string[] | null };

export type DiscoveryCreator = Pick<
  Database['public']['Tables']['profiles']['Row'],
  'id' | 'slug' | 'username' | 'display_name' | 'avatar_url' | 'bio' | 'created_at'
>;

function isVisibleDiscoveryCreator(profile: DiscoveryCreator) {
  const reserved = new Set(['44', '44os', 'fortyfour', 'fortyfouros']);
  return Boolean(profile.avatar_url?.trim()) && [profile.slug, profile.username, profile.display_name]
    .every(value => !reserved.has((value ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')));
}

async function listDiscoveryCreators(): Promise<DiscoveryCreator[]> {
  const creators = new Map<string, DiscoveryCreator>();
  const pageSize = 200;
  let cursor: { created_at: string; id: string } | null = null;
  while (true) {
    let query = supabase.from('profiles')
      .select('id,slug,username,display_name,avatar_url,bio,created_at')
      .in('role', ['creator', 'admin']).eq('is_published', true)
      .is('deletion_requested_at', null).not('avatar_url', 'is', null)
      .order('created_at', { ascending: false }).order('id', { ascending: true }).limit(pageSize);
    if (cursor) query = query.or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.gt.${cursor.id})`);
    const result = await query;
    if (result.error) throw result.error;
    const rows = (result.data ?? []) as DiscoveryCreator[];
    for (const profile of rows) {
      if (isVisibleDiscoveryCreator(profile)) creators.set(profile.id, profile);
    }
    if (rows.length < pageSize) break;
    const last = rows[rows.length - 1];
    cursor = { created_at: last.created_at, id: last.id };
  }
  return [...creators.values()];
}

export function listNewDiscoveryCreators() {
  return listDiscoveryCreators();
}

export function listAllDiscoveryCreators() {
  return listDiscoveryCreators();
}

export async function listLatestMusicReleasesByCreator(excludedItemId?: string | null) {
  const pageSize = 200;
  const latestByCreator = new Map<string, Product>();
  let cursor: { created_at: string; id: string } | null = null;
  while (true) {
    let query = supabase.from('catalog_items')
      .select('id,author_id,slug,title,creator,item_type,cover_url,hero_url,experience_type,fulfillment_type,status,price_cents,is_free,download_purchase_enabled,year,release_date,created_at,creators:profiles!author_id(id,username,slug,display_name,avatar_url)')
      .eq('status', 'published').eq('experience_type', 'music')
      .order('created_at', { ascending: false }).order('id', { ascending: true }).limit(pageSize);
    if (excludedItemId) query = query.neq('id', excludedItemId);
    if (cursor) query = query.or(`created_at.lt.${cursor.created_at},and(created_at.eq.${cursor.created_at},id.gt.${cursor.id})`);
    const result = await query;
    if (result.error) throw result.error;
    const rows = (result.data ?? []) as Product[];
    for (const release of rows) {
      const creatorKey = release.author_id || release.creators?.id || release.creator.trim().toLocaleLowerCase();
      if (!latestByCreator.has(creatorKey)) latestByCreator.set(creatorKey, release);
    }
    if (rows.length < pageSize) break;
    const last = rows[rows.length - 1];
    cursor = { created_at: last.created_at, id: last.id };
  }
  return newestPublishedMusicPerCreator([...latestByCreator.values()], excludedItemId);
}

export async function listHomeFeaturedItemIds(): Promise<string[]> {
  const result = await supabase.rpc('list_home_featured_item_ids');
  if (result.error) return [];
  return (result.data ?? [])
    .sort((a, b) => a.slot_position - b.slot_position)
    .map(entry => entry.item_id);
}

export async function listCommunityReferenceItems(limit = 120): Promise<CommunityCatalogItem[]> {
  const result = await supabase
    .from('catalog_items')
    .select('id,title,slug,creator,item_type,cover_url,hero_url,creators:profiles!author_id(display_name)')
    .eq('status', 'published')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (result.error) throw result.error;
  return result.data ?? [];
}

const DISCOVERY_ITEM_SELECT = 'id,author_id,slug,title,creator,item_type,short_description,long_description,price_cents,is_free,featured,tags,cover_url,hero_url,experience_type,fulfillment_type,download_purchase_enabled,status,year,release_date,sort_order,created_at,creators:profiles!author_id(id,slug,username,display_name,avatar_url,country_code,display_currency,home_country_code,home_currency)';

export type ArtistDiscoveryShelf = { creator: NonNullable<Product['creators']>; releases: Product[]; count: number };

export async function listArtistDiscoveryShelves(excludedItemId?: string | null): Promise<ArtistDiscoveryShelf[]> {
  const items: Product[] = [];
  const pageSize = 200;
  for (let offset = 0; ; offset += pageSize) {
    const { data, error } = await supabase.from('catalog_items').select(DISCOVERY_ITEM_SELECT)
      .eq('status', 'published').eq('experience_type', 'music')
      .order('id', { ascending: true }).range(offset, offset + pageSize - 1);
    if (error) throw error;
    const page = (data ?? []) as Product[];
    items.push(...page);
    if (page.length < pageSize) break;
  }

  const groups = new Map<string, ArtistDiscoveryShelf & { latestReleaseTime: number }>();
  const reserved = new Set(['44', '44os', 'fortyfour', 'fortyfouros']);
  const uploadTime = (item: Product) => Date.parse(item.created_at) || 0;
  const releaseTime = (item: Product) => item.release_date ? Date.parse(item.release_date) || uploadTime(item) : uploadTime(item);
  for (const item of items) {
    const creator = item.creators;
    if (!creator || item.item_type.trim().toLowerCase() === 'beat') continue;
    if ([creator.slug, creator.username, creator.display_name].some(value => reserved.has((value ?? '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '')))) continue;
    const group = groups.get(creator.id) ?? { creator, releases: [], count: 0, latestReleaseTime: 0 };
    // The featured release still determines its artist's shelf position.
    group.latestReleaseTime = Math.max(group.latestReleaseTime, releaseTime(item));
    if (item.id !== excludedItemId) {
      group.releases.push(item);
      group.count++;
    }
    groups.set(creator.id, group);
  }
  return [...groups.values()].filter(group => group.releases.length > 0)
    .sort((a, b) => b.latestReleaseTime - a.latestReleaseTime
    || (a.creator.display_name || a.creator.username || '').localeCompare(b.creator.display_name || b.creator.username || '')).map(group => ({
    ...group,
    releases: group.releases.sort((a, b) => releaseTime(b) - releaseTime(a) || uploadTime(b) - uploadTime(a) || a.id.localeCompare(b.id)).slice(0, 10),
  }));
}

const DISCOVERY_CACHE_TTL_MS = 15_000;
let discoveryCache: {
  ownerId: string | null;
  limit: number;
  expiresAt: number;
  request: Promise<Product[]>;
} | null = null;

export function loadStoreDiscoveryCatalog(limit = 200, reviewOwnerId: string | null = null): Promise<Product[]> {
  if (typeof window === 'undefined') return fetchStoreDiscoveryCatalog(limit, reviewOwnerId);
  if (
    discoveryCache?.ownerId === reviewOwnerId
    && discoveryCache.limit === limit
    && discoveryCache.expiresAt > Date.now()
  ) {
    return discoveryCache.request;
  }
  // The draft review rows belong to a single viewer. Keep one scoped entry in
  // this tab, and let concurrent category loads share its pending request.
  const request = fetchStoreDiscoveryCatalog(limit, reviewOwnerId).then(items => {
    if (discoveryCache?.request === request) discoveryCache.expiresAt = Date.now() + DISCOVERY_CACHE_TTL_MS;
    return items;
  }).catch(error => {
    if (discoveryCache?.request === request) discoveryCache = null;
    throw error;
  });
  discoveryCache = { ownerId: reviewOwnerId, limit, expiresAt: Date.now() + DISCOVERY_CACHE_TTL_MS, request };
  return request;
}

async function fetchStoreDiscoveryCatalog(limit: number, reviewOwnerId: string | null) {
  const [itemResult, reviewDraftResult] = await Promise.all([
    supabase
      .from('catalog_items')
      .select(DISCOVERY_ITEM_SELECT)
      .eq('status', 'published')
      .order('created_at', { ascending: false })
      .limit(limit),
    beatReviewSurfacesEnabled && reviewOwnerId
      ? supabase
      .from('catalog_items')
      .select(DISCOVERY_ITEM_SELECT)
      .eq('author_id', reviewOwnerId)
      .neq('status', 'archived')
      .order('created_at', { ascending: false })
      .limit(limit)
      : Promise.resolve({ data: [], error: null }),
  ]);
  const itemError = reviewDraftResult.error || itemResult.error;
  if (itemError) throw itemError;

  const publicItems = (itemResult.data ?? []) as Product[];
  const reviewItems = (reviewDraftResult.data ?? []) as Product[];
  const itemIds = [...new Set([...publicItems, ...reviewItems].map(item => item.id))];
  const [assignments, paidProducts, beatSummaries] = await Promise.all([
    itemIds.length > 0 ? Promise.all([
      supabase.from('item_capabilities').select('item_id,capability_key').in('item_id', itemIds),
      supabase.from('item_type_assignments').select('item_id,item_types(id,category_id,label,slug,sort_order)').in('item_id', itemIds).eq('item_types.is_active', true),
      supabase.from('item_tag_assignments').select('item_id,item_tags(id,category_id,item_type_id,label,slug,sort_order)').in('item_id', itemIds).eq('item_tags.is_active', true),
    ])
    : [
      { data: [], error: null },
      { data: [], error: null },
      { data: [], error: null },
    ] as const,
    hydratePaidSalesStatus([...publicItems, ...reviewItems]),
    loadBeatCatalogSummaries(itemIds),
  ]);
  const [capabilityResult, typeAssignmentResult, tagAssignmentResult] = assignments;
  const assignmentError = capabilityResult.error || typeAssignmentResult.error || tagAssignmentResult.error;
  if (assignmentError) throw assignmentError;

  const capabilitiesByItem = new Map<string, string[]>();
  (capabilityResult.data ?? []).forEach(row => {
    capabilitiesByItem.set(row.item_id, [...(capabilitiesByItem.get(row.item_id) ?? []), row.capability_key]);
  });
  const typeByItem = new Map<string, Product['browse_type']>();
  const tagsByItem = new Map<string, Product['browse_tags']>();
  (typeAssignmentResult.data ?? []).forEach(row => typeByItem.set(row.item_id, row.item_types));
  (tagAssignmentResult.data ?? []).forEach(row => {
    const tag = row.item_tags;
    if (tag) tagsByItem.set(row.item_id, [...(tagsByItem.get(row.item_id) ?? []), tag]);
  });
  const publicItemIds = new Set(publicItems.map(item => item.id));
  const paidProductsById = new Map(paidProducts.map(item => [item.id, item]));
  const reviewBeatItems = reviewItems.filter(item => {
    const type = typeByItem.get(item.id);
    return !publicItemIds.has(item.id) && type?.slug === 'beat';
  });
  const hydrated = [...publicItems, ...reviewBeatItems].map(item => ({
    ...item,
    ...paidProductsById.get(item.id),
    capability_keys: capabilitiesByItem.get(item.id) ?? [],
    browse_type: typeByItem.get(item.id) ?? null,
    browse_tags: tagsByItem.get(item.id) ?? [],
    beat: beatSummaries.get(item.id),
  }));
  return localMaskPreviewEnabled && !hydrated.some(item => item.id === localMaskProduct.id)
    ? [...hydrated, localMaskProduct]
    : hydrated;
}

export async function listPlayableItemTracks(itemId: string) {
  const result = await supabase
    .from('tracks')
    .select('id,title,number,duration_seconds,audio_url,collaborator_ids')
    .eq('item_id', itemId)
    .order('number');

  if (isMissingColumnError(result.error)) {
    const legacy = await supabase.from('tracks').select('id,title,number,duration_seconds,audio_url').eq('item_id', itemId).order('number');
    if (legacy.error) throw legacy.error;
    return (legacy.data ?? []) as PlayableTrack[];
  }

  if (result.error) throw result.error;
  return (result.data ?? []) as PlayableTrack[];
}
