export type RadioClockAnchor = {
  trackId: string;
  playlistEntryId?: string;
  offsetSeconds: number;
  receivedAt: number;
};

export type RadioClockTrack = {
  id: string;
  playlistEntryId?: string;
  durationSeconds?: number | null;
};

/** Resolve the server-anchored station position, including repeated tracks. */
export function radioClockPosition(
  tracks: RadioClockTrack[], anchor?: RadioClockAnchor, now = Date.now(), epoch = Date.parse('2026-01-01T00:00:00Z'),
) {
  if (!tracks.length) return { index: -1, offsetSeconds: 0, elapsedSeconds: 0 };
  const durations = tracks.map(track => Math.max(0, track.durationSeconds ?? 0));
  const total = durations.reduce((sum, duration) => sum + duration, 0);
  if (!Number.isFinite(total) || total <= 0) return { index: 0, offsetSeconds: 0, elapsedSeconds: 0 };
  const anchorIndex = anchor ? tracks.findIndex(track => anchor.playlistEntryId
    ? track.playlistEntryId === anchor.playlistEntryId : track.id === anchor.trackId) : -1;
  const elapsed = anchor && anchorIndex >= 0
    ? durations.slice(0, anchorIndex).reduce((sum, duration) => sum + duration, 0)
      + Math.max(0, anchor.offsetSeconds) + Math.max(0, (now - anchor.receivedAt) / 1000)
    : Math.max(0, Math.floor(now / 1000) - epoch / 1000);
  const position = elapsed % total;
  let cursor = 0;
  for (let index = 0; index < tracks.length; index += 1) {
    if (position < cursor + durations[index]) return { index, offsetSeconds: position - cursor, elapsedSeconds: elapsed };
    cursor += durations[index];
  }
  return { index: 0, offsetSeconds: 0, elapsedSeconds: elapsed };
}
