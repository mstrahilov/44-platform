'use client';

import type { ReactNode } from 'react';

/** Selected Studio attachment, styled like the Community mention control. */
export function StudioSelectedAttachment({ artwork, title, subtitle, removeLabel, onRemove, disabled = false }: {
  artwork: string | null;
  title: ReactNode;
  subtitle?: string;
  removeLabel: string;
  onRemove?: () => void;
  disabled?: boolean;
}) {
  return <div className="community-mention-picker-trigger has-artwork studio-selected-attachment">
    {artwork ? <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="community-mention-picker-leading-artwork" src={artwork} alt="" />
    </> : <span className="community-mention-picker-leading-artwork studio-selected-attachment-placeholder" aria-hidden="true">44</span>}
    <span className="community-mention-picker-trigger-copy"><strong>{title}</strong>{subtitle ? <small>{subtitle}</small> : null}</span>
    {onRemove ? <button type="button" className="studio-selected-attachment-remove" aria-label={removeLabel} disabled={disabled} onClick={onRemove}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
    </button> : <span aria-hidden="true" />}
  </div>;
}
