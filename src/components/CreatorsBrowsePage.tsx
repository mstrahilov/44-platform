'use client';

import { useEffect, useMemo, useState } from 'react';
import { CreatorCarousel } from '@/components/CreatorCarousel';
import { HubHero, PageShell, RouteLoading } from '@/components/Ui';
import { listAllDiscoveryCreators, type DiscoveryCreator } from '@/lib/domain/catalog';
import { MobileBrowseTabs } from '@/components/MobileBrowseTabs';
import { FilterPopover } from '@/components/FilterPopover';
import { StoreFilterSelect } from '@/components/StoreFilterSelect';
import { useTopbarMobileTrailingAction } from '@/components/TopbarContext';

type CreatorSort = 'recently-joined' | 'alphabetical';

export default function CreatorsBrowsePage() {
  const [creators, setCreators] = useState<DiscoveryCreator[] | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [sort, setSort] = useState<CreatorSort>('recently-joined');
  const filterButton = useMemo(() => <button
    type="button"
    data-filter-popover-trigger="true"
    aria-label="Filter Creators"
    aria-pressed={sort !== 'recently-joined'}
    className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${sort !== 'recently-joined' ? ' page-filter-button-has-selection' : ''}`}
    onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Creators' } }))}
  ><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>, [sort]);
  useTopbarMobileTrailingAction(filterButton);

  const sortedCreators = useMemo(() => creators && [...creators].sort((a, b) => {
    const name = (profile: DiscoveryCreator) => profile.display_name || profile.username || '';
    const alphabetical = name(a).localeCompare(name(b), undefined, { sensitivity: 'base' }) || a.id.localeCompare(b.id);
    return sort === 'alphabetical' ? alphabetical : (Date.parse(b.created_at) || 0) - (Date.parse(a.created_at) || 0) || alphabetical;
  }), [creators, sort]);

  useEffect(() => {
    let active = true;
    void listAllDiscoveryCreators().then(rows => {
      if (active) setCreators(rows);
    }).catch(() => { if (active) setError(true); });
    return () => { active = false; };
  }, [attempt]);

  if (creators === null && !error) return <RouteLoading label="Loading Creators" />;

  return <PageShell><main className="app-page store-app-page store-standalone-browse">
    <HubHero title="Creators" actions={<div className="page-header-tools">{filterButton}</div>} />
    <MobileBrowseTabs active="creators" />
    <FilterPopover label="Filter Creators" active={sort !== 'recently-joined'} hideTrigger popoverClassName="store-filter-popover">
      {() => <label className="store-filter-group store-filter-group-inline">
        <span className="store-filter-select-row">
          <span className="os-icon os-icon-filter-sort" aria-hidden="true" />
          <StoreFilterSelect ariaLabel="Sort by" value={sort} active={sort !== 'recently-joined'}
            onChange={value => setSort(value as CreatorSort)} options={[
              { value: 'recently-joined', label: 'Recently Joined' },
              { value: 'alphabetical', label: 'Alphabetical' },
            ]} />
        </span>
      </label>}
    </FilterPopover>
    {error ? <div role="alert">Could not load creators. <button type="button" onClick={() => { setError(false); setAttempt(value => value + 1); }}>Try again</button></div>
      : !sortedCreators?.length ? <p>No creators are available yet.</p>
      : <CreatorCarousel creators={sortedCreators} grid />}
  </main></PageShell>;
}
