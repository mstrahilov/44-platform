'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Ui44RowChevron } from '@/components/ui44/Rows';
import { Ui44RowCopy } from '@/components/ui44/Rows';
import { Ui44Panel } from '@/components/ui44/Spacing';
import { AccountIcon } from '@/components/YouApp';
import { EmptyMessage, HubHero, PageShell, ProductGrid, RouteLoading, SectionHeader } from '@/components/Ui';
import { PublicArtwork, CATALOG_ARTWORK_SIZES } from '@/components/PublicArtwork';
import { useAuth } from '@/lib/useAuth';
import { listSavedMusicReleases, type SavedMusicRelease } from '@/lib/domain/library';

const libraryViews = [
  { title: 'Playlists', href: '/library/playlists', icon: 'playlists' },
  { title: 'Releases', href: '/library/releases', icon: 'albums' },
  { title: 'Creators', href: '/library/creators', icon: 'creator' },
  { title: 'Tracks', href: '/library/tracks', icon: 'tracks' },
] as const;

export default function LibraryApp() {
  const { user, loading: authLoading } = useAuth();
  const [recentReleases, setRecentReleases] = useState<SavedMusicRelease[]>([]);
  const [releasesLoadedFor, setReleasesLoadedFor] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading || !user) return;
    let active = true;
    void listSavedMusicReleases(user.id).then(rows => {
      if (active) setRecentReleases([...rows].sort((left, right) => right.saved_at.localeCompare(left.saved_at)).slice(0, 8));
    }).catch(() => {
      if (active) setRecentReleases([]);
    }).finally(() => {
      if (active) setReleasesLoadedFor(user.id);
    });
    return () => { active = false; };
  }, [authLoading, user]);

  if (authLoading) return <RouteLoading label="Loading Library" />;
  if (!user) return <PageShell><main className="app-page"><HubHero title="Library" /><EmptyMessage>Log in to save music to your Library.</EmptyMessage></main></PageShell>;

  return <PageShell><main className="app-page library-app-page library-home-page">
    <HubHero title="Library" />
    <Ui44Panel className="library-home-navigation you-navigation ui44-list-surface" aria-label="Library collections">
      {libraryViews.map(view => <Link key={view.href} className="you-navigation-row ui44-list-row ui44-list-row-interactive" href={view.href}>
        <span className="you-navigation-icon" aria-hidden="true"><AccountIcon name={view.icon} /></span>
        <Ui44RowCopy className="you-navigation-copy"><strong>{view.title}</strong></Ui44RowCopy>
        <Ui44RowChevron className="you-navigation-chevron" />
      </Link>)}
    </Ui44Panel>
    {releasesLoadedFor === user.id && recentReleases.length ? <section className="library-recently-added" aria-labelledby="library-recently-added-title">
      <SectionHeader title="Recently Added" />
      <ProductGrid className="store-mobile-shelf">
        {recentReleases.map(release => <Link className="product-tile ui44-catalog-card" href={`/library/music/${release.item_id}`} key={release.item_id}>
          <span className="product-tile-art product-tile-art-square ui44-catalog-art">{release.product.cover_url || release.product.hero_url ? <PublicArtwork src={release.product.cover_url || release.product.hero_url || ''} alt="" sizes={CATALOG_ARTWORK_SIZES} /> : null}</span>
          <span className="product-tile-info ui44-catalog-copy"><span className="product-tile-title ui44-catalog-title ui44-catalog-title-single-line">{release.product.title}</span><span className="product-tile-subtitle ui44-catalog-subheadline">{release.product.creators?.display_name || release.product.creator || '44 Creator'}</span></span>
        </Link>)}
      </ProductGrid>
    </section> : null}
  </main></PageShell>;
}
