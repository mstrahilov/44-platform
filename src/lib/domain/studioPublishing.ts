import type { Database } from '@/lib/database.types';
import type { Product } from '@/lib/products';
import type { ProductCategory, Track } from '@/lib/platform';
import { supabase } from '@/lib/supabase';
import { COMMERCE_PAUSED } from '@/lib/commerceAvailability';
import { isMissingFunctionError } from '@/lib/schemaCompat';
import { listReleaseCreatorVideos, type ReleaseCreatorVideo } from '@/lib/domain/releaseFeatures';

type ItemInsert = Database['public']['Tables']['catalog_items']['Insert'];
type ItemUpdate = Database['public']['Tables']['catalog_items']['Update'];
type TrackInsert = Database['public']['Tables']['tracks']['Insert'];
type AssetInsert = Database['public']['Tables']['item_assets']['Insert'];
type AchievementInsert = Database['public']['Tables']['item_achievements']['Insert'];

export type StudioAssetSummary = Pick<
  Database['public']['Tables']['item_assets']['Row'],
  'asset_type' | 'title' | 'file_url' | 'storage_path'
>;

export type StudioAchievementSummary = Pick<
  Database['public']['Tables']['item_achievements']['Row'],
  'code' | 'title' | 'description' | 'trigger_type' | 'reward_config' | 'is_secret' | 'icon'
>;

export type ItemSubmissionStatus = 'pending' | 'withdrawn' | 'approved' | 'rejected';
export type ItemSubmissionChildType =
  | 'track'
  | 'asset'
  | 'offer'
  | 'offer_entitlement'
  | 'type_assignment'
  | 'tag_assignment'
  | 'capability'
  | 'member'
  | 'external_link'
  | 'achievement';

export type StudioItemSubmission = Database['public']['Tables']['item_submissions']['Row'];

export async function listItemCategories() {
  const result = await supabase.from('item_categories').select('*').order('sort_order');
  if (result.error) throw result.error;
  return (result.data as ProductCategory[] | null) ?? [];
}

export async function listCatalogTaxonomy() {
  const [typeResult, tagResult] = await Promise.all([
    supabase.from('item_types').select('*').eq('is_active', true).order('sort_order'),
    supabase.from('item_tags').select('*').eq('is_active', true).order('sort_order'),
  ]);
  const error = typeResult.error || tagResult.error;
  if (error) throw error;
  return { types: typeResult.data ?? [], tags: tagResult.data ?? [] };
}

export async function replaceStudioItemTaxonomy(itemId: string, typeId: string, tagIds: string[]) {
  const [typeDelete, tagDelete] = await Promise.all([
    supabase.from('item_type_assignments').delete().eq('item_id', itemId),
    supabase.from('item_tag_assignments').delete().eq('item_id', itemId),
  ]);
  const deleteError = typeDelete.error || tagDelete.error;
  if (deleteError) throw deleteError;
  if (typeId) {
    const inserted = await supabase.from('item_type_assignments').insert({ item_id: itemId, item_type_id: typeId });
    if (inserted.error) throw inserted.error;
  }
  if (tagIds.length > 0) {
    const inserted = await supabase.from('item_tag_assignments').insert(tagIds.map(itemTagId => ({ item_id: itemId, item_tag_id: itemTagId })));
    if (inserted.error) throw inserted.error;
  }
}

export async function createStudioItem(payload: ItemInsert) {
  if (COMMERCE_PAUSED) payload = { ...payload, price_cents: 0, local_price_cents: null, local_currency: null, market_mode: 'global', is_free: true, download_purchase_enabled: false };
  const result = await supabase.from('catalog_items').insert(payload).select('id').single();
  if (result.error) throw result.error;
  return result.data.id;
}

export async function addStudioTracks(rows: TrackInsert[]) {
  if (rows.length === 0) return [];
  const result = await supabase.from('tracks').insert(rows).select('*');
  if (result.error) throw result.error;
  return result.data ?? [];
}

export async function attachStudioAudioAsset(assetId: string, trackId: string) {
  const result = await supabase.rpc('attach_ready_audio_asset' as never, {
    target_asset_id: assetId,
    target_track_id: trackId,
  } as never);
  if (result.error) throw result.error;
  return result.data as unknown as 'retain' | 'cleanup_after_grace';
}

export async function attachStudioAudioAssets(pairs: Array<{ assetId: string; trackId: string }>) {
  if (pairs.length === 0) return [];
  const result = await supabase.rpc('attach_ready_audio_assets' as never, {
    target_pairs: pairs.map(pair => ({ asset_id: pair.assetId, track_id: pair.trackId })),
  } as never);
  if (result.error) throw result.error;
  return result.data as unknown as Array<{ asset_id: string; track_id: string; retention_mode: 'retain' | 'cleanup_after_grace' }>;
}

