/** Artwork for playlists without a user-selected cover. */
export function PlaylistArtworkPlaceholder({ favorites = false }: { favorites?: boolean }) {
  return <span className="playlist-artwork-placeholder" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="currentColor">
      {favorites
        ? <path d="M12 21s-8.5-5.3-8.5-11.7a4.8 4.8 0 0 1 8.5-3.1 4.8 4.8 0 0 1 8.5 3.1C20.5 15.7 12 21 12 21z" />
        : <path d="M12 3a9 9 0 0 0-9 9v5a4 4 0 0 0 4 4h2v-9H5a7 7 0 0 1 14 0h-4v9h2a4 4 0 0 0 4-4v-5a9 9 0 0 0-9-9z" />}
    </svg>
  </span>;
}
