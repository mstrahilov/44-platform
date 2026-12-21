'use client';

import { FilterPopover } from '@/components/FilterPopover';
import { PaperMenuItem } from '@/components/PaperMenu';
import type { ReactNode } from 'react';

export type OptionPopoverOption = {
  value: string;
  label: string;
  disabled?: boolean;
  danger?: boolean;
};

/**
 * Shared mobile popover for a single set of mutually exclusive options.
 * Multi-field catalog filters use FilterPopover + StoreFilterSelect instead.
 */
export function OptionPopover({
  label,
  value,
  options,
  onSelect,
  active = false,
  extra,
}: {
  label: string;
  value: string;
  options: OptionPopoverOption[];
  onSelect: (value: string) => void;
  active?: boolean;
  extra?: ReactNode;
}) {
  return (
    <FilterPopover label={label} active={active} hideTrigger popoverClassName="ui44-option-popover">
      {({ close }) => (
        <div role="menu" aria-label={label}>
          {extra}
          {options.map(option => (
            <PaperMenuItem
              key={option.value}
              role="menuitemradio"
              aria-checked={value === option.value}
              disabled={option.disabled}
              selected={value === option.value}
              className={`ui44-option-menu-item${option.danger ? ' ui44-option-menu-item-danger' : ''}`}
              onClick={() => {
                onSelect(option.value);
                close();
              }}
            >
              <span className="ui44-option-menu-check" aria-hidden="true">✓</span>
              <span>{option.label}</span>
            </PaperMenuItem>
          ))}
        </div>
      )}
    </FilterPopover>
  );
}
