import { isV1AchievementCode } from '@/lib/achievementCatalog';
import type { Database } from '@/lib/database.types';
import { getProductExperience } from '@/lib/experience';
import { comparePublicCatalogProducts, type Product } from '@/lib/products';
import type { ProductAchievement, Track, UserAchievement } from '@/lib/platform';
import { supabase } from '@/lib/supabase';
import { isMissingColumnError } from '@/lib/schemaCompat';
import { COMMERCE_PAUSED, FILE_DOWNLOADS_AVAILABLE } from '@/lib/commerceAvailability';
import { getPublicNativeContent } from '@/lib/domain/nativeContent';
import { listReleaseCreatorVideos, type ReleaseCreatorVideo } from '@/lib/domain/releaseFeatures';
import { beatReviewSurfacesEnabled, hydrateBeatProducts, listBuyerBeatLicenses } from '@/lib/domain/beats';
import { hydratePaidSalesStatus } from '@/lib/domain/paidSalesStatus';
import { LOCAL_MASK_ITEM_ID, LOCAL_MASK_LIBRARY_ID, localMaskIsSaved, localMaskPreviewEnabled, localMaskProduct, saveLocalMask } from '@/lib/localMaskPreview';

export type DetailedLibraryItemRow = {
  id: string;
  item_id: string;
  acquisition_type: string;
  acquired_at: string;
  status: string;
  products: Product | null;
};

export type ItemAssetManifestRow = Database['public']['Functions']['list_item_asset_manifest']['Returns'][number];

export async function getMusicAchievementBundle(userId: string, itemId: string) {
  const [itemResult, achievementResult, unlockedResult] = await Promise.all([
    supabase
      .from('catalog_items')
      .select('*')
      .eq('id', itemId)
      .maybeSingle(),
    supabase
      .from('item_achievements')
      .select('id,item_id,code,title,description,trigger_type,trigger_config,reward_item_id,reward_config,points,icon,sort_order,is_secret')
      .eq('item_id', itemId)
      .order('sort_order'),
    supabase
      .from('user_achievements')
      .select('id,user_id,achievement_id,item_id,unlocked_at')
      .eq('user_id', userId)
      .eq('item_id', itemId),
  ]);
  if (itemResult.error || achievementResult.error || unlockedResult.error) throw itemResult.error || achievementResult.error || unlockedResult.error;
  return {
    achievements: itemResult.data?.achievements_enabled
      ? ((achievementResult.data ?? []) as ProductAchievement[]).filter(item => isV1AchievementCode(item.code))
      : [],
    unlockedAchievements: (unlockedResult.data ?? []) as UserAchievement[],
  };
}

export async function getDetailedLibraryItem(userId: string, libraryEntryId: string) {
  if (libraryEntryId === LOCAL_MASK_LIBRARY_ID && localMaskIsSaved()) return {
    id: LOCAL_MASK_LIBRARY_ID,
    item_id: LOCAL_MASK_ITEM_ID,
    acquisition_type: 'free',
    acquired_at: new Date().toISOString(),
    status: 'visible',
    products: localMaskProduct,
  };
  const result = await supabase
    .from('library_entries')
    .select('id,item_id,acquisition_type,acquired_at,status,products:catalog_items(*, creators:profiles!author_id(*))')
    .eq('id', libraryEntryId)
    .eq('user_id', userId)
    .maybeSingle();

  if (result.error) throw result.error;
  return result.data as unknown as DetailedLibraryItemRow | null;
}

export async function getLibraryItemBundle(userId: string, libraryEntryId: string, onRow?: (row: DetailedLibraryItemRow) => void, onTracks?: (tracks: Track[]) => void) {
  const row = await getDetailedLibraryItem(userId, libraryEntryId);
  if (!row?.products) return null;
  onRow?.(row);
  if (row.item_id === LOCAL_MASK_ITEM_ID) return {
    row, tracks: [], achievements: [], unlockedAchievements: [], assets: [], videos: [],
    nativeContent: { book: null, samples: [] }, beatLicenses: [], hasActiveDownload: false,
  };

  const experience = getProductExperience(row.products);
  const isMusic = experience === 'music';
  const [trackResult, achievementBundle, assetResult, downloadEntitlementResult, videos, nativeContent, beatLicenses] = await Promise.all([
    supabase
      .from('tracks')
      .select('id,item_id,number,title,duration_seconds,audio_url,download_url,collaborator_ids')
      .eq('item_id', row.item_id)
      .order('number').then(async result => {
        if (isMissingColumnError(result.error)) {
          const legacy = await supabase.from('tracks').select('id,item_id,number,title,duration_seconds,audio_url,download_url').eq('item_id', row.item_id).order('number');
          if (legacy.error) throw legacy.error;
          onTracks?.((legacy.data ?? []) as Track[]);
          return legacy;
        }
        if (result.error) throw result.error;
        onTracks?.((result.data ?? []) as Track[]);
        return result;
      }),
    isMusic ? getMusicAchievementBundle(userId, row.item_id) : Promise.resolve({ achievements: [], unlockedAchievements: [] }),
    supabase.rpc('list_item_asset_manifest', { target_item_id: row.item_id }),
    supabase
      .from('entitlements')
      .select('id')
      .eq('user_id', userId)
      .eq('item_id', row.item_id)
      .eq('entitlement_type', 'download')
      .eq('status', 'active')
      .maybeSingle(),
    listReleaseCreatorVideos(row.item_id),
    ['book', 'asset'].includes(experience) ? getPublicNativeContent(row.item_id) : Promise.resolve({ book: null, samples: [] }),
    beatReviewSurfacesEnabled && experience === 'asset' ? listBuyerBeatLicenses(row.item_id) : Promise.resolve([]),
  ]);

  const error = trackResult.error || assetResult.error || downloadEntitlementResult.error;
  if (error) throw error;

  const authorizedAssets = await Promise.all(((assetResult.data ?? []) as ItemAssetManifestRow[]).map(async asset => {
    if (!FILE_DOWNLOADS_AVAILABLE) return { ...asset, file_url: null };
    if (!asset.is_unlocked || !asset.storage_path) return asset;
    const signed = await supabase.storage.from('item-files').createSignedUrl(asset.storage_path, 300);
    if (signed.error) throw signed.error;
    return { ...asset, file_url: signed.data.signedUrl };
  }));

  return {
    row,
    tracks: (trackResult.data ?? []) as Track[],
    achievements: achievementBundle.achievements,
    unlockedAchievements: achievementBundle.unlockedAchievements,
    assets: authorizedAssets,
    videos: videos as ReleaseCreatorVideo[],
    nativeContent,
    beatLicenses,
    hasActiveDownload: Boolean(downloadEntitlementResult.data),
  };
}