export async function addStudioAssets(rows: AssetInsert[]) {
  if (rows.length === 0) return [];
  const result = await supabase.from('item_assets').insert(rows).select('*');
  if (result.error) throw result.error;
  return result.data ?? [];
}

export async function loadStudioItemEditor(itemId: string, ownerId: string) {
  const itemResult = await supabase
    .from('catalog_items')
    .select('*')
    .eq('id', itemId)
    .eq('author_id', ownerId)
    .neq('status', 'archived')
    .maybeSingle();
  if (itemResult.error) throw itemResult.error;
  if (!itemResult.data) return null;

  const [trackResult, assetResult, achievementResult, typeResult, tagResult, linkResult, relatedResult, bookResult, samplesResult, videos, audioAssetResult] = await Promise.all([
    supabase.from('tracks').select('*').eq('item_id', itemId).order('number'),
    supabase.from('item_assets').select('asset_type,title,file_url,storage_path').eq('item_id', itemId).order('sort_order'),
    supabase
      .from('item_achievements')
      .select('code,title,description,trigger_type,reward_config,is_secret,icon')
      .eq('item_id', itemId)
      .order('sort_order'),
    supabase.from('item_type_assignments').select('item_type_id').eq('item_id', itemId).maybeSingle(),
    supabase.from('item_tag_assignments').select('item_tag_id').eq('item_id', itemId),
    supabase.from('item_external_links').select('platform,url,sort_order').eq('item_id', itemId).order('sort_order'),
    supabase.from('item_related_items' as never).select('related_item_id').eq('item_id', itemId).order('sort_order'),
    supabase.from('book_contents').select('*').eq('item_id', itemId).maybeSingle(),
    supabase.from('sample_pack_files').select('*').eq('item_id', itemId).order('sort_order'),
    listReleaseCreatorVideos(itemId),
    supabase.from('audio_assets' as never).select('id,track_id,status,stream_public_url,original_filename').in('track_id',
      (await supabase.from('tracks').select('id').eq('item_id', itemId)).data?.map(track => track.id) ?? []),
  ]);
  const error = trackResult.error || assetResult.error || achievementResult.error || typeResult.error || tagResult.error || linkResult.error || relatedResult.error || bookResult.error || samplesResult.error || audioAssetResult.error;
  if (error) throw error;

  return {
    item: itemResult.data as Product,
    tracks: (trackResult.data as Track[] | null) ?? [],
    assets: (assetResult.data as StudioAssetSummary[] | null) ?? [],
    achievements: (achievementResult.data as StudioAchievementSummary[] | null) ?? [],
    taxonomyTypeId: typeResult.data?.item_type_id ?? null,
    taxonomyTagIds: (tagResult.data ?? []).map(row => row.item_tag_id),
    externalLinks: (linkResult.data ?? []).map(row => ({ platform: row.platform, url: row.url })),
    relatedItemIds: ((relatedResult.data ?? []) as unknown as Array<{ related_item_id: string }>).map(row => row.related_item_id),
    bookContent: bookResult.data,
    sampleFiles: samplesResult.data ?? [],
    attachedVideos: videos as ReleaseCreatorVideo[],
    audioAssets: (audioAssetResult.data ?? []) as unknown as Array<{ id: string; track_id: string; status: string; stream_public_url: string | null; original_filename: string | null }>,
  };
}

export async function updateStudioItem(itemId: string, ownerId: string, payload: ItemUpdate) {
  if (!ownerId) throw new Error('Could not verify the Item owner.');
  const itemPatch = { ...payload };
  delete itemPatch.status;
  // Keep historical commerce values when saving unrelated editor changes.
  if (COMMERCE_PAUSED) {
    delete itemPatch.price_cents;
    delete itemPatch.local_price_cents;
    delete itemPatch.local_currency;
    delete itemPatch.market_mode;
    delete itemPatch.available_locally_only;
    delete itemPatch.is_free;
    delete itemPatch.download_purchase_enabled;
  }
  const result = await supabase.rpc('update_owned_item', { target_item_id: itemId, patch: itemPatch });
  if (result.error) throw new Error(result.error.message);
}

export async function setStudioAchievementsEnabled(itemId: string, enabled: boolean) {
  const result = await supabase.rpc('set_owned_item_achievements_enabled' as never, {
    target_item_id: itemId,
    target_enabled: enabled,
  } as never);
  // Older projects can run the web bundle briefly before the accompanying
  // migration has been applied. Keep those saves usable; once the function is
  // present, all new saves persist the explicit flag.
  if (result.error && !isMissingFunctionError(result.error)) throw result.error;
}

