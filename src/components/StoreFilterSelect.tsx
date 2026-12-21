'use client';

import { useEffect, useId, useRef, useState } from 'react';

export type StoreFilterOption = { value: string; label: string };

export function StoreFilterSelect({
  value,
  options,
  onChange,
  ariaLabel,
  active = false,
}: {
  value: string;
  options: StoreFilterOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  active?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const selected = options.find(option => option.value === value) ?? options[0];

  useEffect(() => {
    if (!open) return;
    const closeOnOutsideInteraction = (event: MouseEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', closeOnOutsideInteraction);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('mousedown', closeOnOutsideInteraction);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  return (
    <div ref={rootRef} data-value={value} className={`ui44-select-control store-filter-custom-select${active ? ' store-filter-custom-select-active' : ''}`}>
      <button
        type="button"
        className="ui44-input ui44-input-select store-filter-select-button"
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        onClick={() => setOpen(current => !current)}
        onKeyDown={event => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {selected?.label ?? ''}
      </button>
      <span className="ui44-select-caret" aria-hidden="true" />
      {open ? (
        <div id={listboxId} className="store-filter-options" role="listbox" aria-label={ariaLabel}>
          {options.map(option => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              className={`store-filter-option${option.value === value ? ' store-filter-option-selected' : ''}`}
              onClick={() => {
                onChange(option.value);
                setOpen(false);
              }}
            >
              <span className="store-filter-option-check" aria-hidden="true" />
              {option.label}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
