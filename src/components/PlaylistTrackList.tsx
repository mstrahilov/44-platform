'use client';

import Link from 'next/link';
import { useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent } from 'react';
import { Ui44OverflowTrackTitle } from '@/components/ui44/OverflowTrackTitle';
import { ContextualPopover } from '@/components/ContextualPopover';

export type PlaylistTrackAction = {
  id: string;
  label: string;
  onSelect?: () => void;
  href?: string;
  download?: boolean;
  disabled?: boolean;
};

export type PlaylistTrackListRow = {
  id: string;
  number: number;
  title: string;
  artist?: string;
  artistHref?: string;
  collaborators?: Array<{ name: string; href: string }>;
  playable?: boolean;
  onPlay?: () => void;
  active?: boolean;
  playing?: boolean;
  actions: PlaylistTrackAction[];
  onContextMenu?: (event: MouseEvent<HTMLDivElement>) => void;
};

export function PlaylistTrackList({ rows, label, className = '' }: { rows: PlaylistTrackListRow[]; label: string; className?: string }) {
  const [openMenu, setOpenMenu] = useState<{ id: string; anchor: HTMLButtonElement } | null>(null);

  function handleRowKeyDown(event: ReactKeyboardEvent<HTMLDivElement>, row: PlaylistTrackListRow) {
    if (!row.onPlay || row.playable === false || (event.key !== 'Enter' && event.key !== ' ')) return;
    event.preventDefault();
    row.onPlay();
  }

  function toggleMenu(event: MouseEvent<HTMLButtonElement>, row: PlaylistTrackListRow) {
    event.stopPropagation();
    if (openMenu?.id === row.id) {
      setOpenMenu(null);
      return;
    }
    setOpenMenu({ id: row.id, anchor: event.currentTarget });
  }

  const openRow = openMenu ? rows.find(row => row.id === openMenu.id) : undefined;

  return <div className={`playlist-track-list playlist-shared-track-list${className ? ` ${className}` : ''}`} aria-label={label}>
    {rows.map(row => {
      const canPlay = Boolean(row.onPlay) && row.playable !== false;
      return <div
        className={`playlist-track-row view-track-row ui44-track-row${row.active ? ' view-track-row-selected ui44-track-row-selected' : ''}${canPlay ? ' ui44-track-row-interactive' : ''}`}
        key={row.id}
        role={canPlay ? 'button' : undefined}
        tabIndex={canPlay ? 0 : undefined}
        aria-disabled={row.onPlay && !canPlay ? true : undefined}
        aria-pressed={canPlay ? Boolean(row.active) : undefined}
        onClick={canPlay ? row.onPlay : undefined}
        onContextMenu={row.onContextMenu}
        onKeyDown={event => handleRowKeyDown(event, row)}
      >
        <span className="view-track-number ui44-track-index">
          {row.playing ? <span className="view-track-icon view-track-icon-equalizer view-track-icon-equalizer-playing" aria-hidden="true" /> : row.number}
        </span>
        <span className="playlist-track-copy ui44-track-copy">
          <Ui44OverflowTrackTitle title={row.title} active={Boolean(row.active && row.playing)} className="ui44-track-title" />
          {row.artist ? <small className="ui44-track-subtitle">{row.artistHref ? <Link href={row.artistHref} onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>{row.artist}</Link> : row.artist}
            {row.collaborators?.map(creator => <span key={creator.href}>, <Link href={creator.href} onClick={event => event.stopPropagation()} onKeyDown={event => event.stopPropagation()}>{creator.name}</Link></span>)}
          </small> : null}
        </span>
        <button
          type="button"
          className="playlist-track-more view-track-more"
          aria-label={`More actions for ${row.title}`}
          aria-haspopup="menu"
          aria-expanded={openMenu?.id === row.id}
          onClick={event => toggleMenu(event, row)}
          onKeyDown={event => event.stopPropagation()}
        >•••</button>
      </div>;
    })}
    {openMenu && openRow ? <ContextualPopover
      label={`${openRow.title} actions`}
      actions={openRow.actions.map(action => ({ ...action, external: Boolean(action.href) }))}
      anchor={openMenu.anchor}
      className="ui44-contextual-track-menu"
      onClose={() => setOpenMenu(null)}
    /> : null}
  </div>;
}
