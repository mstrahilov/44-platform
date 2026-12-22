'use client';

import { GlobalSearchResults } from '@/components/GlobalSearchResults';
import { useTopbarBack } from '@/components/TopbarContext';

export default function SearchPage() {
  useTopbarBack({ href: '/', label: 'Home', alwaysNavigate: true });
  return <GlobalSearchResults />;
}