export async function setStudioPublicationStatus(itemId: string, status: 'draft' | 'published') {
  const result = await supabase.rpc('set_owned_item_publication_status', {
    target_item_id: itemId,
    target_status: status,
  });
  if (result.error) throw result.error;
  if (status === 'published') {
    const session = await supabase.auth.getSession();
    const accessToken = session.data.session?.access_token;
    if (accessToken) {
      await fetch('/api/email/notifications/process', {
        method: 'POST',
        headers: { Authorization: `Bearer ${accessToken}` },
      }).catch(() => undefined);
    }
  }
}

export async function isPublishingReviewRequired() {
  const result = await supabase.rpc('publishing_review_is_required');
  if (result.error) throw result.error;
  return Boolean(result.data);
}

export async function attestStudioItemRights(itemId: string) {
  const result = await supabase.rpc('attest_owned_item_rights', {
    target_item_id: itemId,
    accepted: true,
    target_policy_version: '2026-07-12-v1',
  });
  if (result.error) throw result.error;
  return result.data;
}

export async function syncStudioTracks(itemId: string, rows: Array<TrackInsert & { id?: string }>, deletedIds: string[]) {
  const saved = [] as Database['public']['Tables']['tracks']['Row'][];
  for (const row of rows) {
    const { id, ...payload } = row;
    const result = id
      ? await supabase.from('tracks').update(payload).eq('id', id).eq('item_id', itemId).select('*').single()
      : await supabase.from('tracks').insert(payload).select('*').single();
    if (result.error) throw result.error;
    saved.push(result.data);
  }
  if (deletedIds.length > 0) {
    const result = await supabase.from('tracks').delete().in('id', deletedIds).eq('item_id', itemId);
    if (result.error) throw result.error;
  }
  return saved;
}

export async function replaceStudioAsset(itemId: string, assetType: string, asset: AssetInsert) {
  const existing = await supabase.from('item_assets').select('id').eq('item_id', itemId).eq('asset_type', assetType).order('sort_order').limit(1).maybeSingle();
  if (existing.error) throw existing.error;
  if (existing.data) {
    const updated = await supabase.from('item_assets').update(asset).eq('id', existing.data.id).select('*');
    if (updated.error) throw updated.error;
    return updated.data ?? [];
  }
  return addStudioAssets([asset]);
}

export async function replaceStudioReleaseFeatures(
  itemId: string,
  featureAssetTypes: string[],
  achievements: AchievementInsert[],
  assets: AssetInsert[],
) {
  const achievementSync = await supabase.rpc('sync_managed_item_achievements', {
    target_item_id: itemId,
    achievement_rows: achievements,
  });
  if (achievementSync.error) throw achievementSync.error;
  const assetDelete = await supabase.from('item_assets').delete().eq('item_id', itemId).in('asset_type', featureAssetTypes);
  if (assetDelete.error) throw assetDelete.error;
  await addStudioAssets(assets);
}

export async function archiveStudioItem(itemId: string, ownerId: string) {
  const ownershipResult = await supabase
    .from('catalog_items')
    .select('id')
    .eq('id', itemId)
    .eq('author_id', ownerId)
    .maybeSingle();
  if (ownershipResult.error) throw ownershipResult.error;
  if (!ownershipResult.data) throw new Error('Item not found.');

  const archiveResult = await supabase.rpc('archive_owned_item', { target_item_id: itemId });
  if (archiveResult.error) throw archiveResult.error;
}

/**
 * Dormant backend boundary for the future reviewed Studio workflow. This is
 * intentionally not called by current trusted-testing UI.
 */
export async function listStudioItemSubmissions(): Promise<StudioItemSubmission[]> {
  const result = await supabase
    .from('item_submissions')
    .select('*')
    .order('submitted_at', { ascending: false });
  if (result.error) throw result.error;
  return result.data ?? [];
}

export async function submitStudioItemForReview(itemId: string, idempotencyKey: string, policyVersion = '2026-07-13-review-v1') {
  const result = await supabase.rpc('submit_item_for_review', {
    target_item_id: itemId,
    target_idempotency_key: idempotencyKey,
    target_policy_version: policyVersion,
  });
  if (result.error) throw result.error;
  return result.data;
}

export async function withdrawStudioItemSubmission(submissionId: string, reason?: string) {
  const result = await supabase.rpc('withdraw_item_submission', {
    target_submission_id: submissionId,
    reason,
  });
  if (result.error) throw result.error;
}

export async function proposeStudioChildRemoval(
  submissionId: string,
  childType: ItemSubmissionChildType,
  sourceId: string,
  reason: string,
) {
  const result = await supabase.rpc('add_item_submission_child_tombstone', {
    target_submission_id: submissionId,
    target_child_type: childType,
    target_source_id: sourceId,
    reason,
  });
  if (result.error) throw result.error;
}
