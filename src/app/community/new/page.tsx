'use client';

import { Suspense, useEffect, useId, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageShell } from '@/components/Ui';
import { OS44Button } from '@/components/OS44Button';
import { CommunitySetupGate } from '@/components/CommunitySetupGate';
import { CommunityMentionSelect } from '@/components/CommunityPostTagSelect';
import { useAuth } from '@/lib/useAuth';
import { hasCommunityIdentity } from '@/lib/communityProfile';
import { loadStudioProfile, type StudioProfile } from '@/lib/studioProfiles';
import {
  communityItemReference,
  type CommunityCatalogItem,
  type CommunityReference,
} from '@/lib/communityV11';
import { createCommunityPost, getDiscussion, hasAdditionalDiscussionRelease, updateDiscussion } from '@/lib/domain/community';
import { updateLocalCommunityPost } from '@/lib/communityV11';
import { listCommunityReferenceItems } from '@/lib/domain/catalog';
import { getCatalogItem } from '@/lib/domain/itemDetails';
import { getCreatorVideo, type CreatorVideoPage } from '@/lib/domain/releaseFeatures';
import { getUploadErrorMessage, uploadPublicFile } from '@/lib/uploads';
import type { Item } from '@/lib/products';

export default function NewCommunityThreadPage() {
  return (
    <Suspense fallback={<PageShell><div className="ui44-loading-shell" role="status" aria-label="Loading" /></PageShell>}>
      <NewCommunityThreadContent />
    </Suspense>
  );
}

function NewCommunityThreadContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const contextItemId = searchParams.get('itemId');
  const contextVideoId = searchParams.get('videoId');
  const editId = searchParams.get('edit');
  const returnToParam = searchParams.get('returnTo');
  const returnTo = returnToParam?.startsWith('/') && !returnToParam.startsWith('//') ? returnToParam : '/community';
  const { user, loading } = useAuth();
  const [body, setBody] = useState('');
  const [profile, setProfile] = useState<StudioProfile | null>(null);
  const [items, setItems] = useState<CommunityCatalogItem[] | null>(null);
  const [mentionLoadError, setMentionLoadError] = useState(false);
  const [selectedReferences, setSelectedReferences] = useState<CommunityReference[]>([]);
  const [lockedItem, setLockedItem] = useState<Item | null>(null);
  const [lockedVideo, setLockedVideo] = useState<CreatorVideoPage | null>(null);
  const [contextLoading, setContextLoading] = useState(Boolean(contextItemId || contextVideoId));
  const [contextError, setContextError] = useState('');
  const [editLoading, setEditLoading] = useState(Boolean(editId));
  const [editReady, setEditReady] = useState(false);
  const [existingRelease, setExistingRelease] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageName, setImageName] = useState('');
  const [imageUploading, setImageUploading] = useState(false);
  const [imageError, setImageError] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [setupGateOpen, setSetupGateOpen] = useState(false);
  const imageInputId = useId();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, router, user]);

  useEffect(() => {
    if (!user) return;
    loadStudioProfile(user.id).then(result => setProfile(result.profile));
  }, [user]);

  useEffect(() => {
    if (!editId || !user) return;
    let live = true;
    void (async () => {
      try {
        const post = await getDiscussion(editId);
        if (!post || post.author_id !== user.id) throw new Error('This post is unavailable for editing.');
        const hasRelease = Boolean(post.item_id || ('community_references' in post && post.community_references?.some(reference => reference.kind === 'item')))
          || (!('local_only' in post && post.local_only) && await hasAdditionalDiscussionRelease(post.id));
        const item = post.item_id ? await getCatalogItem(post.item_id) : null;
        if (!live) return;
        setExistingRelease(hasRelease);
        setBody(post.body ?? '');
        setImageUrl(post.image_url ?? '');
        setImageName('');
        setLockedItem(item);
        setSelectedReferences(item ? [communityItemReference(item)] : ('community_references' in post ? post.community_references ?? [] : []));
        setEditReady(true);
      } catch (reason) {
        if (live) setContextError(reason instanceof Error ? reason.message : 'Could not load this post.');
      } finally {
        if (live) setEditLoading(false);
      }
    })();
    return () => { live = false; };
  }, [editId, user]);

  useEffect(() => {
    function submitFromToolbar() {
      (document.getElementById('community-new-form') as HTMLFormElement | null)?.requestSubmit();
    }
    window.addEventListener('community:new-post-submit', submitFromToolbar);
    return () => window.removeEventListener('community:new-post-submit', submitFromToolbar);
  }, []);

  useEffect(() => {
    if (items) return;
    let active = true;
    void listCommunityReferenceItems(200).then(nextItems => {
      if (active) setItems(nextItems);
    }).catch(() => {
      if (active) setMentionLoadError(true);
    });
    return () => { active = false; };
  }, [items]);

  useEffect(() => {
    if (!contextItemId) return;
    let live = true;
    void getCatalogItem(contextItemId)
      .then(item => {
        if (!item || item.status !== 'published') throw new Error('This item is not available for a new post.');
        if (!live) return;
        setLockedItem(item);
        setSelectedReferences([communityItemReference(item)]);
        setContextError('');
      })
      .catch(reason => { if (live) setContextError(reason instanceof Error ? reason.message : 'Could not load this item.'); })
      .finally(() => { if (live) setContextLoading(false); });
    return () => { live = false; };
  }, [contextItemId]);

  useEffect(() => {
    if (!contextVideoId || contextItemId) return;
    let live = true;
    void getCreatorVideo(contextVideoId)
      .then(video => {
        if (!video) throw new Error('This video is not available for a new post.');
        if (!live) return;
        setLockedVideo(video);
        setContextError('');
      })
      .catch(reason => { if (live) setContextError(reason instanceof Error ? reason.message : 'Could not load this video.'); })
      .finally(() => { if (live) setContextLoading(false); });
    return () => { live = false; };
  }, [contextItemId, contextVideoId]);

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file || !user) return;
    setImageUploading(true);
    setImageError('');
    try {
      const uploaded = await uploadPublicFile({
        file,
        folder: 'community-posts',
        userId: user.id,
      });
      setImageUrl(uploaded.publicUrl);
      setImageName(file.name);
    } catch (uploadError) {
      setImageError(getUploadErrorMessage(uploadError));
    } finally {
      setImageUploading(false);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || imageUploading || saving || (editId && !editReady)) return;
    if (contextLoading || contextError || (contextItemId && !lockedItem) || (contextVideoId && !lockedVideo)) return;
    if (!hasCommunityIdentity(profile)) {
      setSetupGateOpen(true);
      return;
    }
    if (!body.trim()) {
      setError('Please add a message.');
      return;
    }

    setSaving(true);
    setError('');

    try {
      if (editId) {
        const initialReference = !existingRelease ? selectedReferences.find(reference => reference.kind === 'item') : undefined;
        const updated = editId.startsWith('local-community-')
          ? updateLocalCommunityPost(editId, body, imageUrl || null, initialReference)
          : await updateDiscussion(editId, user.id, body, imageUrl || null, initialReference?.id);
        if (!updated) throw new Error('Could not update this post.');
        router.push(`/community/thread/${updated.slug || updated.id}`);
        return;
      }
      const created = await createCommunityPost({
        body: lockedVideo ? `@${lockedVideo.title} ${body.trim()}` : body.trim(),
        intent: 'general',
        references: lockedItem ? [communityItemReference(lockedItem)] : selectedReferences,
        imageUrl: imageUrl || null,
      });
      setSaving(false);
      router.push(`/community/thread/${created.slug || created.id}`);
    } catch (insertError) {
      setSaving(false);
      setError(insertError instanceof Error ? insertError.message : editId ? 'Could not update this post.' : 'Could not create this post.');
      return;
    }
  }

  if (loading || !user || contextLoading || editLoading) {
    return <PageShell><div className="ui44-loading-shell" role="status" aria-label="Loading" /></PageShell>;
  }

  return (
    <PageShell>
      <div className="community-v11-composer-layer community-new-page-layer">
        <form id="community-new-form" className="community-v11-composer community-new-composer ui44-panel ui44-panel-glass" onSubmit={handleSubmit} aria-labelledby="community-new-title">
          <div className="community-v11-composer-heading">
            <OS44Button className="community-v11-composer-cancel" onClick={() => router.push(returnTo)}>Cancel</OS44Button>
            <h1 id="community-new-title">{editId ? 'Edit Post' : 'New Post'}</h1>
            <OS44Button type="submit" className="community-v11-composer-post" disabled={saving || imageUploading || Boolean(contextError) || Boolean(editId && !editReady) || !body.trim()}>{saving ? (editId ? 'Saving…' : 'Posting…') : editId ? 'Save' : 'Post'}</OS44Button>
          </div>

          <input id={imageInputId} className="ui44-file-input-hidden" type="file" accept="image/*" onChange={handleImageChange} disabled={imageUploading || saving} />
          {imageError ? <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">{imageError}</div> : null}
          <div className={`community-new-composer-editor${imageUrl ? ' has-image' : ''}`}>
            {imageUrl ? (
              <div className="community-v11-composer-image-preview">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={imageUrl} alt={imageName ? `Attached image: ${imageName}` : 'Attached image'} />
                <button
                  type="button"
                  aria-label="Remove attached image"
                  onClick={() => { setImageUrl(''); setImageName(''); }}
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                </button>
              </div>
            ) : null}
            <textarea
              id="community-new-body"
              className="ui44-input ui44-textarea ui44-input-bare"
              value={body}
              onChange={event => setBody(event.target.value)}
              placeholder="What&apos;s on your mind?"
              rows={6}
              autoFocus
              disabled={saving}
            />
          </div>

          {!imageUrl ? (
            <div className="community-attach-image-field">
              <label className="community-attach-image-control" htmlFor={imageInputId}>
                <svg viewBox="0 0 24 24" focusable="false" aria-hidden="true">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <circle cx="8" cy="10" r="1.4" />
                  <path d="m5.5 17 4.2-4.2 3.2 3.1 2.2-2.2 3.4 3.3" />
                </svg>
                <span>{imageUploading ? 'Uploading Image...' : 'Attach Image'}</span>
              </label>
            </div>
          ) : null}

          <CommunityMentionSelect
            items={items ?? []}
            value={selectedReferences.find(reference => reference.kind === 'item')?.id ?? ''}
            disabled={Boolean((editId && (!editReady || existingRelease)) || lockedItem || lockedVideo)}
            lockedLabel={lockedItem?.title ?? lockedVideo?.title ?? (existingRelease ? 'Release already mentioned' : undefined)}
            onChange={itemId => {
              const item = items?.find(candidate => candidate.id === itemId);
              setSelectedReferences(item ? [communityItemReference(item)] : []);
            }}
          />
          {mentionLoadError ? <div className="community-v11-composer-upload-status" role="status">Could not load releases.</div> : null}

          {(error || contextError) && <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error" role="alert">{error || contextError}</div>}
        </form>
      </div>
      <CommunitySetupGate open={setupGateOpen} onClose={() => setSetupGateOpen(false)} />
    </PageShell>
  );
}
