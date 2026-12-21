'use client';

import type { ReactNode } from 'react';
import { FilterPopover } from '@/components/FilterPopover';
import { PaperMenuItem } from '@/components/PaperMenu';

export type ActionPopoverAction = {
  id: string;
  label: string;
  onSelect?: () => void;
  disabled?: boolean;
  danger?: boolean;
};

/** Shared compact command popover. Trigger/positioning stays with the owner. */
export function ActionPopover({
  label,
  actions,
  extra,
}: {
  label: string;
  actions: ActionPopoverAction[];
  extra?: ReactNode;
}) {
  return (
    <FilterPopover label={label} hideTrigger popoverClassName="ui44-action-popover">
      {({ close }) => (
        <div role="menu" aria-label={label}>
          {extra}
          {actions.map(action => (
            <PaperMenuItem
              key={action.id}
              role="menuitem"
              disabled={action.disabled}
              className={action.danger ? 'ui44-paper-menu-item-danger' : undefined}
              onClick={() => { close(); action.onSelect?.(); }}
            >
              {action.label}
            </PaperMenuItem>
          ))}
        </div>
      )}
    </FilterPopover>
  );
}
