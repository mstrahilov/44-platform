'use client';

import { useEffect, useMemo, useState } from 'react';
import { loadPlatformSearchDirectory } from '@/lib/domain/search';
import { productBrowseHref } from '@/lib/experience';
import { creatorHref } from '@/lib/platform';
import { searchSupportArticles } from '@/lib/supportArticles';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import { LibrarySearchResults } from '@/components/LibrarySearchResults';

const BASE_SEARCH_SUGGESTIONS = [
  'Music',
  'Books',
  'Games',
  'Merch',
  'Sample Packs',
  'Community',
];

type SearchSuggestion = {
  key: string;
  primary: string;
  secondary?: string;
  submitValue: string;
  searchValues: string[];
  href?: string;
};

function normalizeSuggestion(value: string | null | undefined) {
  return value?.trim().replace(/\s+/g, ' ') ?? '';
}

function createTextSuggestions(values: Array<string | null | undefined>): SearchSuggestion[] {
  const seen = new Set<string>();
  return values.flatMap(value => {
    const suggestion = normalizeSuggestion(value);
    const key = suggestion.toLocaleLowerCase();
    if (!suggestion || seen.has(key)) return [];
    seen.add(key);
    return [{
      key: `text:${key}`,
      primary: suggestion,
      submitValue: suggestion,
      searchValues: [suggestion],
    } satisfies SearchSuggestion];
  });
}

function loadSuggestionIndex(viewerId: string | null) {
  return loadPlatformSearchDirectory(viewerId)
    .then(index => {
      const profiles = index.profiles.flatMap<SearchSuggestion>(profile => {
        const displayName = normalizeSuggestion(profile.display_name);
        const username = normalizeSuggestion(profile.username).replace(/^@/, '');
        if (!displayName && !username) return [];

        const primary = displayName || `@${username}`;
        const secondary = username && username.toLocaleLowerCase() !== displayName.toLocaleLowerCase()
          ? `@${username}`
          : undefined;

        return [{
          key: `profile:${profile.id}`,
          primary,
          secondary,
          submitValue: displayName || username,
          searchValues: [displayName, username].filter(Boolean),
          href: creatorHref(profile),
        }];
      });
      const profileTerms = new Set(
        profiles.flatMap(profile => profile.searchValues.map(value => value.toLocaleLowerCase())),
      );
      const itemSuggestions = index.products.flatMap<SearchSuggestion>(item => {
        const title = normalizeSuggestion(item.title);
        if (!title) return [];
        return [{
          key: `item:${item.id}`,
          primary: title,
          submitValue: title,
          searchValues: [title],
          href: productBrowseHref(item),
        }];
      });
      const textSuggestions = createTextSuggestions([
        ...BASE_SEARCH_SUGGESTIONS,
        ...index.products.flatMap(item => [
          item.creators?.display_name,
          item.creator,
        ]),
      ]).filter(suggestion => (
        !suggestion.searchValues.some(value => profileTerms.has(value.toLocaleLowerCase()))
      ));

      return [...profiles, ...itemSuggestions, ...textSuggestions];
    });
}

function rankSuggestion(value: string, query: string) {
  const normalizedSuggestion = value.toLocaleLowerCase();
  const normalizedQuery = query.toLocaleLowerCase();
  if (normalizedSuggestion === normalizedQuery) return 0;
  if (normalizedSuggestion.startsWith(normalizedQuery)) return 1;
  const wordIndex = normalizedSuggestion.split(/\s+/).findIndex(word => word.startsWith(normalizedQuery));
  if (wordIndex >= 0) return 2 + wordIndex;
  return 20 + normalizedSuggestion.indexOf(normalizedQuery);
}

