'use client';

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/useAuth';
import { useMobileViewport } from '@/lib/useMobileViewport';
import { CenteredMessage, PageShell } from '@/components/Ui';
import { CommunitySetupGate } from '@/components/CommunitySetupGate';
import {
  CommunityReportDialog,
  type CommunityReportTarget,
} from '@/components/CommunityReportDialog';
import { SocialAvatar, SocialPostRow } from '@/components/Social';
import { useTopbarBack, useTopbarTitle } from '@/components/TopbarContext';
import { hasCommunityIdentity } from '@/lib/communityProfile';
import { loadStudioProfile, type StudioProfile } from '@/lib/studioProfiles';
import {
  authorDisplayName,
  likersByPost,
  type LikeRow,
  type SocialLiker,
  type SocialReply,
} from '@/lib/social';
import {
  createDiscussionReply,
  deleteDiscussion,
  deleteDiscussionReply,
  loadDiscussionThread,
  loadSavedCommunityPostIds,
  setCommunityPostSaved,
  setDiscussionLike,
  setReplyLike,
  updateDiscussionReply,
  type ReplyLikeRow,
} from '@/lib/domain/community';
import {
  COMMUNITY_INTENT_LABELS,
  communityPostSavesEnabled,
  communityV11LocalPreviewEnabled,
  listLocalCommunitySavedPostIds,
  setLocalCommunityPostSaved,
  createLocalCommunityReply,
  inferCommunityIntent,
  removeLocalCommunityPost,
  removeLocalCommunityReply,
  updateLocalCommunityReply,
  type CommunityV11Post,
  type CommunityV11Reply,
} from '@/lib/communityV11';
import {
  buildCommunityThreadModel,
  COMMUNITY_BRANCH_PAGE_SIZE,
  COMMUNITY_BRANCH_PREVIEW_SIZE,
  COMMUNITY_THREAD_PAGE_SIZE,
  visibleBranchReplies,
  visibleDirectReplies,
  type CommunityThreadBranch,
} from '@/lib/communityThreadModel';
import { OS44Button } from '@/components/OS44Button';

type ThreadProfileState = {
  userId: string;
  profile: StudioProfile | null;
};

function fitReplyInput(input: HTMLTextAreaElement | null) {
  if (!input) return;
  input.style.height = 'auto';
  input.style.height = `${input.scrollHeight}px`;
}

function roundUp(value: number, pageSize: number) {
  return Math.ceil(Math.max(1, value) / pageSize) * pageSize;
}

function isLocalPost(post: CommunityV11Post) {
  return Boolean(post.local_only);
}

function isLocalReply(reply: CommunityV11Reply) {
  return Boolean(reply.local_only || reply.id.startsWith('optimistic-'));
}

