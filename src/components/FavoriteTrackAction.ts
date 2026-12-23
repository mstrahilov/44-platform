/** Resolved to Favorite or Unfavorite when the track menu opens. */
export function favoriteTrackAction(trackId: string) {
  return { id: 'favorite', label: 'Favorite', favoriteTrackId: trackId };
}
