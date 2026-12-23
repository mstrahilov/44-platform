'use client';

import { useEffect, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { PageShell, HubHero, SectionHeader } from '@/components/Ui';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { StudioCreateCancel } from '@/components/StudioCreateCancel';
import { useTopbarBack, useTopbarMobileTrailingAction } from '@/components/TopbarContext';
import { UploadField } from '@/components/UploadField';
import { TagMultiSelect } from '@/components/TagMultiSelect';
import { Ui44CheckboxInput, Ui44SelectInput, Ui44TextInput, Ui44Textarea } from '@/components/ui44/Inputs';
import {
  createReleaseFeatureState,
  featureAssetTypes,
  hydrateReleaseFeatureState,
  normalizeFeatureStateForSection,
  saveReleaseFeatures,
  validateReleaseFeatureState,
  type SavedProductAchievement,
} from '@/components/StudioReleaseFeatures';
import { useAuth } from '@/lib/useAuth';
import type { ProductCategory } from '@/lib/platform';
import type { Product } from '@/lib/products';
import { currencyForCountry, normalizeMarketMode, type MarketMode } from '@/lib/marketPreferences';
import { getStudioDisplayName, loadStudioProfile } from '@/lib/studioProfiles';
import { getStudioCatalogSectionForProduct, type StudioCatalogSectionId } from '@/lib/studioCatalog';
import {
  archiveStudioItem,
  attachStudioAudioAssets,
  listCatalogTaxonomy,
  listItemCategories,
  loadStudioItemEditor,
  replaceStudioAsset,
  replaceStudioItemTaxonomy,
  isPublishingReviewRequired,
  setStudioPublicationStatus,
  setStudioAchievementsEnabled,
  submitStudioItemForReview,
  syncStudioTracks,
  updateStudioItem,
} from '@/lib/domain/studioPublishing';
import { audioPipelineEnabled } from '@/lib/audioUploads';
import { studioAudioDisplayName } from '@/lib/audioFileName';
import type { Database } from '@/lib/database.types';
import { ExternalLinksEditor } from '@/components/ExternalLinksEditor';
import { activeExternalLinkDrafts, listExternalLinkPlatforms, materializeExternalLinkDrafts, replaceOwnedItemExternalLinks, validateExternalLinkDrafts, type ExternalLinkDraft, type ExternalLinkPlatform } from '@/lib/domain/externalLinks';
import { replaceStudioSampleFiles, saveStudioBookContent } from '@/lib/domain/nativeContent';
import { StudioAudioUploadField, StudioSamplePreviewFields, validateStudioBookMetadata, type DraftSamplePreview } from '@/components/StudioNativeContentFields';
import { StudioTrackCollaborators } from '@/components/StudioTrackCollaborators';
import { clearStudioFormRecovery, readStudioFormRecovery, writeStudioFormRecovery } from '@/lib/studioFormRecovery';
import { loadCreatorPaidSalesState, type CreatorPaidSalesState } from '@/lib/domain/creatorCommerce';
import { normalizeOptionalReleaseDate, releaseYear } from '@/lib/releaseDates';
import { StudioDigitalPricingFields, StudioPriceInput, type StudioAvailability } from '@/components/StudioPricingFields';
import { COMMERCE_PAUSED } from '@/lib/commerceAvailability';
import { StudioRelatedItemsField } from '@/components/StudioRelatedItemsField';
import { StudioDateInput } from '@/components/StudioDateInput';
import { supabase } from '@/lib/supabase';
import { OS44Button } from '@/components/OS44Button';
import { StudioVisualsEditor } from '@/components/StudioVisualsEditor';
import { StudioRequiredUpload } from '@/components/StudioRequiredUpload';
import { type CreatorVideoPage } from '@/lib/domain/releaseFeatures';
import { hasConfiguredAchievements } from '@/lib/studioSectionState';
import { getInteractiveBuild, type InteractiveBuild } from '@/lib/domain/interactive';
import { removePrivateItemFile } from '@/lib/uploads';

type DraftTrack = {
  collaboratorIds?: string[];
  id?: string;
  title: string;
  durationSeconds: string;
  audioUrl: string;
  audioAssetId?: string;
  audioFileName?: string;
  initialAudioUrl?: string;
};

type EditItemRecovery = {
  title: string; description: string; categoryId: string; productType: string; storeTypeId: string;
  selectedTagIds: string[]; price: string; availability?: StudioAvailability; marketMode: MarketMode; localPrice: string; localCurrency: string;
  merchFulfillmentMode: 'ship' | 'deliver'; merchShippingScope: 'local' | 'global'; coverUrl: string;
  itemFileUrl: string; bookPreviewUrl: string; bookTotalPages: string; bookSamplePages: string;
  bookLanguage: string; samplePreviews: DraftSamplePreview[]; year: string; releaseDate?: string; trackCount: string;
  tracks: DraftTrack[]; featureState: ReturnType<typeof createReleaseFeatureState>; externalLinks: ExternalLinkDraft[]; externalLinksEnabled?: boolean; relatedItemsEnabled?: boolean;
};

function createDraftTrack(): DraftTrack {
  return {
    title: '',
    durationSeconds: '',
    audioUrl: '',
    audioAssetId: '',
    initialAudioUrl: '',
  };
}

function StudioEditCheckIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 12 4 4L19 6" /></svg>;
}

function ensureTrackCount(current: DraftTrack[], nextCount: number) {
  const clamped = Math.max(0, Math.min(30, nextCount));
  if (current.length === clamped) return current;
  if (current.length > clamped) return current.slice(0, clamped);

  return [...current, ...Array.from({ length: clamped - current.length }, createDraftTrack)];
}

function experienceTypeForSection(sectionId: StudioCatalogSectionId) {
  if (sectionId === 'merch') return 'merch';
  if (sectionId === 'books') return 'book';
  if (sectionId === 'games') return 'game';
  if (sectionId === 'assets') return 'asset';
  return 'music';
}

function productAssetTypeForSection(sectionId: StudioCatalogSectionId) {
  if (sectionId === 'merch') return 'merch';
  if (sectionId === 'books') return 'book';
  if (sectionId === 'games') return 'webgl';
  if (sectionId === 'assets') return 'sample_pack';
  return 'music';
}

