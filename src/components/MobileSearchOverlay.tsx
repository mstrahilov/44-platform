'use client';

import { useEffect } from 'react';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import { LibrarySearchResults } from '@/components/LibrarySearchResults';
import { GlobalSearchResults } from '@/components/GlobalSearchResults';

export function MobileSearchOverlay({
  open, value, onValueChange, onClose, onSubmit, libraryScope = false,
}: {
  open: boolean;
  value: string;
  onValueChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (value: string, href?: string) => void;
  libraryScope?: boolean;
  viewerId: string | null;
}) {
  useEffect(() => {
    if (!open) return;
    document.body.classList.add('os-mobile-search-active');
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('os-mobile-search-active');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, open]);

  if (!open) return null;

  return (
    <div className="os-mobile-search-overlay os-mobile-search-overlay-home" role="dialog" aria-modal="true" aria-label={libraryScope ? 'Search Library' : 'Search 44OS'}>
      <div className="app-environment-image" aria-hidden="true" />
      <form className="os-mobile-search-overlay-bar" role="search" onSubmit={event => {
        event.preventDefault();
        if (!libraryScope && value.trim()) onSubmit(value);
      }}>
        <button type="button" className="os-mobile-search-overlay-back" aria-label="Close search" onClick={onClose}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="os-mobile-search-overlay-field ui44-composed-field ui44-composed-field-search">
          <span className="os-icon os-icon-search os-icon-sm" aria-hidden="true" />
          <Ui44TextInput
            surface="bare" type="search" enterKeyHint="search" autoComplete="off" autoFocus
            value={value} onChange={event => onValueChange(event.target.value)}
            placeholder={libraryScope ? 'Search Library' : 'Search'}
            aria-label={libraryScope ? 'Search Library' : 'Search 44OS'}
          />
        </div>
      </form>
      {libraryScope ? <div className="os-library-search-results">
        <LibrarySearchResults query={value} onOpen={onClose} />
      </div> : <div className="os-library-search-results" onClickCapture={event => {
        if ((event.target as Element).closest('a[href]')) onClose();
      }}>
        <GlobalSearchResults liveQuery={value} />
      </div>}
    </div>
  );
}
