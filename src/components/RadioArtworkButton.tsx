'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

export function RadioArtworkButton({ playing, onActivate, children }: {
  playing: boolean;
  onActivate: () => void;
  children: ReactNode;
}) {
  const [pressed, setPressed] = useState(false);
  const pressedAt = useRef<number | null>(null);
  const releaseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (releaseTimer.current) clearTimeout(releaseTimer.current);
  }, []);

  function press() {
    if (releaseTimer.current) clearTimeout(releaseTimer.current);
    pressedAt.current = performance.now();
    setPressed(true);
  }

  function release(cancelled = false) {
    if (pressedAt.current === null) return;
    const elapsed = performance.now() - pressedAt.current;
    pressedAt.current = null;
    if (releaseTimer.current) clearTimeout(releaseTimer.current);
    // Brief taps should still show the press before the 150ms release.
    releaseTimer.current = setTimeout(() => setPressed(false), cancelled ? 0 : Math.max(0, 100 - elapsed));
  }

  return (
    <button
      type="button"
      className="view-album-cover radio-hero-cover radio-artwork-control"
      aria-label={playing ? 'Stop Radio' : 'Play Radio'}
      aria-pressed={playing}
      data-pressed={pressed}
      onPointerDown={event => {
        if (event.isPrimary && event.button === 0) press();
      }}
      onPointerUp={event => {
        if (event.isPrimary) release();
      }}
      onPointerCancel={() => release(true)}
      onPointerLeave={event => {
        if (event.pointerType === 'mouse') release(true);
      }}
      onKeyDown={event => {
        if ((event.key === ' ' || event.key === 'Enter') && !event.repeat) press();
      }}
      onKeyUp={event => {
        if (event.key === ' ' || event.key === 'Enter') release();
      }}
      onBlur={() => release(true)}
      onClick={onActivate}
    >
      {children}
    </button>
  );
}
