'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { EmptyMessage, PageShell, RouteLoading } from '@/components/Ui';
import { AdminAccessBoundary } from '@/components/admin/AdminPrimitives';
import { getAdminContentDetail, type AdminContentDetail } from '@/lib/domain/adminOperations';
import { PublicArtwork } from '@/components/PublicArtwork';
import { ReleaseArtworkAtmosphere } from '@/components/ReleaseArtworkAtmosphere';

export default function AdminSocialMediaDetailApp({ itemId, returnHref }: { itemId: string; returnHref: string }) {
  return <AdminAccessBoundary><SocialMediaCapture itemId={itemId} returnHref={returnHref} /></AdminAccessBoundary>;
}

function SocialMediaCapture({ itemId, returnHref }: { itemId: string; returnHref: string }) {
  const [detail, setDetail] = useState<AdminContentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError('');
    void getAdminContentDetail(itemId).then(result => {
      if (!alive) return;
      setDetail(result);
      setLoading(false);
    }).catch(loadError => {
      if (!alive) return;
      setError(loadError instanceof Error ? loadError.message : 'Could not load this release.');
      setLoading(false);
    });
    return () => { alive = false; };
  }, [itemId]);

  if (loading) return <PageShell><main className="admin-social-capture-page"><RouteLoading label="Loading release" /></main></PageShell>;
  if (!detail) return <PageShell><main className="admin-social-capture-page"><CaptureBackLink href={returnHref} /><EmptyMessage>{error || 'Release not found.'}</EmptyMessage></main></PageShell>;

  const item = detail.item;
  const artwork = item.cover_url || item.hero_url;
  const creator = detail.creator?.display_name || detail.creator?.username || item.creator;
  const metadata = [humanize(item.item_type || item.experience_type), item.year || (item.release_date ? new Date(item.release_date).getFullYear() : null)]
    .filter(Boolean)
    .join(' • ');

  return <PageShell><main className="admin-social-capture-page">
    {artwork ? <ReleaseArtworkAtmosphere artworkUrl={artwork} /> : null}
    <CaptureBackLink href={returnHref} />
    <section className="admin-social-capture-content" aria-label={`${item.title} social media preview`}>
      <div className="admin-social-capture-artwork">
        {artwork ? <PublicArtwork src={artwork} alt={`${item.title} artwork`} sizes="min(78vw, 360px)" loading="eager" /> : <span aria-hidden="true">44</span>}
      </div>
      <h1>{item.title}</h1>
      <p className="admin-social-capture-creator">{creator}</p>
      {metadata ? <p className="admin-social-capture-metadata">{metadata}</p> : null}
    </section>
  </main></PageShell>;
}

function CaptureBackLink({ href }: { href: string }) {
  return <Link href={href} className="admin-social-capture-back ui44-symbol-button ui44-symbol-button-back os-topbar-back" aria-label="Back to Social Media" title="Social Media">
    <svg width="18" height="18" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M13 5l-6 6 6 6" />
    </svg>
  </Link>;
}

function humanize(value: string) {
  return value.replace(/[_-]+/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
}
