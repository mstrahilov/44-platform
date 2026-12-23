'use client';

import { SectionTab, SectionTabs } from '@/components/SectionTabs';

type BrowseTab = 'featured' | 'music' | 'videos' | 'creators';

export function MobileBrowseTabs({ active }: { active: BrowseTab | 'assets' }) {
  return <SectionTabs ariaLabel="Browse categories" className="mobile-browse-tabs" toolbarSpacing>
    {([
      ['featured', 'Featured', '/'],
      ['music', 'Music', '/music'],
      ['videos', 'Videos', '/videos'],
      ['creators', 'Creators', '/creators'],
    ] as const).map(([id, label, href]) => <SectionTab key={id} href={href} active={active === id}>{label}</SectionTab>)}
  </SectionTabs>;
}
