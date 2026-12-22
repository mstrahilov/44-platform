'use client';

import Link from 'next/link';
import { createPortal } from 'react-dom';
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { PaperMenu, PaperMenuItem } from '@/components/PaperMenu';

export type ContextualAction = {
  id: string;
  label: string;
  kind?: 'item';
  href?: string;
  onSelect?: () => void;
  disabled?: boolean;
  danger?: boolean;
  icon?: ReactNode;
  download?: boolean;
  external?: boolean;
};

export type ContextualEntry = ContextualAction | { kind: 'divider'; id: string };

/** Shared command surface. An anchor enables a viewport-clamped portal. */
export function ContextualPopover({ label, actions, onClose, anchor, className = '' }: {
  label: string;
  actions: ContextualEntry[];
  onClose: () => void;
  anchor?: HTMLElement | null;
  className?: string;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => { closeRef.current = onClose; }, [onClose]);

  useLayoutEffect(() => {
    if (!anchor || !menuRef.current) return;
    const rect = anchor.getBoundingClientRect();
    const menu = menuRef.current.getBoundingClientRect();
    const margin = 8;
    const below = rect.bottom + 4;
    const top = below + menu.height <= window.innerHeight - margin
      ? below : Math.max(margin, rect.top - menu.height - 4);
    const left = Math.max(margin, Math.min(window.innerWidth - menu.width - margin, rect.right - menu.width));
    setPosition({ top, left });
  }, [anchor]);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const triggerArea = anchor ?? menu.parentElement;
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && (menu?.contains(event.target) || triggerArea?.contains(event.target))) return;
      closeRef.current();
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape') return;
      closeRef.current();
      anchor?.focus();
    }
    function onScroll(event: Event) {
      if (event.target instanceof Node && menu?.contains(event.target)) return;
      if (anchor) closeRef.current();
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [anchor]);

  const menu = <PaperMenu
    ref={menuRef}
    className={`ui44-contextual-popover ${className}`}
    role="menu"
    aria-label={label}
    style={anchor ? { position: 'fixed', top: position?.top ?? 0, left: position?.left ?? 0, right: 'auto', bottom: 'auto', zIndex: 1000, visibility: position ? 'visible' : 'hidden' } : undefined}
    onClick={event => event.stopPropagation()}
    onKeyDown={event => {
      event.stopPropagation();
      if (event.key === 'Escape') { onClose(); anchor?.focus(); }
    }}
  >
    {actions.map(action => {
      if (action.kind === 'divider') return <div key={action.id} className="os-popover-divider" role="separator" />;
      const content = <>{action.icon ? <span className="os-topbar-overflow-action-icon" aria-hidden="true">{action.icon}</span> : null}{action.label}</>;
      const itemClass = `ui44-paper-menu-item${action.danger ? ' ui44-paper-menu-item-danger' : ''}`;
      const select = () => { onClose(); action.onSelect?.(); };
      if (action.href && !action.disabled) {
        return action.external || action.download ? <a key={action.id} className={itemClass} role="menuitem" href={action.href} target="_blank" rel="noreferrer" download={action.download || undefined} onClick={select}>{content}</a>
          : <Link key={action.id} className={itemClass} role="menuitem" href={action.href} onClick={select}>{content}</Link>;
      }
      return <PaperMenuItem key={action.id} role="menuitem" disabled={action.disabled} className={action.danger ? 'ui44-paper-menu-item-danger' : undefined} onClick={select}>{content}</PaperMenuItem>;
    })}
  </PaperMenu>;
  return anchor && typeof document !== 'undefined' ? createPortal(menu, document.body) : menu;
}