export default function CommunityThreadPage() {
  const { id, replyId } = useParams<{ id: string; replyId?: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const isMobile = useMobileViewport();
  const userId = user?.id ?? null;
  useTopbarBack({ href: '/community', label: 'Community' });
  useTopbarTitle('Post');

  const [thread, setThread] = useState<CommunityV11Post | null>(null);
  const [replies, setReplies] = useState<CommunityV11Reply[]>([]);
  const [likes, setLikes] = useState<LikeRow[]>([]);
  const [replyLikes, setReplyLikes] = useState<ReplyLikeRow[]>([]);
  const [profileState, setProfileState] = useState<ThreadProfileState | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [replyError, setReplyError] = useState('');
  const [composerOpen, setComposerOpen] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [liking, setLiking] = useState(false);
  const [savedPostIds, setSavedPostIds] = useState<Set<string>>(() => new Set());
  const [savedOwner, setSavedOwner] = useState<string | null>(null);
  const [savingPost, setSavingPost] = useState(false);
  const [replyLiking, setReplyLiking] = useState('');
  const [directLimit, setDirectLimit] = useState(COMMUNITY_THREAD_PAGE_SIZE);
  const [expandedBranchIds, setExpandedBranchIds] = useState<Set<string>>(new Set());
  const [branchLimits, setBranchLimits] = useState<Record<string, number>>({});
  const [highlightedReplyId, setHighlightedReplyId] = useState<string | null>(null);
  const [reportTarget, setReportTarget] = useState<CommunityReportTarget | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [setupGateOpen, setSetupGateOpen] = useState(false);
  const composerRef = useRef<HTMLTextAreaElement | null>(null);
  const replyDrafts = useRef(new Map<string, string>());
  const replySubmissionInFlight = useRef(false);
  const pendingReplySubmission = useRef<{ signature: string; id: string } | null>(null);

  useEffect(() => {
    let alive = true;
    if (!communityPostSavesEnabled || !userId) {
      void Promise.resolve().then(() => {
        if (alive) { setSavedPostIds(new Set()); setSavedOwner(null); }
      });
      return () => { alive = false; };
    }
    void loadSavedCommunityPostIds(userId).then(ids => {
      if (alive) {
        setSavedPostIds(new Set([...ids, ...listLocalCommunitySavedPostIds()]));
        setSavedOwner(userId);
      }
    }).catch(() => {
      if (alive && communityV11LocalPreviewEnabled) {
        setSavedPostIds(listLocalCommunitySavedPostIds());
        setSavedOwner(userId);
      }
    });
    return () => { alive = false; };
  }, [userId]);

  useEffect(() => {
    let alive = true;
    async function loadThread() {
      setLoading(true);
      setError('');
      try {
        const result = await loadDiscussionThread(id);
        if (!alive) return;
        if (!result) {
          setThread(null);
          setReplies([]);
          setLikes([]);
          setReplyLikes([]);
        } else {
          setThread(result.post);
          setReplies(result.replies);
          setLikes(result.likes);
          setReplyLikes(result.replyLikes);
        }
      } catch (loadError) {
        if (alive) setError(loadError instanceof Error ? loadError.message : 'Could not load this thread.');
      } finally {
        if (alive) setLoading(false);
      }
    }
    void loadThread();
    return () => { alive = false; };
  }, [id]);

  useEffect(() => {
    Promise.resolve().then(() => {
      setDirectLimit(COMMUNITY_THREAD_PAGE_SIZE);
      setExpandedBranchIds(new Set());
      setBranchLimits({});
      setHighlightedReplyId(null);
      setComposerOpen(false);
      setReplyingTo(null);
      setReplyBody('');
    });
  }, [id]);

  useEffect(() => {
    if (!userId) return;
    const activeUserId = userId;
    let alive = true;
    void loadStudioProfile(activeUserId).then(result => {
      if (alive) setProfileState({ userId: activeUserId, profile: result.profile });
    });
    return () => { alive = false; };
  }, [userId]);

  useEffect(() => {
    if (!composerOpen) return;
    const frame = window.requestAnimationFrame(() => {
      composerRef.current?.focus({ preventScroll: true });
      composerRef.current?.closest('form')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [composerOpen, replyingTo]);

  useLayoutEffect(() => {
    if (!composerOpen) return;
    fitReplyInput(composerRef.current);
  }, [composerOpen, replyingTo, replyBody]);

  useEffect(() => {
    if (!composerOpen) return;
    const resize = () => fitReplyInput(composerRef.current);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [composerOpen]);

  const profile = profileState && profileState.userId === userId ? profileState.profile : null;
  const canInteract = hasCommunityIdentity(profile);
  const threadModel = useMemo(() => buildCommunityThreadModel(replies), [replies]);
  const directReplies = threadModel.directReplies;
  const visibleReplies = useMemo(
    () => visibleDirectReplies(threadModel, directLimit),
    [directLimit, threadModel],
  );

  useEffect(() => {
    if (!replyId || loading) return;
    const target = threadModel.byId.get(replyId);
    if (!target) return;

    let root = target;
    const visited = new Set<string>();
    while (root.parent_reply_id && threadModel.byId.has(root.parent_reply_id) && !visited.has(root.id)) {
      visited.add(root.id);
      root = threadModel.byId.get(root.parent_reply_id)!;
    }

    const directIndex = directReplies.findIndex(reply => reply.id === root.id);
    const branch = target.id !== root.id ? threadModel.branches.get(root.id) : undefined;
    const descendantIndex = branch?.descendants.findIndex(row => row.reply.id === target.id) ?? -1;
    let nestedFrame = 0;
    const frame = window.requestAnimationFrame(() => {
      if (directIndex >= 0) {
        setDirectLimit(current => Math.max(current, roundUp(directIndex + 1, COMMUNITY_THREAD_PAGE_SIZE)));
      }
      if (target.id !== root.id) {
        setExpandedBranchIds(current => {
          if (current.has(root.id)) return current;
          const next = new Set(current);
          next.add(root.id);
          return next;
        });
        if (descendantIndex >= 0) {
          setBranchLimits(current => ({
            ...current,
            [root.id]: Math.max(
              current[root.id] ?? COMMUNITY_BRANCH_PAGE_SIZE,
              roundUp(descendantIndex + 1, COMMUNITY_BRANCH_PAGE_SIZE),
            ),
          }));
        }
      }
      nestedFrame = window.requestAnimationFrame(() => {
        document.getElementById(`community-reply-${replyId}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        setHighlightedReplyId(replyId);
      });
    });
    const timer = window.setTimeout(() => setHighlightedReplyId(current => current === replyId ? null : current), 2_000);
    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(nestedFrame);
      window.clearTimeout(timer);
    };
  }, [directReplies, loading, replyId, threadModel]);

  const likedByUser = useMemo(
    () => Boolean(user && likes.some(like => like.profile_id === user.id)),
    [likes, user],
  );
  const threadLikers = useMemo(
    () => thread ? (likersByPost(likes)[thread.id] ?? []) : [],
    [likes, thread],
  );
  const replyLikeCounts = useMemo(() => replyLikes.reduce<Record<string, number>>((counts, row) => {
    counts[row.reply_id] = (counts[row.reply_id] ?? 0) + 1;
    return counts;
  }, {}), [replyLikes]);
  const replyLikedByUser = useMemo(() => new Set(
    user
      ? replyLikes.filter(row => row.profile_id === user.id).map(row => row.reply_id)
      : [],
  ), [replyLikes, user]);

  const repliers = useMemo(() => {
    const rows: SocialLiker[] = [];
    const seen = new Set<string>();
    [...directReplies].reverse().forEach(reply => {
      if (reply.authors && !seen.has(reply.authors.id)) {
        seen.add(reply.authors.id);
        rows.push(reply.authors);
      }
    });
    return rows;
  }, [directReplies]);

  const isThreadAuthor = Boolean(user && thread && thread.author_id === user.id);

  function requireCommunityInteraction(action: () => void) {
    if (!user) {
      router.push('/login');
      return;
    }
    if (!canInteract) {
      setSetupGateOpen(true);
      return;
    }
    action();
  }

  function focusComposer(parentReplyId: string | null) {
    requireCommunityInteraction(() => {
      if (submitting) return;
      if (composerOpen && replyingTo === parentReplyId) {
        closeComposer();
        return;
      }
      setReplyBody(replyDrafts.current.get(`${thread?.id}/${parentReplyId ?? 'root'}`) ?? '');
      setReplyError('');
      setComposerOpen(true);
      setReplyingTo(parentReplyId);
    });
  }

  function closeComposer() {
    setComposerOpen(false);
    setReplyingTo(null);
    setReplyBody('');
    setReplyError('');
    composerRef.current?.blur();
  }

  function directRootFor(replyIdToFind: string) {
    let current = threadModel.byId.get(replyIdToFind) ?? null;
    const seen = new Set<string>();
    while (current?.parent_reply_id && threadModel.byId.has(current.parent_reply_id) && !seen.has(current.id)) {
      seen.add(current.id);
      current = threadModel.byId.get(current.parent_reply_id) ?? null;
    }
    return current;
  }

  function toggleThreadSave() {
    if (!thread || !user || savingPost) {
      if (!user) requireCommunityInteraction(() => {});
      return;
    }
    requireCommunityInteraction(() => { void save(); });

    async function save() {
      if (!thread || !user) return;
      setSavingPost(true);
      setError('');
      let wasSaved = false;
      try {
        const ids = savedOwner === user.id
          ? savedPostIds
          : new Set([...(await loadSavedCommunityPostIds(user.id)), ...listLocalCommunitySavedPostIds()]);
        wasSaved = ids.has(thread.id);
        setSavedPostIds(current => {
          const next = new Set(savedOwner === user.id ? current : ids);
          if (wasSaved) next.delete(thread.id); else next.add(thread.id);
          return next;
        });
        setSavedOwner(user.id);
        if (isLocalPost(thread)) setLocalCommunityPostSaved(thread.id, !wasSaved);
        else await setCommunityPostSaved(thread.id, user.id, !wasSaved);
      } catch (saveError) {
        setSavedPostIds(current => {
          const next = new Set(current);
          if (wasSaved) next.add(thread.id); else next.delete(thread.id);
          return next;
        });
        setError(saveError instanceof Error ? saveError.message : 'Could not update this saved post.');
      } finally {
        setSavingPost(false);
      }
    }
  }

  async function toggleLike() {
    if (!thread || liking) return;
    requireCommunityInteraction(() => { void toggle(); });

    async function toggle() {
      if (!thread || !user) return;
      setLiking(true);
      setError('');
      const wasLiked = likedByUser;
      const optimistic: LikeRow = {
        post_id: thread.id,
        profile_id: user.id,
        profiles: profile ? {
          id: profile.id,
          display_name: profile.display_name,
          username: profile.username,
          avatar_url: profile.avatar_url,
        } : null,
      };
      setLikes(current => wasLiked
        ? current.filter(row => !(row.post_id === thread.id && row.profile_id === user.id))
        : [optimistic, ...current]);
      try {
        if (!isLocalPost(thread)) await setDiscussionLike(thread.id, user.id, !wasLiked);
      } catch (likeError) {
        setLikes(current => wasLiked
          ? [optimistic, ...current]
          : current.filter(row => !(row.post_id === thread.id && row.profile_id === user.id)));
        setError(likeError instanceof Error ? likeError.message : 'Could not update this like.');
      } finally {
        setLiking(false);
      }
    }
  }

  async function toggleReplyLike(reply: CommunityV11Reply) {
    if (replyLiking) return;
    requireCommunityInteraction(() => { void toggle(); });

    async function toggle() {
      if (!user) return;
      setReplyLiking(reply.id);
      setError('');
      const wasLiked = replyLikedByUser.has(reply.id);
      const optimistic: ReplyLikeRow = {
        reply_id: reply.id,
        profile_id: user.id,
        profiles: profile ? {
          id: profile.id,
          display_name: profile.display_name,
          username: profile.username,
          avatar_url: profile.avatar_url,
        } : null,
      };
      setReplyLikes(current => wasLiked
        ? current.filter(row => !(row.reply_id === reply.id && row.profile_id === user.id))
        : [optimistic, ...current]);
      try {
        if (!isLocalReply(reply)) await setReplyLike(reply.id, user.id, !wasLiked);
      } catch (likeError) {
        setReplyLikes(current => wasLiked
          ? [optimistic, ...current]
          : current.filter(row => !(row.reply_id === reply.id && row.profile_id === user.id)));
        setError(likeError instanceof Error ? likeError.message : 'Could not update this reply like.');
      } finally {
        setReplyLiking('');
      }
    }
  }

  async function submitReply(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!thread || !user || !profile || !replyBody.trim() || submitting || replySubmissionInFlight.current) return;
    if (!canInteract) {
      setSetupGateOpen(true);
      return;
    }

    const body = replyBody.trim();
    const parentReplyId = replyingTo;
    const signature = `${thread.id}/${parentReplyId ?? 'root'}/${body}`;
    if (pendingReplySubmission.current?.signature !== signature) {
      pendingReplySubmission.current = { signature, id: crypto.randomUUID() };
    }
    const idempotencyKey = pendingReplySubmission.current.id;
    const optimisticId = `optimistic-${crypto.randomUUID()}`;
    const optimisticReply: CommunityV11Reply = {
      id: optimisticId,
      post_id: thread.id,
      author_id: user.id,
      parent_reply_id: parentReplyId,
      body,
      status: 'published',
      created_at: new Date().toISOString(),
      authors: profile,
      local_only: isLocalPost(thread),
    };

    replySubmissionInFlight.current = true;
    setSubmitting(true);
    setError('');
    setReplyError('');
    setReplies(current => [...current, optimisticReply]);
    setHighlightedReplyId(optimisticId);

    const branchRoot = parentReplyId ? directRootFor(parentReplyId) : null;
    if (branchRoot) {
      setExpandedBranchIds(current => new Set(current).add(branchRoot.id));
      setBranchLimits(current => ({
        ...current,
        [branchRoot.id]: Math.max(
          current[branchRoot.id] ?? COMMUNITY_BRANCH_PAGE_SIZE,
          (threadModel.branches.get(branchRoot.id)?.descendants.length ?? 0) + 1,
        ),
      }));
    } else {
      setDirectLimit(current => Math.max(current, directReplies.length + 1));
    }

    try {
      const created = isLocalPost(thread)
        ? createLocalCommunityReply({
          idempotencyKey,
          postId: thread.id,
          author: profile,
          parentReplyId,
          body,
        })
        : await createDiscussionReply({
          idempotencyKey,
          postId: thread.id,
          authorId: user.id,
          parentReplyId,
          body,
        });
      setReplies(current => current.map(reply => reply.id === optimisticId ? created : reply));
      pendingReplySubmission.current = null;
      replyDrafts.current.delete(`${thread.id}/${parentReplyId ?? 'root'}`);
      closeComposer();
      setHighlightedReplyId(created.id);
      window.setTimeout(() => {
        document.getElementById(`community-reply-${created.id}`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }, 40);
      window.setTimeout(() => setHighlightedReplyId(current => current === created.id ? null : current), 2_000);
    } catch (insertError) {
      setReplies(current => current.filter(reply => reply.id !== optimisticId));
      setHighlightedReplyId(null);
      setReplyError(`${insertError instanceof Error ? insertError.message : 'Could not create this reply.'} Your draft is still here. Try saving again.`);
    } finally {
      replySubmissionInFlight.current = false;
      setSubmitting(false);
    }
  }

  async function deleteThread() {
    if (!thread || !user || !isThreadAuthor) return;
    if (!window.confirm('Delete this post? This cannot be undone.')) return;
    try {
      if (isLocalPost(thread)) removeLocalCommunityPost(thread.id);
      else await deleteDiscussion(thread.id, user.id);
      router.push('/community');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete this thread.');
    }
  }

  function beginEditingThread() {
    if (!thread || !user || thread.author_id !== user.id) return;
    const returnTo = `/community/thread/${thread.slug || thread.id}`;
    router.push(`/community/new?edit=${encodeURIComponent(thread.id)}&returnTo=${encodeURIComponent(returnTo)}`);
  }

  async function editReply(reply: CommunityV11Reply, body: string) {
    if (!user || reply.author_id !== user.id || !body.trim()) return;
    setError('');
    try {
      const updated = isLocalReply(reply)
        ? updateLocalCommunityReply(reply.id, body)
        : await updateDiscussionReply(reply.id, user.id, body);
      if (!updated) throw new Error('Could not update this reply.');
      setReplies(current => current.map(row => row.id === reply.id ? updated : row));
    } catch (editError) {
      setError(editError instanceof Error ? editError.message : 'Could not update this reply.');
      throw editError;
    }
  }

  function openReport(target: CommunityReportTarget) {
    requireCommunityInteraction(() => setReportTarget(target));
  }

  async function deleteReply(reply: CommunityV11Reply) {
    if (!user || reply.author_id !== user.id) return;
    if (!window.confirm('Delete this reply? This cannot be undone.')) return;
    try {
      if (isLocalReply(reply)) removeLocalCommunityReply(reply.id);
      else await deleteDiscussionReply(reply.id, user.id);
      const removed = new Set<string>([reply.id]);
      let changed = true;
      while (changed) {
        changed = false;
        replies.forEach(row => {
          if (row.parent_reply_id && removed.has(row.parent_reply_id) && !removed.has(row.id)) {
            removed.add(row.id);
            changed = true;
          }
        });
      }
      setReplies(current => current.filter(row => !removed.has(row.id)));
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Could not delete this reply.');
    }
  }

  function jumpToLatest() {
    setDirectLimit(directReplies.length);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const latest = directReplies.at(-1);
        if (latest) document.getElementById(`community-reply-${latest.id}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' });
      });
    });
  }

  if (loading || authLoading) {
    return <PageShell><CenteredMessage status>Loading thread...</CenteredMessage></PageShell>;
  }

  if (!thread) {
    return <PageShell><CenteredMessage>{error || 'Thread not found.'}</CenteredMessage></PageShell>;
  }

  const intent = inferCommunityIntent(thread);

  function renderComposer(parentId: string | null, sizingOnly = false) {
    if (!sizingOnly && (!composerOpen || !user || !canInteract || replyingTo !== parentId)) return null;
    return (
      <form
        className={`community-inline-reply-composer${sizingOnly ? ' community-thread-empty-sizer' : ''}`}
        aria-hidden={sizingOnly || undefined}
        inert={sizingOnly || undefined}
        onSubmit={sizingOnly ? event => event.preventDefault() : submitReply}
      >
        <div className="community-inline-reply-avatar"><SocialAvatar profile={profile} /></div>
        <div className="community-inline-reply-author social-author-name">{authorDisplayName(profile)}</div>
        <textarea
          ref={sizingOnly ? undefined : composerRef}
          value={sizingOnly ? '' : replyBody}
          onChange={event => {
            setReplyBody(event.target.value);
            replyDrafts.current.set(`${thread?.id}/${parentId ?? 'root'}`, event.target.value);
          }}
          placeholder="Write a reply…"
          aria-label="Write a reply"
          rows={1}
          disabled={sizingOnly || submitting}
        />
        {replyError ? <p className="community-inline-reply-error" role="alert">{replyError}</p> : null}
        <div className="community-inline-reply-actions">
          <OS44Button type="submit" className="os-button os-button-ghost os-button-compact" disabled={sizingOnly || submitting || !replyBody.trim()}>
            <span className="community-reply-submit-desktop">{submitting ? 'Replying…' : 'Reply'}</span>
            <span className="community-reply-submit-mobile">{submitting ? 'Posting…' : 'Post'}</span>
          </OS44Button>
        </div>
      </form>
    );
  }

  return (
    <PageShell>
      <main className="social-shell social-thread-page community-thread-v11">
        <section className="community-thread-conversation" aria-label="Conversation">
          {error && (
            <div className="dashboard-status dashboard-status-error ui44-status ui44-status-error ui44-field-error community-thread-error" role="alert">
              {error}
            </div>
          )}

          <div className="community-thread-root ui44-panel ui44-panel-glass">
            <SocialPostRow
              post={thread}
              rowClassName="community-post-card"
              replyCount={directReplies.length}
              likeCount={likes.length}
              liked={likedByUser}
              likers={threadLikers}
              repliers={repliers}
              onLike={toggleLike}
              onReplyClick={() => focusComposer(null)}
              saved={savedOwner === userId && savedPostIds.has(thread.id)}
              onSave={isMobile && communityPostSavesEnabled ? toggleThreadSave : undefined}
              saveDisabled={savingPost}
              mobileReplyActionLabel
              repliesOpen={composerOpen && replyingTo === null}
              canDelete={isThreadAuthor}
              canEdit={isThreadAuthor}
              onDelete={deleteThread}
              onEdit={beginEditingThread}
              onReport={() => openReport({ kind: 'post', id: thread.id })}
              disabled={liking}
              titleSize="lg"
              handleOnly={false}
              showAuthorHandle={false}
              rowClickable={false}
              meta={intent === 'general' ? undefined : (
                <span className="community-intent-label">{COMMUNITY_INTENT_LABELS[intent]}</span>
              )}
              metaPlacement="actions"
              references={thread.community_references}
            />
          </div>

          <div className="community-thread-reply-list" aria-live="polite">
            {renderComposer(null)}
            {directReplies.length === 0 && !composerOpen ? (
              <div className="community-thread-empty">
                {renderComposer(null, true)}
                <div className="community-thread-empty-message">
                  <strong>Start the conversation.</strong>
                  <span>Be the first to reply.</span>
                </div>
              </div>
            ) : (
              visibleReplies.map(reply => {
                const branch = threadModel.branches.get(reply.id) ?? { root: reply, descendants: [] };
                const expanded = expandedBranchIds.has(reply.id);
                const branchLimit = branchLimits[reply.id] ?? COMMUNITY_BRANCH_PAGE_SIZE;
                return (
                  <ReplyBranch
                    key={reply.id}
                    threadId={thread.id}
                    branch={branch}
                    expanded={expanded}
                    branchLimit={branchLimit}
                    currentUserId={userId}
                    highlightedReplyId={highlightedReplyId}
                    replyLikeCounts={replyLikeCounts}
                    replyLikedByUser={replyLikedByUser}
                    replyLiking={replyLiking}
                    onLikeReply={toggleReplyLike}
                    onReply={focusComposer}
                    replyingTo={replyingTo}
                    renderComposer={renderComposer}
                    onDeleteReply={deleteReply}
                    onEditReply={editReply}
                    onReportReply={reply => openReport({ kind: 'reply', id: reply.id })}
                    onExpand={() => {
                      setExpandedBranchIds(current => new Set(current).add(reply.id));
                      setBranchLimits(current => ({
                        ...current,
                        [reply.id]: Math.max(current[reply.id] ?? 0, COMMUNITY_BRANCH_PAGE_SIZE),
                      }));
                    }}
                    onCollapse={() => setExpandedBranchIds(current => {
                      const next = new Set(current);
                      next.delete(reply.id);
                      return next;
                    })}
                    onLoadMore={() => setBranchLimits(current => ({
                      ...current,
                      [reply.id]: (current[reply.id] ?? COMMUNITY_BRANCH_PAGE_SIZE) + COMMUNITY_BRANCH_PAGE_SIZE,
                    }))}
                  />
                );
              })
            )}
          </div>

          {directReplies.length > COMMUNITY_THREAD_PAGE_SIZE && (
            <div className="community-thread-pagination">
              {visibleReplies.length < directReplies.length && (
                <OS44Button
                  type="button"
                  className="os-button os-button-secondary os-button-compact"
                  onClick={() => setDirectLimit(current => current + COMMUNITY_THREAD_PAGE_SIZE)}
                >
                  Load {Math.min(COMMUNITY_THREAD_PAGE_SIZE, directReplies.length - visibleReplies.length)} more
                </OS44Button>
              )}
              <OS44Button type="button" className="os-button os-button-ghost os-button-compact" onClick={jumpToLatest}>
                Jump to latest
              </OS44Button>
            </div>
          )}
        </section>
      </main>

      <CommunitySetupGate open={setupGateOpen} onClose={() => setSetupGateOpen(false)} />
      <CommunityReportDialog target={reportTarget} onClose={() => setReportTarget(null)} />
    </PageShell>
  );
}

function ReplyBranch({
  threadId,
  branch,
  expanded,
  branchLimit,
  currentUserId,
  highlightedReplyId,
  replyLikeCounts,
  replyLikedByUser,
  replyLiking,
  onLikeReply,
  onReply,
  replyingTo,
  renderComposer,
  onDeleteReply,
  onEditReply,
  onReportReply,
  onExpand,
  onCollapse,
  onLoadMore,
}: {
  threadId: string;
  branch: CommunityThreadBranch;
  expanded: boolean;
  branchLimit: number;
  currentUserId: string | null;
  highlightedReplyId: string | null;
  replyLikeCounts: Record<string, number>;
  replyLikedByUser: Set<string>;
  replyLiking: string;
  onLikeReply: (reply: CommunityV11Reply) => void;
  onReply: (replyId: string) => void;
  replyingTo: string | null;
  renderComposer: (parentId: string | null) => ReactNode;
  onDeleteReply: (reply: CommunityV11Reply) => void;
  onEditReply: (reply: CommunityV11Reply, body: string) => Promise<void>;
  onReportReply: (reply: CommunityV11Reply) => void;
  onExpand: () => void;
  onCollapse: () => void;
  onLoadMore: () => void;
}) {
  const visibleDescendants = visibleBranchReplies(branch, expanded, branchLimit);
  const hiddenCount = branch.descendants.length - visibleDescendants.length;

  return (
    <article className="community-thread-branch">
      <ReplyRow
        threadId={threadId}
        reply={branch.root}
        highlighted={highlightedReplyId === branch.root.id}
        likeCount={replyLikeCounts[branch.root.id] ?? 0}
        liked={replyLikedByUser.has(branch.root.id)}
        likeDisabled={replyLiking === branch.root.id}
        canDelete={Boolean(currentUserId && branch.root.author_id === currentUserId)}
        onLike={() => onLikeReply(branch.root as CommunityV11Reply)}
        onReply={() => onReply(branch.root.id)}
        repliesOpen={replyingTo === branch.root.id}
        onDelete={() => onDeleteReply(branch.root as CommunityV11Reply)}
        onEdit={body => onEditReply(branch.root as CommunityV11Reply, body)}
        onReport={() => onReportReply(branch.root as CommunityV11Reply)}
      />
      {(visibleDescendants.length > 0 || replyingTo === branch.root.id) && (
        <div className="community-thread-branch-replies">
          {replyingTo === branch.root.id ? renderComposer(branch.root.id) : null}
          {visibleDescendants.map(({ reply }) => (
            <Fragment key={reply.id}>
            <ReplyRow
              threadId={threadId}
              reply={reply}
              highlighted={highlightedReplyId === reply.id}
              likeCount={replyLikeCounts[reply.id] ?? 0}
              liked={replyLikedByUser.has(reply.id)}
              likeDisabled={replyLiking === reply.id}
              canDelete={Boolean(currentUserId && reply.author_id === currentUserId)}
              onLike={() => onLikeReply(reply as CommunityV11Reply)}
              onReply={() => onReply(reply.id)}
              repliesOpen={replyingTo === reply.id}
              onDelete={() => onDeleteReply(reply as CommunityV11Reply)}
              onEdit={body => onEditReply(reply as CommunityV11Reply, body)}
              onReport={() => onReportReply(reply as CommunityV11Reply)}
            />
            {replyingTo === reply.id ? renderComposer(reply.id) : null}
            </Fragment>
          ))}
        </div>
      )}

      {branch.descendants.length > COMMUNITY_BRANCH_PREVIEW_SIZE && (
        <div className="community-thread-branch-controls">
          {!expanded ? (
            <button type="button" onClick={onExpand}>
              View {branch.descendants.length - COMMUNITY_BRANCH_PREVIEW_SIZE} more {branch.descendants.length - COMMUNITY_BRANCH_PREVIEW_SIZE === 1 ? 'reply' : 'replies'}
            </button>
          ) : (
            <>
              {hiddenCount > 0 && (
                <button type="button" onClick={onLoadMore}>
                  Load {Math.min(COMMUNITY_BRANCH_PAGE_SIZE, hiddenCount)} more
                </button>
              )}
              <button type="button" onClick={onCollapse}>Hide replies</button>
            </>
          )}
        </div>
      )}
    </article>
  );
}

function ReplyRow({
  threadId,
  reply,
  highlighted,
  likeCount,
  liked,
  likeDisabled,
  canDelete,
  onLike,
  onReply,
  repliesOpen,
  onDelete,
  onEdit,
  onReport,
}: {
  threadId: string;
  reply: SocialReply;
  highlighted: boolean;
  likeCount: number;
  liked: boolean;
  likeDisabled: boolean;
  canDelete: boolean;
  onLike: () => void;
  onReply: () => void;
  repliesOpen: boolean;
  onDelete: () => void;
  onEdit: (body: string) => Promise<void>;
  onReport: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [editBody, setEditBody] = useState(reply.body);
  const [editSaving, setEditSaving] = useState(false);
  const href = `/community/thread/${threadId}/reply/${reply.id}`;

  async function saveEdit() {
    if (editSaving || !editBody.trim()) return;
    setEditSaving(true);
    try {
      await onEdit(editBody);
      setEditing(false);
    } finally {
      setEditSaving(false);
    }
  }

  return (
    <SocialPostRow
      post={reply}
      articleId={`community-reply-${reply.id}`}
      replyId={reply.id}
      rowClassName={`ui44-list-row-reply community-thread-reply${highlighted ? ' community-thread-reply-highlighted' : ''}`}
      hrefOverride={href}
      contentLabel="Reply"
      likeCount={likeCount}
      liked={liked}
      onLike={onLike}
      onReplyClick={onReply}
      mobileReplyActionLabel
      repliesOpen={repliesOpen}
      canDelete={canDelete}
      canEdit={canDelete}
      onDelete={onDelete}
      onEdit={() => {
        setEditBody(reply.body);
        setEditing(true);
      }}
      onReport={onReport}
      disabled={likeDisabled}
      handleOnly={false}
      showAuthorHandle={false}
      rowClickable={false}
      editing={editing}
      editBody={editBody}
      editSaving={editSaving}
      onEditBodyChange={setEditBody}
      onSaveEdit={() => { void saveEdit(); }}
      onCancelEdit={() => {
        setEditBody(reply.body);
        setEditing(false);
      }}
    />
  );
}
