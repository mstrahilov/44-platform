'use client';

import { useMemo, useState } from 'react';
import { HubHero, PageShell } from '@/components/Ui';
import { useTopbarMobileTrailingAction } from '@/components/TopbarContext';
import VideosBrowseApp from '@/components/VideosBrowseApp';
import { MobileBrowseTabs } from '@/components/MobileBrowseTabs';

export default function VideosBrowsePage() {
  const [filterActive, setFilterActive] = useState(false);
  const filterButton = useMemo(() => <button
    type="button"
    data-filter-popover-trigger="true"
    aria-label="Filter Videos"
    aria-pressed={filterActive}
    className={`ui44-symbol-button ui44-symbol-button-filter page-filter-button${filterActive ? ' page-filter-button-has-selection' : ''}`}
    onClick={() => window.dispatchEvent(new CustomEvent('44:toggle-filter-popover', { detail: { label: 'Filter Videos' } }))}
  ><span className="page-filter-icon" aria-hidden="true"><i /><i /><i /></span></button>, [filterActive]);
  useTopbarMobileTrailingAction(filterButton);
  return <PageShell><main className="app-page store-app-page store-standalone-browse">
    <HubHero title="Videos" actions={<div className="page-header-tools">{filterButton}</div>} />
    <MobileBrowseTabs active="videos" />
    <VideosBrowseApp onFilterActiveChange={setFilterActive} />
  </main></PageShell>;
}