export default function EditProductPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading } = useAuth();
  const userId = user?.id ?? '';
  const userEmail = user?.email ?? undefined;
  const recoveryKey = userId ? `edit:${userId}:${id}` : '';
  const [categories, setCategories] = useState<ProductCategory[]>([]);
  const [creatorName, setCreatorName] = useState('');
  const [profileRole, setProfileRole] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [productType, setProductType] = useState('');
  const [storeTypeId, setStoreTypeId] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>([]);
  const [taxonomyTypes, setTaxonomyTypes] = useState<Database['public']['Tables']['item_types']['Row'][]>([]);
  const [taxonomyTags, setTaxonomyTags] = useState<Database['public']['Tables']['item_tags']['Row'][]>([]);
  const [price, setPrice] = useState('');
  const [availability, setAvailability] = useState<StudioAvailability>('free');
  const [savedPriceCents, setSavedPriceCents] = useState(0);
  const [savedIsFree, setSavedIsFree] = useState(true);
  const [paidSales, setPaidSales] = useState<CreatorPaidSalesState | null>(null);
  const [marketMode, setMarketMode] = useState<MarketMode>('global');
  const [savedMarketMode, setSavedMarketMode] = useState<MarketMode>('global');
  const [localPrice, setLocalPrice] = useState('');
  const [localCurrency, setLocalCurrency] = useState('USD');
  const [savedLocalPriceCents, setSavedLocalPriceCents] = useState<number | null>(null);
  const [savedLocalCurrency, setSavedLocalCurrency] = useState<string | null>(null);
  const [merchFulfillmentMode, setMerchFulfillmentMode] = useState<'ship' | 'deliver'>('deliver');
  const [merchShippingScope, setMerchShippingScope] = useState<'local' | 'global'>('local');
  const [coverUrl, setCoverUrl] = useState('');
  const [itemFileUrl, setItemFileUrl] = useState('');
  const [hostedGameBuild, setHostedGameBuild] = useState<InteractiveBuild | null>(null);
  const [bookPreviewUrl, setBookPreviewUrl] = useState('');
  const [bookTotalPages, setBookTotalPages] = useState('');
  const [bookSamplePages, setBookSamplePages] = useState('');
  const [bookLanguage, setBookLanguage] = useState('');
  const [samplePreviews, setSamplePreviews] = useState<DraftSamplePreview[]>([]);
  const [year, setYear] = useState('');
  const [releaseDate, setReleaseDate] = useState('');
  const [trackCount, setTrackCount] = useState('1');
  const [tracks, setTracks] = useState<DraftTrack[]>([createDraftTrack()]);
  const [savedTracks, setSavedTracks] = useState<DraftTrack[]>([]);
  const [featureState, setFeatureState] = useState(() => createReleaseFeatureState('music'));
  const [attachedVideos, setAttachedVideos] = useState<CreatorVideoPage[]>([]);
  const [externalLinks, setExternalLinks] = useState<ExternalLinkDraft[]>([]);
  const [externalLinksEnabled, setExternalLinksEnabled] = useState(false);
  const [relatedItemsEnabled, setRelatedItemsEnabled] = useState(false);
  const [selectedRelatedItemIds, setSelectedRelatedItemIds] = useState<string[]>([]);
  const [externalLinkPlatforms, setExternalLinkPlatforms] = useState<ExternalLinkPlatform[]>([]);
  const [hasSavedFeatures, setHasSavedFeatures] = useState(false);
  const [ownerId, setOwnerId] = useState('');
  const [itemStatus, setItemStatus] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [activeUploadCount, setActiveUploadCount] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formRecoveryReady, setFormRecoveryReady] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, router, user]);

  useEffect(() => {
    async function loadData() {
      if (!userId) return;

      const [categoryRows, profileResult, taxonomy, linkPlatforms, paidSalesResult] = await Promise.all([
        listItemCategories(),
        loadStudioProfile(userId),
        listCatalogTaxonomy(),
        listExternalLinkPlatforms('item'),
        loadCreatorPaidSalesState(userId),
      ]);

      setCategories(categoryRows);
      setTaxonomyTypes(taxonomy.types);
      setTaxonomyTags(taxonomy.tags);
      setExternalLinkPlatforms(linkPlatforms);
      setCreatorName(getStudioDisplayName(profileResult.profile, userEmail));
      setProfileRole(profileResult.profile?.role ?? null);
      setPaidSales(paidSalesResult);
      const profileId = profileResult.profile?.id ?? userId;
      const fallbackLocalCurrency = currencyForCountry(
        profileResult.profile?.country_code || profileResult.profile?.home_country_code,
      );
      setOwnerId(profileId);

      let editor;
      try {
        editor = await loadStudioItemEditor(id, profileId);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'Could not load this Item.');
        setFetching(false);
        return;
      }
      if (!editor) {
        setError('Item not found.');
        setFetching(false);
        return;
      }
      const { item: product, tracks: trackRows, assets: assetRows, achievements: achievementRows } = editor;
      setItemStatus(product.status ?? null);

      const productSection = getStudioCatalogSectionForProduct(product);
      const existingHostedGameBuild = productSection.id === 'games'
        ? await getInteractiveBuild(id).catch(() => null)
        : null;
      setHostedGameBuild(existingHostedGameBuild);
      const featureAssets = assetRows.filter(asset => featureAssetTypes().includes(asset.asset_type ?? ''));

      setTitle(product.title ?? '');
      setDescription(product.long_description ?? '');
      setCategoryId(product.item_category_id ?? '');
      setProductType(product.item_type ?? '');
      setStoreTypeId(editor.taxonomyTypeId ?? taxonomy.types.find(type => type.category_id === product.item_category_id)?.id ?? '');
      setSelectedTagIds(editor.taxonomyTagIds);
      setExternalLinks(materializeExternalLinkDrafts(linkPlatforms, editor.externalLinks));
      const hasExternalLinks = editor.externalLinks.some(link => link.url.trim().length > 0);
      const hasRelatedItems = editor.relatedItemIds.length > 0;
      setExternalLinksEnabled(Boolean(product.external_links_enabled && hasExternalLinks));
      setRelatedItemsEnabled(Boolean(product.related_items_enabled && hasRelatedItems));
      setSelectedRelatedItemIds(editor.relatedItemIds);
      setPrice(product.price_cents ? (product.price_cents / 100).toFixed(2) : '');
      const paidDownloadEnabled = Boolean(product.download_purchase_enabled && !product.is_free && product.price_cents > 0);
      const defaultAvailability = productSection.id === 'assets' ? 'paid' : paidDownloadEnabled ? 'paid' : 'free';
      setAvailability(defaultAvailability);
      setSavedPriceCents(product.price_cents ?? 0);
      setSavedIsFree(product.is_free ?? true);
      const productMarketMode = normalizeMarketMode(product.market_mode);
      const editableLocalCurrency = paidSalesResult.can_sell_paid
        ? fallbackLocalCurrency
        : product.local_currency || fallbackLocalCurrency;
      setMarketMode(productMarketMode);
      setSavedMarketMode(productMarketMode);
      setSavedLocalPriceCents(product.local_price_cents ?? null);
      setSavedLocalCurrency(product.local_currency ?? null);
      setLocalPrice(product.local_currency && product.local_currency !== editableLocalCurrency
        ? ''
        : product.local_price_cents ? (product.local_price_cents / 100).toFixed(2) : '');
      setLocalCurrency(editableLocalCurrency);
      setMerchFulfillmentMode((product as Product & { merch_fulfillment_mode?: 'ship' | 'deliver' | null }).merch_fulfillment_mode || (product.available_locally_only ? 'deliver' : 'ship'));
      setMerchShippingScope((product as Product & { merch_shipping_scope?: 'local' | 'global' | null }).merch_shipping_scope || (product.available_locally_only ? 'local' : 'global'));
      setCoverUrl(product.cover_url ?? '');
      const primaryAsset = assetRows.find(asset => !featureAssetTypes().includes(asset.asset_type ?? ''));
      const persistedItemFileUrl = product.read_url || product.download_url || primaryAsset?.storage_path || primaryAsset?.file_url || '';
      setItemFileUrl(persistedItemFileUrl);
      setBookPreviewUrl(editor.bookContent?.preview_url ?? '');
      setBookTotalPages(editor.bookContent?.total_pages ? String(editor.bookContent.total_pages) : '');
      setBookSamplePages(editor.bookContent?.sample_page_limit ? String(editor.bookContent.sample_page_limit) : '');
      setBookLanguage(editor.bookContent?.language_code ?? '');
      setSamplePreviews(editor.sampleFiles.map(sample => ({
        title: sample.title,
        previewUrl: sample.preview_url ?? '',
        durationSeconds: sample.duration_seconds === null ? null : Number(sample.duration_seconds),
        waveformPeaks: Array.isArray(sample.waveform_peaks) ? sample.waveform_peaks.map(value => Number(value)) : [],
        mimeType: sample.mime_type,
        fileSizeBytes: sample.file_size_bytes,
      })));
      setYear(product.year ? String(product.year) : '');
      setReleaseDate(product.release_date ?? (product.year ? `${product.year}-01-01` : ''));
      const hydratedFeatureState = hydrateReleaseFeatureState(
        productSection.id,
        (achievementRows as Array<{
          code: string;
          title: string;
          description: string | null;
          trigger_type: string;
          reward_config: Record<string, unknown> | null;
          is_secret: boolean | null;
          icon: string | null;
        }>).map(achievement => ({
          code: achievement.code,
          title: achievement.title,
          description: achievement.description ?? '',
          triggerType: achievement.trigger_type,
          reward_config: achievement.reward_config,
          is_secret: achievement.is_secret,
          iconUrl: achievement.icon ?? '',
          enabled: true,
        })) satisfies SavedProductAchievement[],
        featureAssets,
        editor.attachedVideos.length,
      );
      setAttachedVideos(editor.attachedVideos);
      setFeatureState({
        ...hydratedFeatureState,
        videoEmbedsEnabled: Boolean(product.visuals_enabled && editor.attachedVideos.length > 0),
        achievementsEnabled: Boolean((product.achievements_enabled ?? achievementRows.length > 0) && achievementRows.length > 0),
      });
      setHasSavedFeatures(Boolean(achievementRows.length || featureAssets.length));

      const audioAssetByTrack = new Map(editor.audioAssets.map(asset => [asset.track_id, asset]));
      const resolvedTracks = trackRows.map(track => ({
        id: track.id,
        collaboratorIds: (track as typeof track & { collaborator_ids?: string[] }).collaborator_ids ?? [],
        title: track.title ?? '',
        durationSeconds: track.duration_seconds ? String(track.duration_seconds) : '',
        audioUrl: track.audio_url ?? '',
        initialAudioUrl: track.audio_url ?? '',
        audioAssetId: audioAssetByTrack.get(track.id)?.id ?? '',
        audioFileName: studioAudioDisplayName(audioAssetByTrack.get(track.id)?.original_filename, track.audio_url ?? ''),
      }));
      const nextTracks = resolvedTracks.length ? resolvedTracks : [createDraftTrack()];
      setSavedTracks(resolvedTracks);
      setTracks(nextTracks);
      setTrackCount(String(Math.min(30, nextTracks.length)));
      const recovered = readStudioFormRecovery<EditItemRecovery>(recoveryKey);
      if (recovered) {
        if (recovered.itemFileUrl && recovered.itemFileUrl !== persistedItemFileUrl) {
          await removePrivateItemFile(recovered.itemFileUrl).catch(() => undefined);
        }
        setTitle(recovered.title); setDescription(recovered.description); setCategoryId(recovered.categoryId);
        setProductType(recovered.productType); setStoreTypeId(recovered.storeTypeId); setSelectedTagIds(recovered.selectedTagIds);
        setPrice(recovered.price); setAvailability(productSection.id === 'assets' ? 'paid' : recovered.availability ?? defaultAvailability); setMarketMode(recovered.marketMode);
        setLocalPrice(recovered.localCurrency === editableLocalCurrency ? recovered.localPrice : '');
        setMerchFulfillmentMode(recovered.merchFulfillmentMode);
        setMerchShippingScope(recovered.merchShippingScope); setCoverUrl(recovered.coverUrl);
        setItemFileUrl(persistedItemFileUrl); setBookPreviewUrl(recovered.bookPreviewUrl);
        setBookTotalPages(recovered.bookTotalPages); setBookSamplePages(recovered.bookSamplePages);
        setBookLanguage(recovered.bookLanguage); setSamplePreviews(recovered.samplePreviews); setYear(recovered.year); setReleaseDate(recovered.releaseDate ?? (recovered.year ? `${recovered.year}-01-01` : ''));
        setTrackCount(recovered.trackCount); setTracks(recovered.tracks); setFeatureState({
          ...recovered.featureState,
          achievementsEnabled: recovered.featureState.achievementsEnabled && hasConfiguredAchievements(recovered.featureState.achievements),
          videoEmbedsEnabled: recovered.featureState.videoEmbedsEnabled && editor.attachedVideos.length > 0,
        });
        setExternalLinks(recovered.externalLinks); setExternalLinksEnabled(Boolean(recovered.externalLinksEnabled && recovered.externalLinks.some(link => link.url.trim().length > 0)));
        setRelatedItemsEnabled(Boolean(recovered.relatedItemsEnabled && editor.relatedItemIds.length > 0));
      }
      setFormRecoveryReady(true);
      setFetching(false);
    }

    loadData();
  }, [id, recoveryKey, userEmail, userId]);

  useEffect(() => {
    if (!formRecoveryReady || !recoveryKey) return;
    writeStudioFormRecovery(recoveryKey, {
      title, description, categoryId, productType, storeTypeId, selectedTagIds, price, availability, marketMode,
      localPrice, localCurrency, merchFulfillmentMode, merchShippingScope, coverUrl, itemFileUrl,
      bookPreviewUrl, bookTotalPages, bookSamplePages, bookLanguage, samplePreviews, year, releaseDate,
      trackCount, tracks, featureState, externalLinks, externalLinksEnabled, relatedItemsEnabled,
    } satisfies EditItemRecovery);
  }, [bookLanguage, bookPreviewUrl, bookSamplePages, bookTotalPages, categoryId, coverUrl, description,
    externalLinks, externalLinksEnabled, featureState, formRecoveryReady, itemFileUrl, localCurrency, localPrice, marketMode, relatedItemsEnabled,
    merchFulfillmentMode, merchShippingScope, price, availability, productType, recoveryKey, samplePreviews,
    selectedTagIds, storeTypeId, title, trackCount, tracks, year, releaseDate]);

  const selectedCategory = useMemo(
    () => categories.find(category => category.id === categoryId) ?? null,
    [categories, categoryId],
  );

  const section = useMemo(() => {
    const slug = selectedCategory?.slug;
    if (slug === 'books') return getStudioCatalogSectionForProduct({ item_type: productType, experience_type: 'book', fulfillment_type: 'digital' });
    if (slug === 'games' || slug === 'interactive') return getStudioCatalogSectionForProduct({ item_type: productType, experience_type: 'game', fulfillment_type: 'digital' });
    if (slug === 'assets' || slug === 'sample-packs') return getStudioCatalogSectionForProduct({ item_type: productType, experience_type: 'asset', fulfillment_type: 'digital' });
    if (slug === 'merch') return getStudioCatalogSectionForProduct({ item_type: productType, experience_type: 'merch', fulfillment_type: 'physical' });
    return getStudioCatalogSectionForProduct({ item_type: productType, experience_type: 'music', fulfillment_type: 'digital' });
  }, [productType, selectedCategory]);
  const isMusicProduct = section.id === 'music';
  const isBookProduct = section.id === 'books';
  const isGameProduct = section.id === 'games';
  const deleteLabel = isMusicProduct
    ? 'Delete Release'
    : isBookProduct
      ? 'Delete Book'
      : isGameProduct
        ? 'Delete Game'
        : `Remove ${section.itemLabel.replace(/\b\w/g, char => char.toUpperCase())}`;
  const isMerchProduct = section.id === 'merch';
  const needsDigitalFile = section.id === 'books' || section.id === 'games' || section.id === 'assets';
  const merchUsesLocalOnlyPricing = isMerchProduct && (merchFulfillmentMode === 'deliver' || merchShippingScope === 'local');
  const creatorCommerceUnavailable = !isMerchProduct && !isGameProduct && !paidSales?.can_sell_paid;
  const hasExistingHostedGameBuild = isGameProduct && hostedGameBuild?.status === 'ready';

  useEffect(() => {
    if (section.id === 'assets') router.replace(`/studio/assets/${id}`);
  }, [id, router, section.id]);

  useTopbarBack(isMusicProduct ? undefined : { href: section.href, label: section.label });
  const editUsesStudioForm = isMusicProduct || isBookProduct || isGameProduct;
  const mobileSaveAction = useMemo(() => editUsesStudioForm ? (
    <button type="submit" form="studio-edit-product-form" className="ui44-symbol-button studio-music-publish-action" aria-label="Save changes" title="Save changes" disabled={!userId || saving || activeUploadCount > 0}>
      <StudioEditCheckIcon />
    </button>
  ) : undefined, [activeUploadCount, editUsesStudioForm, saving, userId]);
  useTopbarMobileTrailingAction(mobileSaveAction);

  useEffect(() => {
    if (!isMusicProduct) return;
    Promise.resolve().then(() => {
      setTracks(current => ensureTrackCount(current, Number(trackCount || '0')));
    });
  }, [isMusicProduct, trackCount]);

  useEffect(() => {
    Promise.resolve().then(() => {
      setFeatureState(current => normalizeFeatureStateForSection(current, section.id));
    });
  }, [section.id]);

  function updateTrack(index: number, patch: Partial<DraftTrack>) {
    setTracks(current => current.map((track, trackIndex) => (trackIndex === index ? { ...track, ...patch } : track)));
  }

  function restoreTrackAudio(index: number, saved: DraftTrack) {
    updateTrack(index, {
      audioUrl: saved.audioUrl,
      audioAssetId: saved.audioAssetId,
      audioFileName: saved.audioFileName,
      durationSeconds: saved.durationSeconds,
      initialAudioUrl: saved.initialAudioUrl,
    });
  }

  function handleUploadActivity(uploading: boolean) {
    setActiveUploadCount(current => Math.max(0, current + (uploading ? 1 : -1)));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    if (activeUploadCount > 0) {
      setError('Wait for every file upload to finish before saving.');
      return;
    }
    if (isMerchProduct && profileRole !== 'admin') {
      setError('Merch management is currently limited to 44 administrators.');
      return;
    }
    const profileResult = ownerId ? null : await loadStudioProfile(user.id);
    const profileId = ownerId || profileResult?.profile?.id || user.id;

    const cleanTitle = title.trim();
    const normalizedReleaseDate = normalizeOptionalReleaseDate(releaseDate);
    if (!cleanTitle || !categoryId || (!isGameProduct && !storeTypeId)) {
      setError('Please fill out the title and choose an Item Type.');
      return;
    }
    if (isMusicProduct && !normalizedReleaseDate) {
      setError('Choose a valid release date.');
      return;
    }
    if (!coverUrl.trim()) {
      setError(`Upload ${isMerchProduct ? 'a product image' : 'artwork'} before saving.`);
      return;
    }
    const visibleTracks = tracks.slice(0, Number(trackCount || '0')).map((track, index, list) => ({
      ...track,
      title: track.title.trim() || (list.length === 1 ? cleanTitle : ''),
    }));
    if (isMusicProduct) {
      const hasInvalidTrack = visibleTracks.some(track => !track.title.trim() || !track.audioUrl.trim());
      if (!visibleTracks.length || hasInvalidTrack) {
        setError('Music releases need track titles and uploaded audio for each track.');
        return;
      }
      if (audioPipelineEnabled() && visibleTracks.some(track => !track.audioAssetId && (!track.id || track.audioUrl !== track.initialAudioUrl))) {
        setError('Wait for every replacement track to finish preparing before saving.');
        return;
      }
    }
    if (needsDigitalFile && !itemFileUrl.trim() && !hasExistingHostedGameBuild) {
      setError(section.id === 'books'
        ? 'Books need an uploaded file before saving.'
        : isGameProduct
          ? 'Games need a Unity WebGL export ZIP before saving.'
          : 'Sample packs need an uploaded file before saving.');
      return;
    }
    if (section.id === 'assets' && samplePreviews.some(sample => !sample.title.trim() || !sample.previewUrl.trim())) {
      setError('Each sample preview needs a name and uploaded audio.');
      return;
    }
    if (section.id === 'books') {
      const bookError = validateStudioBookMetadata(bookTotalPages, bookSamplePages, bookLanguage);
      if (bookError) {
        setError(bookError);
        return;
      }
    }
    const featureValidationError = validateReleaseFeatureState(featureState, section.id);
    if (featureValidationError) {
      setError(featureValidationError);
      return;
    }
    if (isMusicProduct) {
      const linkError = externalLinksEnabled ? validateExternalLinkDrafts(externalLinks, externalLinkPlatforms) : '';
      if (linkError) {
        setError(linkError);
        return;
      }
    }
    if (hasSavedFeatures && typeof window !== 'undefined') {
      const confirmed = window.confirm('Changing release features can affect users who already own this item. Continue?');
      if (!confirmed) return;
    }

    setSaving(true);
    setError('');
    setSuccess('');

    if (!COMMERCE_PAUSED && section.id === 'assets' && creatorCommerceUnavailable) {
      setSaving(false);
      setError('Paid downloads are not available for this account, so this Sample Pack cannot be saved as publishable yet.');
      return;
    }

    const priceNumber = Number(price || '0');
    const localPriceNumber = Number(localPrice || '0');
    const enteredLocalPriceCents = localPrice.trim() && Number.isFinite(localPriceNumber)
      ? Math.max(0, Math.round(localPriceNumber * 100))
      : null;
    const requiresGlobalPrice = !COMMERCE_PAUSED && (isGameProduct ? false : isMerchProduct ? !merchUsesLocalOnlyPricing : !creatorCommerceUnavailable && availability === 'paid');
    const requiresLocalPrice = !COMMERCE_PAUSED && isMerchProduct && merchUsesLocalOnlyPricing;
    if (requiresGlobalPrice && (!Number.isFinite(priceNumber) || priceNumber <= 0)) {
      setSaving(false);
      setError('Enter a price greater than zero for a paid Item.');
      return;
    }
    if (requiresLocalPrice && (!Number.isFinite(localPriceNumber) || localPriceNumber <= 0)) {
      setSaving(false);
      setError(`Enter a ${localCurrency} local price greater than zero.`);
      return;
    }
    const isFree = isGameProduct ? true : isMerchProduct ? false : creatorCommerceUnavailable ? savedIsFree : availability === 'free';
    const priceCents = isGameProduct
      ? 0
      : creatorCommerceUnavailable
      ? savedPriceCents
      : isFree || merchUsesLocalOnlyPricing ? 0 : Math.round(priceNumber * 100);
    const localPriceCents = enteredLocalPriceCents;
    const preserveStoredLocalPricing = !isMerchProduct && savedLocalPriceCents !== null;
    const updatePayload = {
      title: title.trim(),
      long_description: description.trim(),
      item_category_id: categoryId,
      item_type: productType.trim(),
      price_cents: merchUsesLocalOnlyPricing ? 0 : priceCents,
      market_mode: creatorCommerceUnavailable
        ? savedMarketMode
        : isMerchProduct
          ? (isFree ? 'global' : (merchUsesLocalOnlyPricing ? 'global_plus_local' : 'global'))
          : preserveStoredLocalPricing ? savedMarketMode : 'global',
      local_price_cents: creatorCommerceUnavailable
        ? savedLocalPriceCents
        : isMerchProduct
          ? (isFree || !merchUsesLocalOnlyPricing ? null : localPriceCents)
          : preserveStoredLocalPricing ? savedLocalPriceCents : null,
      local_currency: creatorCommerceUnavailable
        ? savedLocalCurrency
        : isMerchProduct
          ? (isFree || !merchUsesLocalOnlyPricing ? null : localCurrency)
          : preserveStoredLocalPricing ? savedLocalCurrency : null,
      available_locally_only: isMerchProduct ? merchUsesLocalOnlyPricing : false,
      is_free: isFree,
      ...(!isMerchProduct && (!creatorCommerceUnavailable || isGameProduct) ? {
        ...(isMusicProduct ? { streaming_enabled: true } : isGameProduct ? { streaming_enabled: false } : {}),
        download_purchase_enabled: isGameProduct ? false : !isFree && priceCents > 0,
      } : {}),
      ...((isMusicProduct || isBookProduct || isGameProduct) ? {
        external_links_enabled: isMusicProduct && externalLinksEnabled && activeExternalLinkDrafts(externalLinks).length > 0,
        visuals_enabled: featureState.videoEmbedsEnabled && attachedVideos.length > 0,
        related_items_enabled: relatedItemsEnabled && selectedRelatedItemIds.length > 0,
        community_enabled: true,
      } : {}),
      cover_url: coverUrl.trim() || null,
      experience_type: experienceTypeForSection(section.id),
      fulfillment_type: isMerchProduct ? 'physical' : 'digital',
      merch_fulfillment_mode: isMerchProduct ? merchFulfillmentMode : null,
      merch_shipping_scope: isMerchProduct ? (merchFulfillmentMode === 'deliver' ? 'local' : merchShippingScope) : null,
      read_url: null,
      download_url: null,
      year: releaseYear(normalizedReleaseDate, year),
      release_date: normalizedReleaseDate,
      creator: creatorName,
    };

    try {
      await updateStudioItem(id, profileId, updatePayload);
    } catch (updateError) {
      setSaving(false);
      setError(updateError instanceof Error ? updateError.message : 'Could not update this Item.');
      return;
    }

    if (isBookProduct || isGameProduct) {
      const relatedResult = await supabase.rpc('set_item_related_items' as never, {
        target_item_id: id,
        related_ids: selectedRelatedItemIds,
      } as never);
      if (relatedResult.error) {
        setSaving(false);
        setError(relatedResult.error.message || 'Could not save Related Items.');
        return;
      }
    }

    try {
      await replaceStudioItemTaxonomy(id, storeTypeId, selectedTagIds);
    } catch (taxonomyError) {
      setSaving(false);
      setError(taxonomyError instanceof Error ? taxonomyError.message : 'Could not save Browse taxonomy.');
      return;
    }

    if (isMusicProduct) {
      const existingIds = tracks.map(track => track.id).filter(Boolean) as string[];
      const keptIds = visibleTracks.map(track => track.id).filter(Boolean) as string[];
      const idsToDelete = existingIds.filter(existingId => !keptIds.includes(existingId));

      const trackRows = visibleTracks.map((track, index) => ({
          id: track.id,
          item_id: id,
          collaborator_ids: track.collaboratorIds ?? [],
          number: index + 1,
          title: track.title.trim(),
          duration_seconds: track.durationSeconds ? Number(track.durationSeconds) : null,
          audio_url: track.audioUrl.trim(),
          download_url: null,
        }));
      try {
        const savedTracks = await syncStudioTracks(id, trackRows, idsToDelete);
        const audioAttachments = visibleTracks.flatMap((track, index) => {
          const savedTrack = savedTracks[index];
          return track.audioAssetId && savedTrack ? [{ assetId: track.audioAssetId, trackId: savedTrack.id }] : [];
        });
        await attachStudioAudioAssets(audioAttachments);
      } catch (trackError) {
        setSaving(false);
        setError(trackError instanceof Error ? trackError.message : 'Could not save tracks.');
        return;
      }
    }

    if (needsDigitalFile && (itemFileUrl.trim() || !hasExistingHostedGameBuild)) {
      const assetType = productAssetTypeForSection(section.id);
      try {
        const insertedAssets = await replaceStudioAsset(id, assetType, {
          item_id: id,
          asset_type: assetType,
          title: productType.trim() || title.trim(),
          file_url: null,
          storage_path: itemFileUrl.trim(),
          is_downloadable: !isGameProduct,
          sort_order: 0,
        });
        const fullAsset = insertedAssets[0];
        if (!fullAsset) throw new Error('The protected Item file was not recorded.');
        if (section.id === 'books') {
          await saveStudioBookContent({
            itemId: id, fileAssetId: fullAsset.id, previewUrl: bookPreviewUrl.trim() || null,
            totalPages: bookTotalPages ? Number(bookTotalPages) : null,
            samplePageLimit: bookSamplePages ? Number(bookSamplePages) : null,
            languageCode: bookLanguage.trim() || null,
          });
        } else if (section.id === 'assets') {
          await replaceStudioSampleFiles(id, samplePreviews.map(sample => ({
            title: sample.title.trim(), previewUrl: sample.previewUrl.trim() || null,
            durationSeconds: sample.durationSeconds, waveformPeaks: sample.waveformPeaks,
            mimeType: sample.mimeType, fileSizeBytes: sample.fileSizeBytes,
          })));
        }
      } catch (assetError) {
        setSaving(false);
        setError(assetError instanceof Error ? assetError.message : 'Could not save the digital file.');
        return;
      }
    }

      const featureError = section.id === 'music' || isGameProduct ? await saveReleaseFeatures({
        productId: id,
        sectionId: section.id,
        state: featureState,
      }) : '';

    if (featureError) {
      setSaving(false);
      setError(featureError);
      return;
    }
    if (isMusicProduct) {
      try {
        await setStudioAchievementsEnabled(id, featureState.achievementsEnabled && hasConfiguredAchievements(featureState.achievements));
      } catch (achievementToggleError) {
        setSaving(false);
        setError(achievementToggleError instanceof Error ? achievementToggleError.message : 'Could not save achievement settings.');
        return;
      }
    }
    if (isMusicProduct) {
      try {
        await replaceOwnedItemExternalLinks(id, externalLinksEnabled ? activeExternalLinkDrafts(externalLinks) : []);
      } catch (linkSaveError) {
        setSaving(false);
        setError(linkSaveError instanceof Error ? linkSaveError.message : 'Could not save release links.');
        return;
      }
    }

    // An already-published release has already passed the creator rights
    // attestation. Editing its features should not ask the creator to attest
    // ownership again or re-run the first-publication gate.
    if (itemStatus === 'published') {
      setSaving(false);
      setSuccess(isGameProduct ? 'Changes saved. The uploaded WebGL package will not replace the live build until 44OS approves it.' : 'Changes saved and published.');
      clearStudioFormRecovery(recoveryKey);
      const resultHash = section.id === 'assets' ? 'sample-packs' : section.id;
      router.push(`/studio?studioStatus=${isGameProduct ? 'game-submitted' : 'published'}#${resultHash}`);
      return;
    }

    let reviewRequired = false;
    try {
      reviewRequired = await isPublishingReviewRequired();
      if (isGameProduct && reviewRequired) {
        await submitStudioItemForReview(id, crypto.randomUUID());
      } else if (isGameProduct) {
        // Keep the draft private until the submitted archive has been reviewed
        // and its hosted interactive-build manifest is ready.
      } else if (reviewRequired) {
        await submitStudioItemForReview(id, crypto.randomUUID());
      } else {
        await setStudioPublicationStatus(id, 'published');
      }
    } catch (publicationError) {
      setSaving(false);
      setError(publicationError instanceof Error ? publicationError.message : (typeof publicationError === 'object' && publicationError && 'message' in publicationError ? String(publicationError.message) : 'This Item is not ready to publish.'));
      return;
    }

    setSaving(false);
    setSuccess(isGameProduct ? 'Game package saved for review.' : reviewRequired ? 'Changes submitted for review.' : 'Changes saved and published.');
    clearStudioFormRecovery(recoveryKey);
    const resultStatus = isGameProduct ? 'game-submitted' : reviewRequired ? 'submitted' : 'published';
    const resultHash = section.id === 'assets' ? 'sample-packs' : section.id;
    router.push(`/studio?studioStatus=${resultStatus}#${resultHash}`);
  }

  if (loading || !user || fetching) return <PageShell><div className="ui44-loading-shell" role="status" aria-label="Loading" /></PageShell>;

  if (isMerchProduct && profileRole !== 'admin') {
    return (
      <PageShell>
        <div className="dashboard-page">
          <HubHero title="Merch management unavailable" copy="Creator merch selling is planned for a future version of 44OS." />
          <div className="ui44-centered-action"><OS44Button className="os-button os-button-primary" href="/studio">Return to Studio</OS44Button></div>
        </div>
      </PageShell>
    );
  }

  async function handleDelete() {
    if (!user) return;
    setDeleting(true);
    setError('');
    setSuccess('');

    const profileResult = ownerId ? null : await loadStudioProfile(user.id);
    const profileId = ownerId || profileResult?.profile?.id || user.id;

    try {
      await archiveStudioItem(id, profileId);
    } catch (deleteError) {
      setDeleting(false);
      setError(deleteError instanceof Error ? deleteError.message : 'Could not remove this Item.');
      return;
    }

    setDeleting(false);
    clearStudioFormRecovery(recoveryKey);
    router.push(section.href);
  }

  const deleteDescription = isMusicProduct
    ? 'Delete this release? It will leave Store and active Studio views while existing Library access and activity history stay intact.'
    : `Delete this ${isBookProduct ? 'book' : isGameProduct ? 'game' : section.itemLabel}? It will leave Store and active Studio views while existing Library access and activity history stay intact.`;

  return (
    <PageShell>
      {isMusicProduct ? <StudioCreateCancel dirty recoveryKey={recoveryKey} href={section.href} /> : null}
      <div className={isMusicProduct ? 'dashboard-editor studio-artwork-page' : 'dashboard-editor'}>
        <HubHero
          title={section.editTitle}
          hideDivider
          actions={editUsesStudioForm ? <button type="submit" form="studio-edit-product-form" className="ui44-symbol-button studio-music-publish-desktop" aria-label="Save changes" title="Save changes" disabled={saving || activeUploadCount > 0}><StudioEditCheckIcon /></button> : undefined}
        />
        <div className="dashboard-section">
          <form id={isMusicProduct || isBookProduct || isGameProduct ? 'studio-edit-product-form' : undefined} onSubmit={handleSubmit} className={isMusicProduct || isBookProduct || isGameProduct ? 'dashboard-form studio-artwork-create-form' : 'dashboard-form'}>
            {isMusicProduct || isBookProduct || isGameProduct ? <UploadField
              label="Artwork"
              folder="products/covers"
              userId={user.id}
              value={coverUrl}
              accept="image/*"
              previewKind="image"
              artworkSurface
              artworkAspectRatio={isBookProduct ? 'book' : 'square'}
              onChange={setCoverUrl}
              onUploadingChange={handleUploadActivity}
            /> : null}
            <section className="dashboard-form-section">
              <SectionHeader title="Details" description="Add the item’s core details." showDescription />
              <div className="dashboard-form-step ui44-panel ui44-panel-glass ui44-panel-overflow-visible">
            <label className="dashboard-field"><div className="dashboard-field-label">{isMerchProduct ? 'Product Name' : 'Title'}</div><Ui44TextInput className="os-input-field" value={title} placeholder={isMerchProduct ? 'Enter product name' : section.id === 'books' ? 'Enter book title' : isGameProduct ? 'Enter game title' : section.id === 'assets' ? 'Enter sample pack title' : 'Enter release title'} onChange={e => setTitle(e.target.value)} /></label>

            {isMusicProduct ? (
              <div className="dashboard-form-grid dashboard-form-grid-2 release-core-grid ui44-form-grid">
                <label className="dashboard-field">
                  <div className="dashboard-field-label">Item Type</div>
                  <Ui44SelectInput required value={storeTypeId} onChange={event => {
                    setStoreTypeId(event.target.value);
                    setProductType(taxonomyTypes.find(type => type.id === event.target.value)?.label ?? '');
                  }}>
                    <option value="">Select item type</option>
                    {taxonomyTypes.filter(type => type.category_id === categoryId).map(type => <option key={type.id} value={type.id}>{type.label}</option>)}
                  </Ui44SelectInput>
                </label>
                <label className="dashboard-field">
                  <div className="dashboard-field-label">Release Date</div>
                  <StudioDateInput required value={releaseDate} onChange={value => { setReleaseDate(value); setYear(value.slice(0, 4)); }} />
                </label>
              </div>
            ) : isGameProduct ? (
              <label className="dashboard-field">
                <div className="dashboard-field-label">Release Date</div>
                <StudioDateInput value={releaseDate} onChange={value => { setReleaseDate(value); setYear(value.slice(0, 4)); }} />
              </label>
            ) : isBookProduct ? (
              <div className="dashboard-form-grid dashboard-form-grid-2 release-core-grid ui44-form-grid">
                <label className="dashboard-field">
                  <div className="dashboard-field-label">Item Type</div>
                  <Ui44SelectInput value={storeTypeId} onChange={event => {
                    setStoreTypeId(event.target.value);
                    setProductType(taxonomyTypes.find(type => type.id === event.target.value)?.label ?? '');
                  }}>
                    <option value="">Select item type</option>
                    {taxonomyTypes.filter(type => type.category_id === categoryId).map(type => <option key={type.id} value={type.id}>{type.label}</option>)}
                  </Ui44SelectInput>
                </label>
                <label className="dashboard-field">
                  <div className="dashboard-field-label">Release Date</div>
                  <StudioDateInput value={releaseDate} onChange={value => { setReleaseDate(value); setYear(value.slice(0, 4)); }} />
                </label>
              </div>
            ) : (
              <div className="dashboard-form-grid dashboard-form-grid-3 ui44-form-grid">
                <label className="dashboard-field"><div className="dashboard-field-label">{isMerchProduct ? 'Drop Year' : 'Release Date'}</div>{isMerchProduct ? <Ui44TextInput className="os-input-field" value={year} onChange={e => setYear(e.target.value.replace(/\D/g, '').slice(0, 4))} /> : <StudioDateInput value={releaseDate} onChange={value => { setReleaseDate(value); setYear(value.slice(0, 4)); }} />}</label>
                <label className="dashboard-field">
                  <div className="dashboard-field-label">Item Type</div>
                  <Ui44SelectInput value={storeTypeId} onChange={event => {
                    setStoreTypeId(event.target.value);
                    setProductType(taxonomyTypes.find(type => type.id === event.target.value)?.label ?? '');
                    setSelectedTagIds([]);
                  }}>
                    {taxonomyTypes.filter(type => type.category_id === categoryId).map(type => <option key={type.id} value={type.id}>{type.label}</option>)}
                  </Ui44SelectInput>
                </label>
              </div>
            )}

            {(section.id === 'books' || section.id === 'games' || section.id === 'assets') ? (
              <label className="dashboard-field">
                <div className="dashboard-field-label">Description</div>
                <Ui44Textarea className="os-input-field dashboard-textarea" value={description} placeholder="Enter description" onChange={event => setDescription(event.target.value)} />
              </label>
            ) : null}

            {!isMusicProduct && !isBookProduct && !isGameProduct ? <div className="dashboard-field">
              <div className="dashboard-field-label">Item Tags</div>
              <TagMultiSelect options={taxonomyTags.filter(tag => tag.category_id === categoryId && (!tag.item_type_id || tag.item_type_id === storeTypeId))} value={selectedTagIds} onChange={setSelectedTagIds} />
              {!isMusicProduct ? <span className="dashboard-form-note">Optional. Select any approved genre, style, or format tags that apply.</span> : null}
            </div> : null}

            {isMusicProduct ? <label className="dashboard-field">
              <div className="dashboard-field-label">Track Count</div>
              <Ui44SelectInput required value={trackCount} onChange={event => setTrackCount(event.target.value)}>
                {Array.from({ length: 30 }, (_, index) => index + 1).map(count => <option key={count} value={count}>{count}</option>)}
              </Ui44SelectInput>
            </label> : null}

            {isMerchProduct ? (
              <div className="settings-field">
                <div className="settings-field-head">
                  <div className="os-type-card-title">Fulfillment</div>
                  <p className="os-type-body-small">Choose whether you ship the item or deliver it to the customer yourself.</p>
                </div>
                <Ui44SelectInput value={merchFulfillmentMode} onChange={event => setMerchFulfillmentMode(event.target.value as 'ship' | 'deliver')} aria-label="Merch fulfillment">
                  <option value="ship">Ship to Customer</option>
                  <option value="deliver">Deliver to Customer (Local Only)</option>
                </Ui44SelectInput>
                <p className="dashboard-form-note">
                  {merchFulfillmentMode === 'ship'
                    ? 'After an order is placed, you will provide shipment details and a tracking number yourself.'
                    : 'You will deliver the item locally without a tracking number.'}
                </p>
              </div>
            ) : null}

            {isMerchProduct && merchFulfillmentMode === 'ship' ? (
              <div className="settings-field">
                <div className="settings-field-head">
                  <div className="os-type-card-title">Shipping Area</div>
                  <p className="os-type-body-small">Choose whether you ship only within your home country or ship globally.</p>
                </div>
                <Ui44SelectInput value={merchShippingScope} onChange={event => setMerchShippingScope(event.target.value as 'local' | 'global')} aria-label="Merch shipping area">
                  <option value="global">Global Shipping</option>
                  <option value="local">Local Shipping Only</option>
                </Ui44SelectInput>
              </div>
            ) : null}

            {COMMERCE_PAUSED || isGameProduct || isMusicProduct || isBookProduct ? null : !isMerchProduct ? (
              <StudioDigitalPricingFields
                availability={availability}
                marketMode={marketMode}
                globalPrice={price}
                localPrice={localPrice}
                localCurrency={localCurrency}
                disabled={creatorCommerceUnavailable}
                noticeId="creator-commerce-existing-item-notice"
                freeAccessDescription={isMusicProduct
                  ? 'Everyone can listen and add this release to their Library for free. Enable this to let listeners purchase downloadable audio files.'
                  : section.id === 'books'
                    ? 'Everyone can read and add this book to their Library for free. Enable this to let readers purchase the downloadable PDF.'
                    : undefined}
                paidDownloadRequired={section.id === 'assets'}
                onAvailabilityChange={setAvailability}
                onMarketModeChange={setMarketMode}
                onGlobalPriceChange={setPrice}
                onLocalPriceChange={setLocalPrice}
              />
            ) : (
              <div className="dashboard-form-grid dashboard-form-grid-2 ui44-form-grid">
                {!merchUsesLocalOnlyPricing ? (
                  <label className="dashboard-field">
                    <div className="dashboard-field-label">Market</div>
                    <Ui44SelectInput value={marketMode} onChange={event => setMarketMode(event.target.value as MarketMode)}>
                      <option value="global">Global</option>
                      <option value="global_plus_local">Global + Local</option>
                    </Ui44SelectInput>
                  </label>
                ) : null}
                {!merchUsesLocalOnlyPricing ? (
                  <label className="dashboard-field">
                    <div className="dashboard-field-label">Global Price (USD)</div>
                    <StudioPriceInput currency="USD" value={price} onChange={setPrice} />
                  </label>
                ) : null}
                {merchUsesLocalOnlyPricing || marketMode === 'global_plus_local' ? (
                  <label className="dashboard-field">
                    <div className="dashboard-field-label">{merchUsesLocalOnlyPricing ? 'Price' : 'Local Price'} ({localCurrency})</div>
                    <StudioPriceInput currency={localCurrency} value={localPrice} onChange={setLocalPrice} />
                  </label>
                ) : null}
              </div>
            )}

            {!isMusicProduct && !isBookProduct && !isGameProduct ? <UploadField
              label={isMerchProduct ? 'Product Image' : 'Artwork'}
              folder="products/covers"
              userId={user.id}
              value={coverUrl}
              accept="image/*"
              previewKind="image"
              buttonLabel={isMerchProduct ? 'Upload product image' : 'Upload artwork'}
              hideActionsWhenPreviewed={!isMerchProduct}
              onChange={setCoverUrl}
              onUploadingChange={handleUploadActivity}
            /> : null}

            {needsDigitalFile && section.id === 'assets' ? (
              <UploadField
                label="Sample Pack ZIP"
                folder="products/assets"
                storage="private-item"
                userId={user.id}
                value={itemFileUrl}
                accept="application/zip,.zip"
                buttonLabel="Upload full pack ZIP"
                onChange={setItemFileUrl}
                onUploadingChange={handleUploadActivity}
              />
            ) : null}
              </div>
            </section>

            {isBookProduct ? <StudioRequiredUpload
              title="Book file (PDF)"
              description="Upload the PDF version of this book."
              folder="products/books"
              storage="private-item"
              userId={user.id}
              value={itemFileUrl}
              accept="application/pdf,.pdf"
              onChange={setItemFileUrl}
              onUploadingChange={handleUploadActivity}
            /> : null}

            {isGameProduct ? <StudioRequiredUpload
              title="Unity WebGL export (ZIP)"
              description="Upload a Unity WebGL export ZIP for this game."
              folder="products/games"
              storage="private-item"
              userId={user.id}
              value={itemFileUrl}
              displayName={hasExistingHostedGameBuild ? 'Unity WebGL build ready' : undefined}
              hasExistingFile={hasExistingHostedGameBuild}
              accept="application/zip,.zip"
              onChange={setItemFileUrl}
              onUploadingChange={handleUploadActivity}
            /> : null}

            {section.id === 'assets' ? <StudioSamplePreviewFields userId={user.id} samples={samplePreviews} onChange={setSamplePreviews} onUploadingChange={handleUploadActivity} /> : null}

            {isMusicProduct ? (
              <section className="dashboard-form-section studio-tracks-section">
                <SectionHeader
                  title="Tracks"
                  description="Add each track title and audio file."
                  showDescription
                />

                <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip studio-track-panel">
                <div className="dashboard-track-editor-list">
                    {tracks.slice(0, Number(trackCount || '0')).map((track, index) => (
                      <div key={track.id ?? `track-${index}`} className="dashboard-track-editor-row">
                        <div className="dashboard-track-editor-copy">
                          <label className="dashboard-field studio-track-title-field">
                            <span className="dashboard-field-label">Track {index + 1}</span>
                            <Ui44TextInput
                              className="os-input-field"
                              value={track.title}
                              onChange={event => updateTrack(index, { title: event.target.value })}
                              placeholder="Enter title"
                            />
                          </label>

                          <StudioAudioUploadField
                            compact
                            folder="tracks/audio"
                            userId={user.id}
                            value={track.audioUrl}
                            displayName={track.audioFileName}
                            storage={audioPipelineEnabled() ? 'audio-track' : 'public'}
                            audioAssetId={track.audioAssetId}
                            onChange={nextValue => updateTrack(index, { audioUrl: nextValue, ...(!nextValue ? { durationSeconds: '' } : {}) })}
                            onAudioAssetChange={audioAssetId => updateTrack(index, { audioAssetId })}
                            onFileNameChange={audioFileName => updateTrack(index, { audioFileName })}
                            onUploadingChange={handleUploadActivity}
                            onAudioMetadata={durationSeconds => updateTrack(index, { durationSeconds: String(durationSeconds) })}
                          />
                          {!track.audioUrl && track.id ? (() => {
                            const saved = savedTracks.find(entry => entry.id === track.id && entry.audioUrl);
                            return saved ? <button type="button" className="os-button os-button-secondary os-button-compact" onClick={() => restoreTrackAudio(index, saved)}>Restore saved audio</button> : null;
                          })() : null}
                          <StudioTrackCollaborators ids={track.collaboratorIds ?? []} ownerId={user.id} onChange={collaboratorIds => updateTrack(index, { collaboratorIds })} />
                        </div>
                      </div>
                    ))}
                </div>
                </div>
              </section>
            ) : null}

            {isMusicProduct ? (
              <section className="dashboard-form-section">
                <SectionHeader title="Links" description="Link to this release on other platforms." showDescription alignActionWithTitle action={(
                  <button type="button" role="switch" aria-checked={externalLinksEnabled} className={externalLinksEnabled ? 'settings-toggle settings-toggle-on ui44-switch ui44-switch-on' : 'settings-toggle ui44-switch'} onClick={() => setExternalLinksEnabled(enabled => !enabled)} />
                )} />
                {externalLinksEnabled && <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-visible studio-feature-panel"><ExternalLinksEditor links={externalLinks} platforms={externalLinkPlatforms} onChange={setExternalLinks} /></div>}
              </section>
            ) : null}

            {section.id === 'music' || isGameProduct ? (
              <>
                <StudioVisualsEditor enabled={featureState.videoEmbedsEnabled} onEnabledChange={videoEmbedsEnabled => setFeatureState(current => ({ ...current, videoEmbedsEnabled }))} releaseId={id} videos={attachedVideos} onVideosChange={setAttachedVideos} />

                {isMusicProduct ? <section className="dashboard-form-section studio-component-section">
                  <SectionHeader title="Achievements" description="Enable achievements for this release." showDescription alignActionWithTitle action={(
                    <button type="button" role="switch" aria-label="Enable achievements" aria-checked={featureState.achievementsEnabled} className={featureState.achievementsEnabled ? 'settings-toggle settings-toggle-on ui44-switch ui44-switch-on' : 'settings-toggle ui44-switch'} onClick={() => setFeatureState(current => ({
                      ...current,
                      achievementsEnabled: !current.achievementsEnabled,
                      achievements: current.achievements.map(achievement => achievement.code === 'overachiever' ? { ...achievement, enabled: true } : { ...achievement, enabled: !current.achievementsEnabled && achievement.enabled }),
                    }))} />
                  )} />
                  {featureState.achievementsEnabled ? <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip studio-feature-panel studio-achievement-settings">
                    {featureState.achievements.map(achievement => {
                      const alwaysOn = achievement.code === 'overachiever';
                      return <label key={achievement.code} className="studio-achievement-setting-row">
                        <Ui44CheckboxInput checked={alwaysOn || achievement.enabled} disabled={alwaysOn} onChange={() => setFeatureState(current => ({
                          ...current,
                          achievements: current.achievements.map(item => item.code === achievement.code ? { ...item, enabled: !item.enabled } : item.code === 'overachiever' ? { ...item, enabled: true } : item),
                        }))} />
                        <span className="studio-achievement-setting-copy"><strong>{achievement.title}</strong><span>{achievement.description}</span></span>
                      </label>;
                    })}
                  </div> : null}
                </section> : null}

                {!COMMERCE_PAUSED && isMusicProduct ? <section className="dashboard-form-section">
                  <SectionHeader title="Paid Download" description="Set prices for downloadable files." showDescription alignActionWithTitle action={(
                    <button type="button" role="switch" aria-label="Enable paid download" aria-checked={availability === 'paid'} disabled={creatorCommerceUnavailable} className={availability === 'paid' ? 'settings-toggle settings-toggle-on ui44-switch ui44-switch-on' : 'settings-toggle ui44-switch'} onClick={() => setAvailability(value => value === 'paid' ? 'free' : 'paid')} />
                  )} />
                  {availability === 'paid' ? <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-visible studio-feature-panel studio-paid-download-panel">
                    {creatorCommerceUnavailable ? <p className="dashboard-form-note" id="creator-commerce-existing-item-notice">Paid downloads are not available for this account.</p> : null}
                    <label className="dashboard-field">
                      <span className="dashboard-field-label">Price (USD)</span>
                      <StudioPriceInput currency="USD" value={price} disabled={creatorCommerceUnavailable} onChange={setPrice} />
                    </label>
                  </div> : null}
                </section> : null}
              </>
            ) : null}

            {isBookProduct || isGameProduct ? (
              <StudioRelatedItemsField
                userId={user.id}
                itemId={id}
                selectedIds={selectedRelatedItemIds}
                onSelectedIdsChange={setSelectedRelatedItemIds}
                enabled={relatedItemsEnabled}
                onEnabledChange={setRelatedItemsEnabled}
                releaseOnly
              />
            ) : null}

            {!COMMERCE_PAUSED && isGameProduct ? (
              <section className="dashboard-form-section">
                <SectionHeader title="Paid Download" description="Set prices for downloadable files." showDescription alignActionWithTitle action={(
                  <button type="button" role="switch" aria-label="Enable paid download" aria-checked={false} disabled className="settings-toggle ui44-switch" />
                )} />
              </section>
            ) : null}

            {!COMMERCE_PAUSED && isBookProduct ? <section className="dashboard-form-section">
              <SectionHeader title="Paid Download" description="Set prices for downloadable files." showDescription alignActionWithTitle action={(
                <button type="button" role="switch" aria-label="Enable paid download" aria-checked={availability === 'paid'} disabled={creatorCommerceUnavailable} className={availability === 'paid' ? 'settings-toggle settings-toggle-on ui44-switch ui44-switch-on' : 'settings-toggle ui44-switch'} onClick={() => setAvailability(value => value === 'paid' ? 'free' : 'paid')} />
              )} />
              {availability === 'paid' ? <div className="dashboard-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-visible studio-feature-panel studio-paid-download-panel">
                {creatorCommerceUnavailable ? <p className="dashboard-form-note" id="creator-commerce-existing-item-notice">Paid downloads are not available for this account.</p> : null}
                <label className="dashboard-field">
                  <span className="dashboard-field-label">Price (USD)</span>
                  <StudioPriceInput currency="USD" value={price} disabled={creatorCommerceUnavailable} onChange={setPrice} />
                </label>
              </div> : null}
            </section> : null}

            {error && <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">{error}</div>}
            {success && <div className="dashboard-status dashboard-status-success ui44-status ui44-status-success" role="status">{success}</div>}

            {editUsesStudioForm ? <div className="studio-edit-delete-action">
              <OS44Button className="os-button os-button-danger" type="button" onClick={() => setShowDeleteConfirm(true)}>{deleteLabel}</OS44Button>
            </div> : <div className="dashboard-form-actions">
              <div className="dashboard-form-actions-left">
                <OS44Button className="os-button os-button-danger" type="button" onClick={() => setShowDeleteConfirm(true)}>{deleteLabel}</OS44Button>
              </div>
              <div className="dashboard-form-actions-right">
                <OS44Button className="os-button os-button-secondary" href={section.href} onClick={() => clearStudioFormRecovery(recoveryKey)}>Cancel</OS44Button>
                <OS44Button className="os-button os-button-primary" type="submit" disabled={saving || activeUploadCount > 0}>
                  {activeUploadCount > 0 ? 'Uploading files…' : saving ? 'Saving…' : 'Save Changes'}
                </OS44Button>
              </div>
            </div>}
          </form>
        </div>
        <ConfirmDialog
          open={showDeleteConfirm}
          title={deleteLabel}
          description={deleteDescription}
          confirmLabel={deleteLabel}
          destructive
          variant="studio-delete"
          busy={deleting}
          onCancel={() => setShowDeleteConfirm(false)}
          onConfirm={async () => {
            setShowDeleteConfirm(false);
            await handleDelete();
          }}
        />
      </div>
    </PageShell>
  );
}
