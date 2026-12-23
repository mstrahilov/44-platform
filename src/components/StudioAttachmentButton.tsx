'use client';

import type { ReactNode } from 'react';
import { StudioTrackField } from '@/components/StudioTrackField';

export function StudioAttachmentButton({ kind, onClick, children }: {
  kind: 'video' | 'release';
  onClick: () => void;
  children?: ReactNode;
}) {
  return <StudioTrackField filled={Boolean(children)} onClick={onClick} leading={
    kind === 'video'
      ? <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9 5 3-5 3z" /></svg>
      : <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3" /><circle cx="12" cy="12" r="3" /></svg>
  }>
    {children || (kind === 'video' ? 'Attach video' : 'Attach release')}
  </StudioTrackField>;
}
