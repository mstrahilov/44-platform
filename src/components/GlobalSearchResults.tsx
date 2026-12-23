'use client';

import Link from 'next/link';
import { Suspense, useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { PageShell, ProductCard, ProductGrid, EmptyMessage, HubSection } from '@/components/Ui';
import { SocialAvatar, SocialPostRow } from '@/components/Social';
import type { Product } from '@/lib/products';
import { creatorHref } from '@/lib/platform';
import { matchesQuery } from '@/lib/taxonomy';
import { countById, type LikeRow, type ReplyEngagerRow, type SocialPost } from '@/lib/social';
import { loadPlatformSearchIndex, type SearchProfile } from '@/lib/domain/search';
import { setDiscussionLike } from '@/lib/domain/community';
import { useAuth } from '@/lib/useAuth';
import { Ui44TextInput } from '@/components/ui44/Inputs';
import { searchSupportArticles, supportArticleHref } from '@/lib/supportArticles';
import { listVisibleLibraryItemIds } from '@/lib/domain/library';
import { getProductExperience, type ProductExperience } from '@/lib/experience';
import { useMobileViewport } from '@/lib/useMobileViewport';
import { VideoThumbnailPreviewCard } from '@/components/VideoThumbnailPreviewCard';
import type { CreatorVideoBrowseRow } from '@/lib/domain/releaseFeatures';
import { communityItemReference, inferItemReferences, type CommunityV11Post } from '@/lib/communityV11';

const SEARCH_CATEGORIES: Array<{ experience: ProductExperience; title: string }> = [
  { experience: 'music', title: 'Music' },
  { experience: 'book', title: 'Books' },
  { experience: 'asset', title: 'Assets' },
  { experience: 'interactive', title: 'Games' },
  { experience: 'physical', title: 'Merch' },
];

export function GlobalSearchResults({ liveQuery }: { liveQuery?: string }) {
  return (
    <Suspense fallback={<EmptyMessage status>Searching...</EmptyMessage>}>
      <SearchContent liveQuery={liveQuery} />
    </Suspense>
  );
}

function SearchContent({ liveQuery }: { liveQuery?: string }) {
  const { user, loading } = useAuth();
  return <SearchResults key={user?.id ?? 'guest'} user={user} authLoading={loading} liveQuery={liveQuery} />;
}

function SearchResults({ user, authLoading, liveQuery }: { user: ReturnType<typeof useAuth>['user']; authLoading: boolean; liveQuery?: string }) {
  const mobile = useMobileViewport();
  const searchParams = useSearchParams();
  const router = useRouter();
  const userId = user?.id ?? null;
  const routeQuery = searchParams.get('q')?.trim() ?? '';
  const [draft, setDraft] = useState(routeQuery);
  const query = liveQuery !== undefined ? liveQuery.trim() : draft.trim();
  const memberScope = liveQuery === undefined && searchParams.get('scope') === 'members';
  const hasSearch = Boolean(query || memberScope);
  const [products, setProducts] = useState<Product[]>([]);
  const [posts, setPosts] = useState<SocialPost[]>([]);
  const [profiles, setProfiles] = useState<SearchProfile[]>([]);
  const [videos, setVideos] = useState<CreatorVideoBrowseRow[]>([]);
  const [videoError, setVideoError] = useState(false);
  const [replies, setReplies] = useState<ReplyEngagerRow[]>([]);
  const [likes, setLikes] = useState<LikeRow[]>([]);
  const [likingId, setLikingId] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [ownedProductIds, setOwnedProductIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!hasSearch || authLoading) return;
    let alive = true;

    void Promise.resolve().then(async () => {
      if (!alive) return;
      setLoading(true);
      setLoadError(false);
      const index = await loadPlatformSearchIndex(userId);
      if (!alive) return;
      setProducts(index.products);
      setPosts(index.posts);
      setProfiles(index.profiles);
      setReplies(index.replies);
      setLikes(index.likes);
      setVideos(index.videos);
      setVideoError(index.videoError);
    }).catch(() => {
      if (alive) setLoadError(true);
    }).finally(() => {
      if (alive) setLoading(false);
    });
    return () => { alive = false; };
  }, [authLoading, hasSearch, userId]);

  useEffect(() => {
    Promise.resolve().then(() => setDraft(routeQuery));
  }, [routeQuery]);

  useEffect(() => {
    let active = true;
    if (!user) {
      Promise.resolve().then(() => {
        if (active) setOwnedProductIds(new Set());
      });
      return () => { active = false; };
    }
    void listVisibleLibraryItemIds(user.id)
      .then(ids => {
        if (active) setOwnedProductIds(new Set(ids));
      })
      .catch(() => {
        if (active) setOwnedProductIds(new Set());
      });
    return () => { active = false; };
  }, [user]);

  function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = draft.trim();
    router.push(value ? `/search?q=${encodeURIComponent(value)}` : '/search');
  }

  const productGroups = useMemo(
    () => SEARCH_CATEGORIES.filter(category => !mobile || (category.experience !== 'interactive' && category.experience !== 'book')).map(category => ({
      ...category,
      products: products.filter(product => getProductExperience(product) === category.experience && matchesQuery(product, query)).slice(0, 12),
    })),
    [mobile, products, query],
  );
  const videoMatches = useMemo(() => {
    const normalized = query.toLocaleLowerCase();
    return videos.filter(video => [video.title, video.creator_profile?.display_name, video.creator_profile?.username]
      .filter(Boolean).join(' ').toLocaleLowerCase().includes(normalized)).slice(0, 12);
  }, [query, videos]);
  const postMatches = useMemo(
    () => posts.filter(post => matchesQuery(post, query)).slice(0, 8),
    [posts, query],
  );
  const profileMatches = useMemo(
    () => profiles
      .filter(profile => (!memberScope || Boolean(profile.avatar_url)) && profileMatchesQuery(profile, query))
      .slice(0, memberScope ? 100 : 8),
    [memberScope, profiles, query],
  );
  const supportMatches = useMemo(() => searchSupportArticles(query, 8), [query]);
  const hasResults = productGroups.some(group => group.products.length > 0) || videoMatches.length + postMatches.length + profileMatches.length + supportMatches.length > 0 || videoError;
  const replyCounts = useMemo(() => countById(replies, 'post_id'), [replies]);
  const likeCounts = useMemo(() => countById(likes, 'post_id'), [likes]);
  const likedIds = useMemo(() => new Set(
    user ? likes.filter(like => like.profile_id === user.id).map(like => like.post_id) : [],
  ), [likes, user]);

  async function toggleLike(post: SocialPost) {
    if (likingId) return;
    if (!user) {
      router.push('/login');
      return;
    }
    const liked = likedIds.has(post.id);
    setLikingId(post.id);
    try {
      await setDiscussionLike(post.id, user.id, !liked);
      setLikes(current => liked
        ? current.filter(like => !(like.post_id === post.id && like.profile_id === user.id))
        : [...current, { post_id: post.id, profile_id: user.id, profiles: null }]);
    } finally {
      setLikingId('');
    }
  }

  const results = <>
        {liveQuery === undefined && (
        <form className="page-search-control search-page-form ui44-composed-field ui44-composed-field-search" onSubmit={submitSearch} role="search">
          <span className="os-icon os-icon-search os-icon-sm" aria-hidden="true" />
          <Ui44TextInput
            surface="bare"
            value={draft}
            onChange={event => setDraft(event.target.value)}
            placeholder="Search 44OS"
            aria-label="Search"
          />
        </form>
        )}

        {!hasSearch && liveQuery !== undefined ? null : !hasSearch ? (
          <EmptyMessage>Enter any term to start a search.</EmptyMessage>
        ) : authLoading || loading ? (
          <EmptyMessage status>Searching...</EmptyMessage>
        ) : loadError ? (
          <EmptyMessage>Could not load search results.</EmptyMessage>
        ) : !hasResults ? (
          <EmptyMessage>No results found.</EmptyMessage>
        ) : (
          <>
            {memberScope ? (
              <HubSection title="Members">
                <div className="search-profile-list ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
                  {profileMatches.map(profile => (
                    <Link key={profile.id} href={creatorHref(profile)} className="search-profile-row ui44-list-row ui44-list-row-profile ui44-list-row-interactive">
                      <SocialAvatar profile={profile} />
                      <span className="search-profile-copy">
                        <span className="social-author-name">{profile.display_name || profile.username || '44 Member'}</span>
                        {profile.username && <span className="social-handle">@{profile.username}</span>}
                      </span>
                    </Link>
                  ))}
                </div>
              </HubSection>
            ) : null}

            {!memberScope && profileMatches.length > 0 && (
              <HubSection title="Members">
                <div className="search-profile-list ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
                  {profileMatches.map(profile => (
                    <Link
                      key={profile.id}
                      href={creatorHref(profile)}
                      className="search-profile-row ui44-list-row ui44-list-row-profile ui44-list-row-interactive"
                    >
                      <SocialAvatar profile={profile} />
                      <span className="search-profile-copy">
                        <span className="social-author-name">{profile.display_name || profile.username || '44 Creator'}</span>
                        {profile.username && <span className="social-handle">@{profile.username}</span>}
                      </span>
                    </Link>
                  ))}
                </div>
              </HubSection>
            )}

            {!memberScope && <>
              {productGroups[0].products.length > 0 && <HubSection title="Music">
                <ProductGrid>{productGroups[0].products.map(product =>
                  <ProductCard key={product.id} product={product} owned={ownedProductIds.has(product.id)} />
                )}</ProductGrid>
              </HubSection>}
              {videoError ? <HubSection title="Videos"><EmptyMessage>Could not load videos. Refresh to try again.</EmptyMessage></HubSection>
                : videoMatches.length > 0 && <HubSection title="Videos">
                  <div className="video-browse-list">{videoMatches.map(video =>
                    <VideoThumbnailPreviewCard key={video.id} video={video} />
                  )}</div>
                </HubSection>}
              {productGroups.slice(1).filter(group => group.products.length > 0).map(group =>
                <HubSection key={group.experience} title={group.title}>
                  <ProductGrid>{group.products.map(product =>
                    <ProductCard key={product.id} product={product} owned={ownedProductIds.has(product.id)} />
                  )}</ProductGrid>
                </HubSection>
              )}
            </>}

            {postMatches.length > 0 && (
              <HubSection title="Posts">
                <div className="community-app-page community-v11-page search-post-results">
                <div className="social-feed social-feed-list social-feed-panel ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
                  {postMatches.map(post => <div key={post.id} className="social-feed-post">
                    <SocialPostRow
                      post={post}
                      rowClassName="community-post-card"
                      showAuthorHandle={false}
                      references={(post as CommunityV11Post).community_references?.length
                        ? (post as CommunityV11Post).community_references
                        : [
                          ...products.filter(product => product.id === post.item_id).map(communityItemReference),
                          ...inferItemReferences(post.body ?? '', products),
                        ].filter((reference, index, all) => all.findIndex(candidate => candidate.kind === reference.kind && candidate.id === reference.id) === index)}
                      replyCount={replyCounts[post.id] ?? 0}
                      likeCount={likeCounts[post.id] ?? 0}
                      liked={likedIds.has(post.id)}
                      onLike={() => { void toggleLike(post); }}
                      disabled={likingId === post.id}
                    />
                  </div>)}
                </div>
                </div>
              </HubSection>
            )}

            {supportMatches.length > 0 && (
              <HubSection title="Help">
                <div className="support-article-list ui44-list-surface ui44-panel ui44-panel-glass ui44-panel-overflow-clip">
                  {supportMatches.map(article => (
                    <Link
                      key={article.slug}
                      href={supportArticleHref(article)}
                      className="support-article-row ui44-list-row ui44-list-row-interactive"
                    >
                      <span className="support-article-row-copy">
                        <span className="support-article-row-title">{article.title}</span>
                        <span className="os-type-meta">{article.description}</span>
                      </span>
                      <span className="support-card-arrow" aria-hidden="true">›</span>
                    </Link>
                  ))}
                </div>
              </HubSection>
            )}
          </>
        )}
  </>;
  return liveQuery !== undefined
    ? <div className="search-page search-live-results">{results}</div>
    : <PageShell><main className="app-page search-page">{results}</main></PageShell>;
}

function profileMatchesQuery(profile: SearchProfile, query: string) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;
  return [
    profile.display_name,
    profile.username,
    profile.slug,
    profile.bio,
    profile.creator_type,
  ].filter(Boolean).join(' ').toLowerCase().includes(normalized);
}
