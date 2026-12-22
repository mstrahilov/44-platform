'use client';

import { Ui44SelectInput } from '@/components/ui44/Inputs';
import { COMMUNITY_INTENT_LABELS, COMMUNITY_POST_TAG_OPTIONS, type CommunityCatalogItem, type CommunityIntent } from '@/lib/communityV11';
import { useEffect, useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';

export function MentionPickerScreen({ title, searchLabel, query, onQueryChange, onClose, children }: {
  title: string;
  searchLabel: string;
  query: string;
  onQueryChange: (query: string) => void;
  onClose: () => void;
  children: ReactNode;
}) {
  const closeRef = useRef(onClose);
  useEffect(() => { closeRef.current = onClose; }, [onClose]);
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeRef.current();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, []);
  return (
    <div className="community-mention-picker-screen" role="dialog" aria-label={title}>
      <header className="community-mention-picker-screen-header">
        <button type="button" className="community-mention-picker-close" aria-label="Close picker" onClick={onClose}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
        </button>
        <h2>{title}</h2><span aria-hidden="true" />
      </header>
      <div className="community-mention-picker-screen-content">
        <label className="community-mention-picker-search library-search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 5 5" /></svg>
          <input autoFocus type="search" value={query} onChange={event => onQueryChange(event.target.value)}
            placeholder={searchLabel} aria-label={searchLabel} />
        </label>
        {children}
      </div>
    </div>
  );
}

export function CommunityPostTagSelect({
  value,
  canPostUpdate,
  onChange,
}: {
  value: CommunityIntent | '';
  canPostUpdate: boolean;
  onChange: (value: CommunityIntent | '') => void;
}) {
  const selectId = useId();
  return (
    <div className="community-post-tag-field dashboard-field">
      <label className="dashboard-field-label" htmlFor={selectId}>Post Tag</label>
      <Ui44SelectInput
        id={selectId}
        value={value}
        onChange={event => onChange(event.target.value as CommunityIntent | '')}
      >
        <option value="">Select a tag (Optional)</option>
        {COMMUNITY_POST_TAG_OPTIONS.map(option => (
          <option key={option} value={option} disabled={option === 'update' && !canPostUpdate}>
            {COMMUNITY_INTENT_LABELS[option]}
          </option>
        ))}
      </Ui44SelectInput>
      {value ? (
        <button type="button" className="community-post-tag-remove" onClick={() => onChange('')}>
          <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 4 12 12M16 4 4 16" /></svg>
          Remove Tag
        </button>
      ) : null}
    </div>
  );
}

export function CommunityMentionSelect({
  items,
  value,
  disabled = false,
  lockedLabel,
  onChange,
}: {
  items: CommunityCatalogItem[];
  value: string;
  disabled?: boolean;
  lockedLabel?: string;
  onChange: (itemId: string) => void;
}) {
  const selectId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const hasValueOption = items.some(item => item.id === value);
  const selectedItem = items.find(item => item.id === value);
  const displayLabel = selectedItem?.title || (lockedLabel && !hasValueOption ? lockedLabel : 'Mention Release');
  const selectedCreator = selectedItem?.creators?.display_name || selectedItem?.creator || '44 Creator';
  const canClearSelection = Boolean(selectedItem) && !disabled;

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [open]);

  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filteredItems = normalizedQuery
    ? items.filter(item => `${item.title} ${item.creators?.display_name || item.creator || ''}`.toLocaleLowerCase().includes(normalizedQuery))
    : items;

  return (
    <div ref={rootRef} className="community-mention-field dashboard-field">
      <div className="community-mention-picker">
        <button
          id={selectId}
          type="button"
          className={`community-mention-picker-trigger${selectedItem ? ' has-selection' : ''}${selectedItem?.cover_url ? ' has-artwork' : ''}`}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={canClearSelection ? 'Clear selected release' : 'Mention Release'}
          onClick={() => {
            if (canClearSelection) {
              onChange('');
              setOpen(false);
              setQuery('');
              return;
            }
            setOpen(current => !current);
            setQuery('');
          }}
        >
          {selectedItem?.cover_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="community-mention-picker-leading-artwork" src={selectedItem.cover_url} alt="" />
          ) : <span className="community-mention-picker-leading-icon" aria-hidden="true">@</span>}
          {selectedItem ? (
            <span className="community-mention-picker-trigger-copy">
              <strong>{displayLabel}</strong>
              <small>{selectedCreator}</small>
            </span>
          ) : <span className="community-mention-picker-trigger-label">{displayLabel}</span>}
          {canClearSelection ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg> : <span aria-hidden="true" />}
        </button>
        {open ? (
          <MentionPickerScreen title="Select Release" searchLabel="Search releases" query={query} onQueryChange={setQuery} onClose={() => setOpen(false)}>
              <div className="community-mention-picker-list" role="listbox" aria-label="Releases">
              {lockedLabel && !hasValueOption ? (
                <button type="button" className="community-mention-picker-row" onClick={() => { onChange(''); setOpen(false); }}>
                  <span className="community-mention-picker-artwork" aria-hidden="true">44</span>
                  <span className="community-mention-picker-copy"><strong>{lockedLabel}</strong><small>Release</small></span>
                </button>
              ) : null}
              {filteredItems.map(item => {
                const creator = item.creators?.display_name || item.creator || '44 Creator';
                return (
                  <button
                    type="button"
                    role="option"
                    aria-selected={item.id === value}
                    className={`community-mention-picker-row${item.id === value ? ' is-selected' : ''}`}
                    key={item.id}
                    onClick={() => { onChange(item.id); setOpen(false); setQuery(''); }}
                  >
                    {item.cover_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={item.cover_url} alt="" />
                    ) : <span className="community-mention-picker-artwork" aria-hidden="true">44</span>}
                    <span className="community-mention-picker-copy"><strong>{item.title}</strong><small>{creator}</small></span>
                    {item.id === value ? <span className="community-mention-picker-check" aria-hidden="true">✓</span> : null}
                  </button>
                );
              })}
              {!filteredItems.length && !(lockedLabel && !hasValueOption) ? <p className="community-mention-picker-empty">No releases found.</p> : null}
              </div>
          </MentionPickerScreen>
        ) : null}
      </div>
    </div>
  );
}
