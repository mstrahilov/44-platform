'use client';

import { useSyncExternalStore } from 'react';

const mobileQuery = '(max-width: 768px)';

function subscribe(listener: () => void) {
  const media = window.matchMedia(mobileQuery);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
}

export function useMobileViewport() {
  return useSyncExternalStore(subscribe, () => window.matchMedia(mobileQuery).matches, () => false);
}