export async function getCatalogItem(identifier: string) {
  if (localMaskPreviewEnabled && (identifier === LOCAL_MASK_ITEM_ID || identifier.toLowerCase() === 'mask')) return localMaskProduct;
  const query = supabase.from('catalog_items').select('*, creators:profiles!author_id(*), external_links:item_external_links(id,label,platform,url,sort_order), category:item_categories(id,name,slug), type_assignment:item_type_assignments(item_types(*)), tag_assignments:item_tag_assignments(item_tags(*))');
  const result = await (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(identifier)
    ? query.eq('id', identifier)
    : query.eq('slug', identifier)
  ).maybeSingle();

  if (result.error) throw result.error;
  if (!result.data) return null;
  const { category, type_assignment, tag_assignments, ...row } = result.data;
  const item = {
    ...row,
    browse_category: category ? { id: category.id, label: category.name, slug: category.slug } : null,
    browse_type: type_assignment?.item_types ?? null,
    browse_tags: tag_assignments.flatMap(assignment => assignment.item_tags ?? []),
  } as Product;
  if (COMMERCE_PAUSED) return item;
  const [hydrated] = await hydratePaidSalesStatus([item]);
  return hydrated;
}

export async function listRelatedCatalogItems(item: Product, limit = 8) {
  const experience = getProductExperience(item);
  const categoryId = item.item_category_id ?? null;
  const query = supabase
    .from('catalog_items')
    .select('*, creators:profiles!author_id(*)')
    .eq('status', 'published')
    .neq('id', item.id)
    .limit(Math.max(12, limit * 4));
  const result = await (item.author_id
    ? query.eq('author_id', item.author_id)
    : query.eq('creator', item.creator));

  if (result.error) throw result.error;
  const paidRows = await hydratePaidSalesStatus((result.data ?? []) as Product[]);
  const rows = item.beat && beatReviewSurfacesEnabled
    ? await hydrateBeatProducts(paidRows)
    : paidRows;
  return rows
    .filter(candidate => (
      getProductExperience(candidate) === experience
      && (!item.beat || Boolean(candidate.beat))
      && (experience === 'music' || !categoryId || candidate.item_category_id === categoryId)
    ))
    .sort(comparePublicCatalogProducts)
    .slice(0, limit);
}

export async function getItemLibraryOwnership(userId: string, itemId: string) {
  if (localMaskPreviewEnabled && itemId === LOCAL_MASK_ITEM_ID) return localMaskIsSaved()
    ? { id: LOCAL_MASK_LIBRARY_ID, item_id: LOCAL_MASK_ITEM_ID, acquisition_type: 'free', has_active_download: false }
    : null;
  const [result, downloadEntitlement] = await Promise.all([
    supabase
      .from('library_entries')
      .select('id,item_id,acquisition_type')
      .eq('user_id', userId)
      .eq('item_id', itemId)
      .neq('status', 'archived')
      .neq('status', 'hidden')
      .maybeSingle(),
    supabase
      .from('entitlements')
      .select('id')
      .eq('user_id', userId)
      .eq('item_id', itemId)
      .eq('entitlement_type', 'download')
      .eq('status', 'active')
      .maybeSingle(),
  ]);

  if (result.error) throw result.error;
  if (downloadEntitlement.error) throw downloadEntitlement.error;
  return result.data ? { ...result.data, has_active_download: Boolean(downloadEntitlement.data) } : null;
}

export async function saveItemToLibrary(userId: string, itemId: string) {
  if (localMaskPreviewEnabled && itemId === LOCAL_MASK_ITEM_ID) {
    saveLocalMask();
    return { id: LOCAL_MASK_LIBRARY_ID, item_id: LOCAL_MASK_ITEM_ID, acquisition_type: 'free', has_active_download: false };
  }
  const saveResult = await supabase.rpc('save_item_to_library', { target_item_id: itemId });
  if (saveResult.error) throw saveResult.error;
  return getItemLibraryOwnership(userId, itemId);
}

export async function recordItemShareVisit(itemId: string, referrerId: string) {
  const result = await supabase.rpc('record_item_share_visit', {
    target_item_id: itemId,
    target_referrer_id: referrerId,
  });
  if (result.error) throw result.error;
}
