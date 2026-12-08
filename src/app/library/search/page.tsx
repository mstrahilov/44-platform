'use client';

import { useState, useSyncExternalStore } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { LibrarySearchResults } from '@/components/LibrarySearchResults';
import { MobileSearchOverlay } from '@/components/MobileSearchOverlay';
import { PageShell } from '@/components/Ui';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import { useAuth } from '@/lib/useAuth';

function subscribeViewport(onChange: () => void) {
  const media = window.matchMedia('(max-width: 768px)');
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
}

function isMobileViewport() {
  return window.matchMedia('(max-width: 768px)').matches;
}

export default function LibrarySearchPage() {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const [query, setQuery] = useState(() => params.get('q') || '');
  const mobile = useSyncExternalStore(subscribeViewport, isMobileViewport, () => false);
  if (mobile) return <MobileSearchOverlay open libraryScope viewerId={user?.id ?? null} value={query}
    onValueChange={setQuery} onClose={() => router.push('/library')}
    onSubmit={() => undefined} />;
  return <PageShell><main className="app-page library-search-page">
    <Ui44TextInput type="search" value={query} onChange={event => setQuery(event.target.value)}
      placeholder="Search Library" aria-label="Search Library" autoFocus />
    <LibrarySearchResults query={query} />
  </main></PageShell>;
}
