'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { EmptyMessage } from '@/components/Ui';
import {
  creatorVideoMetadataUpdatedEvent,
  listCreatorVideosForBrowse,
  type CreatorVideoBrowseRow,
} from '@/lib/domain/releaseFeatures';
import { OS44Button } from '@/components/OS44Button';
import { FilterPopover } from '@/components/FilterPopover';
import { StoreFilterSelect } from '@/components/StoreFilterSelect';
import { VideoThumbnailPreviewCard } from '@/components/VideoThumbnailPreviewCard';

type VideoSort = 'release-date' | 'recently-added';
const subscribeToBrowserSupport = () => () => {};

export default function VideosBrowseApp({ onFilterActiveChange }: {
  onFilterActiveChange: (active: boolean) => void;
}) {
  const [videos, setVideos] = useState<CreatorVideoBrowseRow[] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [sortBy, setSortBy] = useState<VideoSort | null>(null);
  const [creatorFilter, setCreatorFilter] = useState('all');
  const [renderCount, setRenderCount] = useState(5);
  const supportsAutoLoad = useSyncExternalStore(subscribeToBrowserSupport, () => 'IntersectionObserver' in window, () => false);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let alive = true;
    void listCreatorVideosForBrowse().then(rows => {
      if (alive) {
        setVideos(rows);
        setError('');
        setLoading(false);
      }
    }).catch(() => {
      if (alive) { setError('Could not load videos. Check your connection and try again.'); setLoading(false); }
    });
    return () => { alive = false; };
  }, [attempt]);

  useEffect(() => {
    function handleVideoMetadata(event: Event) {
      const video = (event as CustomEvent<Omit<CreatorVideoBrowseRow, 'creator_profile'> & { creator_profile?: CreatorVideoBrowseRow['creator_profile'] }>).detail;
      if (!video) return;
      setVideos(current => {
        if (!current?.some(row => row.id === video.id)) return [...(current ?? []), { ...video, creator_profile: video.creator_profile ?? null }];
        return current.map(row => row.id === video.id ? { ...row, ...video } : row);
      });
    }
    window.addEventListener(creatorVideoMetadataUpdatedEvent, handleVideoMetadata);
    return () => window.removeEventListener(creatorVideoMetadataUpdatedEvent, handleVideoMetadata);
  }, []);

  const creatorOptions = Array.from(new Map((videos ?? []).map(video => [
    video.creator_id,
    {
      id: video.creator_id,
      label: video.creator_profile?.display_name
        || video.creator_profile?.username
        || `Creator ${video.creator_id.slice(0, 6)}`,
    },
  ] as const)).values()).sort((left, right) => left.label.localeCompare(right.label));
  const creatorVideos = (videos ?? []).filter(video => creatorFilter === 'all' || video.creator_id === creatorFilter);
  const releaseDateAvailable = creatorVideos.some(video => Boolean(video.youtube_published_at));
  const effectiveSortBy = releaseDateAvailable
    ? sortBy ?? 'release-date'
    : 'recently-added';
  const visibleVideos = creatorVideos.slice().sort((left, right) => effectiveSortBy === 'recently-added'
    ? compareVideoDates(right.created_at, left.created_at)
    : compareReleaseDateThenCreated(left, right));
  const displayedVideos = visibleVideos.slice(0, renderCount);
  const filterActive = (releaseDateAvailable && effectiveSortBy !== 'release-date') || creatorFilter !== 'all';

  useEffect(() => {
    onFilterActiveChange?.(filterActive);
    return () => onFilterActiveChange?.(false);
  }, [filterActive, onFilterActiveChange]);

  useEffect(() => {
    const sentinel = loadMoreRef.current;
    if (!sentinel || renderCount >= visibleVideos.length) return;
    if (!supportsAutoLoad) return;
    let advanced = false;
    const observer = new IntersectionObserver(entries => {
      if (advanced || !entries.some(entry => entry.isIntersecting)) return;
      advanced = true;
      setRenderCount(current => Math.min(current + 5, visibleVideos.length));
    }, { rootMargin: '200px 0px' });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [renderCount, visibleVideos.length, supportsAutoLoad]);

  const filterMenu = (
                <FilterPopover label="Filter Videos" active={filterActive} hideTrigger popoverClassName="store-filter-popover">
                  {() => <>
                    <label className="store-filter-group store-filter-group-inline">
                      <span className="store-filter-select-row">
                        <span className="os-icon os-icon-filter-sort" aria-hidden="true" />
                        <StoreFilterSelect ariaLabel="Sort by" value={effectiveSortBy} active={effectiveSortBy !== 'release-date'} onChange={next => { setSortBy(next as VideoSort); setRenderCount(5); }} options={[
                          ...(releaseDateAvailable ? [{ value: 'release-date', label: 'Release Date' }] : []),
                          { value: 'recently-added', label: 'Recently Added' },
                        ]} />
                      </span>
                    </label>
                    <label className="store-filter-group store-filter-group-inline">
                      <span className="store-filter-select-row">
                        <span className="os-icon os-icon-filter-creator" aria-hidden="true" />
                        <StoreFilterSelect ariaLabel="Creator" value={creatorFilter} active={creatorFilter !== 'all'} onChange={next => { setCreatorFilter(next); setRenderCount(5); }} options={[
                          { value: 'all', label: 'All Creators' },
                          ...creatorOptions.map(creator => ({ value: creator.id, label: creator.label })),
                        ]} />
                      </span>
                    </label>
                  </>}
                </FilterPopover>
  );
  const results = <>
        {error ? <EmptyMessage>
          <span>{error}</span>{' '}
          <OS44Button type="button" className="os-button os-button-secondary" onClick={() => { setLoading(true); setAttempt(value => value + 1); }}>Try Again</OS44Button>
        </EmptyMessage> : loading || videos === null ? <EmptyMessage status>Loading videos...</EmptyMessage> : visibleVideos.length === 0 ? <EmptyMessage>{creatorFilter === 'all' ? 'No videos are published yet.' : 'No videos match this creator.'}</EmptyMessage> : (
          <div className="video-browse-list">
            {displayedVideos.map(video => <VideoThumbnailPreviewCard key={video.id} video={video} />)}
          </div>
        )}
        {!error && !loading && displayedVideos.length < visibleVideos.length ? <div ref={loadMoreRef} className="video-feed-load-more">
          {!supportsAutoLoad ? <OS44Button type="button" className="os-button os-button-secondary" onClick={() => setRenderCount(current => Math.min(current + 5, visibleVideos.length))}>Load 5 more videos</OS44Button> : <span role="status">Loading more videos as you scroll…</span>}
        </div> : null}
  </>;

  // Keep the external filter's empty trigger container out of the page grid.
  // The page gap then applies once, just as it does for the catalog grid.
  return <div className="video-browse-content">{filterMenu}{results}</div>;
}

function compareVideoDates(left: string | null | undefined, right: string | null | undefined) {
  const leftTime = left ? Date.parse(left) : Number.NEGATIVE_INFINITY;
  const rightTime = right ? Date.parse(right) : Number.NEGATIVE_INFINITY;
  const safeLeftTime = Number.isFinite(leftTime) ? leftTime : Number.NEGATIVE_INFINITY;
  const safeRightTime = Number.isFinite(rightTime) ? rightTime : Number.NEGATIVE_INFINITY;
  return safeLeftTime === safeRightTime ? 0 : safeLeftTime > safeRightTime ? 1 : -1;
}

function compareReleaseDateThenCreated(left: CreatorVideoBrowseRow, right: CreatorVideoBrowseRow) {
  if (left.youtube_published_at && !right.youtube_published_at) return -1;
  if (!left.youtube_published_at && right.youtube_published_at) return 1;
  if (left.youtube_published_at && right.youtube_published_at) {
    const byPublishedDate = compareVideoDates(right.youtube_published_at, left.youtube_published_at);
    if (byPublishedDate !== 0) return byPublishedDate;
  }
  return compareVideoDates(right.created_at, left.created_at);
}
