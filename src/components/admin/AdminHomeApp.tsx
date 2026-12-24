'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { EmptyMessage, HubHero, PageShell, SectionHeader } from '@/components/Ui';
import { AdminAccessBoundary } from '@/components/admin/AdminPrimitives';
import { StudioAttachmentButton } from '@/components/StudioAttachmentButton';
import { StudioReleasePicker } from '@/components/StudioReleasePicker';
import { supabase } from '@/lib/supabase';
import {
  loadAdminHomeFeaturedState,
  setAdminHomeFeaturedItem,
  type AdminHomeFeaturedState,
} from '@/lib/domain/homeEditorial';

export default function AdminHomeApp() {
  return <AdminAccessBoundary><AdminHomeWorkspace /></AdminAccessBoundary>;
}

function AdminHomeWorkspace() {
  const [state, setState] = useState<AdminHomeFeaturedState | null>(null);
  const [itemId, setItemId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [releasePickerOpen, setReleasePickerOpen] = useState(false);
  const [status, setStatus] = useState('');
  const [creatorLink, setCreatorLink] = useState<{ itemId: string; href: string | null } | null>(null);

  useEffect(() => {
    let alive = true;
    void loadAdminHomeFeaturedState().then(nextState => {
      if (!alive) return;
      setState(nextState);
      setItemId(nextState.entries[0]?.item_id ?? nextState.candidates[0]?.item_id ?? '');
      setLoading(false);
    }).catch(error => {
      if (!alive) return;
      setStatus(error instanceof Error ? error.message : 'Could not load Home editorial controls.');
      setLoading(false);
    });
    return () => { alive = false; };
  }, []);

  const selection = useMemo(() => state?.candidates.find(candidate => candidate.item_id === itemId)
    ?? state?.entries.find(entry => entry.item_id === itemId), [itemId, state]);
  const selectedItemId = selection?.item_id ?? '';
  const creatorHref = creatorLink?.itemId === selectedItemId ? creatorLink.href : null;
  const releaseById = useMemo(() => new Map(
    [...(state?.candidates ?? []), ...(state?.entries ?? [])].map(release => [release.item_id, release]),
  ), [state]);
  const releaseChoices = useMemo(() => [...new Map(
    [...(state?.candidates ?? []), ...(selection ? [selection] : [])].map(release => [release.item_id, release]),
  ).values()].map(release => ({ id: release.item_id, title: release.title, cover_url: release.cover_url, item_type: 'Release' })), [selection, state]);

  useEffect(() => {
    let active = true;
    if (!selectedItemId) return () => { active = false; };
    void (async () => {
      try {
        const { data } = await supabase.from('catalog_items').select('creators:profiles!author_id(username,slug)').eq('id', selectedItemId).maybeSingle();
        if (!active) return;
        const creator = data?.creators;
        const profileKey = creator?.username || creator?.slug;
        setCreatorLink({ itemId: selectedItemId, href: profileKey ? `/profile/${encodeURIComponent(profileKey)}` : null });
      } catch {
        if (active) setCreatorLink({ itemId: selectedItemId, href: null });
      }
    })();
    return () => { active = false; };
  }, [selectedItemId]);

  async function selectFeaturedRelease(nextItemId: string) {
    if (!nextItemId || saving) return;
    setReleasePickerOpen(false);
    if (state?.entries.length === 1 && state.entries[0]?.item_id === nextItemId) return;
    setSaving(true);
    setStatus('Updating featured release…');
    try {
      const nextState = await setAdminHomeFeaturedItem(nextItemId, 'Not applicable');
      setState(nextState);
      setItemId(nextState.entries[0]?.item_id ?? nextItemId);
      setStatus('Featured release updated.');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Could not update the featured release.');
    } finally {
      setSaving(false);
    }
  }

  return <PageShell><main className="dashboard-page admin-page admin-home-page" aria-label="Featured Release">
    <HubHero title="Featured Release" hideDivider className="admin-home-page-header" />
    {loading ? <EmptyMessage status>Loading…</EmptyMessage> : null}
    {status ? <div className="dashboard-status ui44-status" role="status">{status}</div> : null}
    {state ? <>
      <section className="dashboard-section admin-home-featured">
        {selection ? <div className="admin-home-preview">
          {selection.cover_url ? <Image className="admin-home-preview-artwork" src={selection.cover_url} alt="" width={800} height={800} unoptimized /> : <span className="admin-home-preview-empty" aria-hidden="true">44</span>}
          <div className="admin-home-preview-copy">
            <h2>{selection.title}</h2>
            {creatorHref ? <Link href={creatorHref} className="admin-home-preview-artist">{selection.creator_name}</Link> : <p className="admin-home-preview-artist">{selection.creator_name}</p>}
          </div>
        </div> : null}
        <StudioAttachmentButton kind="release" onClick={() => setReleasePickerOpen(true)}>Select Release</StudioAttachmentButton>
      </section>
      <section className="dashboard-section">
        <SectionHeader title="Change log" description="The latest audited featured release changes." />
        {state.history.length ? <div className="dashboard-list-surface ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip admin-home-history-list">{state.history.map(entry => {
          const featuredItem = entry.new_items?.[0];
          const artwork = featuredItem ? releaseById.get(featuredItem.item_id)?.cover_url : null;
          return <div className="dashboard-list-row studio-overview-row admin-home-history-row" key={entry.id}>
            <span className="studio-overview-artwork" aria-hidden="true">
              {artwork ? <Image className="studio-overview-artwork-image" src={artwork} alt="" width={56} height={56} unoptimized /> : null}
            </span>
            <span className="admin-home-history-copy">
              <strong className="admin-home-history-title">{featuredItem?.title ?? 'Featured release updated'}</strong>
              <span className="admin-home-history-creator">{featuredItem?.creator_name ?? 'Featured release removed'}</span>
              <span className="admin-home-history-meta">Updated by <strong>{entry.changed_by}</strong> on {formatHomeHistoryDate(entry.created_at)}</span>
            </span>
          </div>;
        })}</div> : <EmptyMessage>No Home editorial changes have been recorded.</EmptyMessage>}
      </section>
    </> : null}
    {releasePickerOpen && state ? <StudioReleasePicker
      title="Select Release"
      releases={releaseChoices}
      selectedId={itemId}
      onSelect={release => { void selectFeaturedRelease(release.id); }}
      onClose={() => setReleasePickerOpen(false)}
    /> : null}
  </main></PageShell>;
}

function formatHomeHistoryDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return new Intl.DateTimeFormat('en-US', {
    month: '2-digit',
    day: '2-digit',
    year: '2-digit',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}