export function MobileSearchOverlay({
  open,
  value,
  onValueChange,
  onClose,
  onSubmit,
  libraryScope = false,
  viewerId,
}: {
  open: boolean;
  value: string;
  onValueChange: (value: string) => void;
  onClose: () => void;
  onSubmit: (value: string, href?: string) => void;
  libraryScope?: boolean;
  viewerId: string | null;
}) {
  const [suggestionIndex, setSuggestionIndex] = useState<SearchSuggestion[]>(
    createTextSuggestions(BASE_SEARCH_SUGGESTIONS),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!open || libraryScope) return;
    let alive = true;
    void loadSuggestionIndex(viewerId)
      .then(suggestions => { if (alive) setSuggestionIndex(suggestions); })
      .catch(() => { if (alive) setSuggestionIndex(createTextSuggestions(BASE_SEARCH_SUGGESTIONS)); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, [libraryScope, open, viewerId]);

  useEffect(() => {
    if (!open) return;
    document.body.classList.add('os-mobile-search-active');
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.classList.remove('os-mobile-search-active');
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, open]);

  const query = value.trim();
  const suggestions = useMemo(() => {
    if (!query || libraryScope) return [];
    const supportSuggestions = createTextSuggestions(
      searchSupportArticles(query, 6).map(article => article.title),
    );
    const seen = new Set<string>();
    return [...suggestionIndex, ...supportSuggestions]
      .filter(suggestion => {
        if (seen.has(suggestion.key)) return false;
        seen.add(suggestion.key);
        return suggestion.searchValues.some(value => (
          value.toLocaleLowerCase().includes(query.toLocaleLowerCase())
        ));
      })
      .sort((a, b) => (
        Math.min(...a.searchValues.map(value => rankSuggestion(value, query)))
        - Math.min(...b.searchValues.map(value => rankSuggestion(value, query)))
        || a.primary.localeCompare(b.primary)
      ))
      .slice(0, 8);
  }, [libraryScope, query, suggestionIndex]);

  if (!open) return null;

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!libraryScope) onSubmit(value);
  }

  return (
    <div className="os-mobile-search-overlay os-mobile-search-overlay-home" role="dialog" aria-modal="true" aria-label={libraryScope ? 'Search Library' : 'Search 44OS'}>
      <div className="app-environment-image" aria-hidden="true" />
      <form className="os-mobile-search-overlay-bar" role="search" onSubmit={submitSearch}>
        <button
          type="button"
          className="os-mobile-search-overlay-back"
          aria-label="Close search"
          onClick={onClose}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 6 12 12M18 6 6 18" />
          </svg>
        </button>
        <div className="os-mobile-search-overlay-field ui44-composed-field ui44-composed-field-search">
          <span className="os-icon os-icon-search os-icon-sm" aria-hidden="true" />
          <Ui44TextInput
            surface="bare"
            type="search"
            enterKeyHint="search"
            autoComplete="off"
            autoFocus
            value={value}
            onChange={event => onValueChange(event.target.value)}
            onKeyDown={event => {
              if (event.key !== 'Enter') return;
              event.preventDefault();
              if (!libraryScope) onSubmit(value);
            }}
            placeholder={libraryScope ? 'Search Library' : 'Search'}
            aria-label={libraryScope ? 'Search Library' : 'Search 44OS'}
          />
        </div>
      </form>

      {libraryScope ? <div className="os-library-search-results">
        <LibrarySearchResults query={value} onOpen={onClose} />
      </div> : <div className="os-mobile-search-suggestions" aria-live="polite">
        {query && !libraryScope && loading && suggestions.length === 0 ? (
          <div className="os-mobile-search-status">Finding suggestions…</div>
        ) : query && suggestions.length === 0 ? (
          <button
            type="button"
            className="os-mobile-search-suggestion"
            onClick={() => onSubmit(query)}
          >
            <span className="os-icon os-icon-search os-icon-sm" aria-hidden="true" />
            <span>{query}</span>
          </button>
        ) : (
          suggestions.map(suggestion => (
            <button
              key={suggestion.key}
              type="button"
              className="os-mobile-search-suggestion"
              onClick={() => onSubmit(suggestion.submitValue, suggestion.href)}
            >
              <span className="os-icon os-icon-search os-icon-sm" aria-hidden="true" />
              <span className="os-mobile-search-suggestion-label">
                <span>{suggestion.primary}</span>
                {suggestion.secondary && (
                  <span className="os-mobile-search-suggestion-secondary">
                    {suggestion.secondary}
                  </span>
                )}
              </span>
            </button>
          ))
        )}
      </div>}
    </div>
  );
}
