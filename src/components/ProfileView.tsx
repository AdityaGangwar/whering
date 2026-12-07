import React, { useEffect, useMemo, useState } from 'react';
import { useWhering } from '../services/wheringStore';
import type { OutfitPost } from '../types/whering';
import { Avatar } from './Avatar';
import { ChevronLeftIcon, CloseIcon, DownvoteIcon, MessageIcon, MoonIcon, SlidersIcon, SunIcon, UpvoteIcon } from './Icons';
import { ModerationMenu } from './ModerationMenu';
import { OutfitImage } from './OutfitImage';
import { StyleCredBadge } from './StyleCredBadge';

interface ProfileViewProps {
  userId: string;
  onBackToOwnProfile: () => void;
  onOpenPreferences: () => void;
  onOpenCamera: () => void;
  onOpenDetail: (post: OutfitPost) => void;
  onOpenUserProfile: (userId: string) => void;
  onMessageUser: (userId: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userId,
  onBackToOwnProfile,
  onOpenPreferences,
  onOpenCamera,
  onOpenDetail,
  onOpenUserProfile,
  onMessageUser,
}) => {
  const {
    state,
    getUserById,
    isFollowing,
    toggleFollow,
    toggleAllowDms,
    toggleTheme,
    unblockUser,
    incrementView,
    exportSyncCode,
    importSyncCode,
    resetAppData,
  } = useWhering();
  const [tab, setTab] = useState<'posts' | 'saved'>('posts');
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [syncInput, setSyncInput] = useState('');
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  const profile = getUserById(userId);
  const isMe = profile.id === state.currentUser.id;
  const following = isFollowing(profile.id);

  const authoredPosts = useMemo(
    () => state.posts.filter((post) => post.authorId === profile.id),
    [state.posts, profile.id]
  );

  const savedPosts = useMemo(
    () => (isMe ? state.posts.filter((post) => post.savedByMe) : []),
    [state.posts, isMe]
  );

  useEffect(() => {
    if (!showFollowingModal) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowFollowingModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFollowingModal]);

  const displayedPosts = tab === 'saved' && isMe ? savedPosts : authoredPosts;

  return (
    <div className="px-4 sm:px-0 pt-3 sm:pt-0 space-y-6">
      {!isMe && (
        <button
          type="button"
          onClick={onBackToOwnProfile}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-card px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent-border"
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span>Back to My Profile</span>
        </button>
      )}

      {/* Anonymous Profile Header Card */}
      <section className="rounded-2xl border border-line bg-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex items-start gap-4 min-w-0 flex-1">
            <Avatar user={profile} size="xl" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink break-all sm:break-normal">
                  {profile.handle}
                </h1>
                <span className="rounded bg-accent px-2 py-0.5 text-xs font-extrabold text-ink-on-accent">
                  {profile.persona}
                </span>
                <StyleCredBadge userId={profile.id} showPoints />
              </div>
              <p className="text-xs font-semibold text-ink-muted">
                Anonymous Profile · Custom Avatar
                {profile.fitProfile
                  ? ` · Fit Twin Baseline: ${profile.fitProfile.height} (${profile.fitProfile.buildType})`
                  : ''}
              </p>
              <p className="pt-1 text-sm text-ink leading-relaxed max-w-xl">
                {profile.bio || 'No bio added yet.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {isMe ? (
              <>
                <button
                  type="button"
                  onClick={onOpenPreferences}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-xs font-bold text-ink hover:border-accent-border"
                >
                  <SlidersIcon className="w-4 h-4 text-accent-ink" />
                  <span>Edit Avatar & Taste</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenCamera}
                  className="min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
                >
                  Snap Fit
                </button>
              </>
            ) : (
              <>
                {/* Message button is hidden when the user has disabled DMs */}
                {profile.allowDms && (
                  <button
                    type="button"
                    onClick={() => onMessageUser(profile.id)}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-bold text-ink hover:border-accent-border"
                  >
                    <MessageIcon className="w-4 h-4 text-accent-ink" />
                    <span>Message</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => toggleFollow(profile.id)}
                  className={`min-h-11 rounded-lg px-5 py-2 text-xs font-bold ${
                    following
                      ? 'border border-line bg-surface text-ink'
                      : 'bg-accent text-ink-on-accent hover:bg-accent-hover'
                  }`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
                <ModerationMenu
                  targetType="post"
                  targetId={profile.id}
                  targetUserId={profile.id}
                  targetHandle={profile.handle}
                />
              </>
            )}
          </div>
        </div>

        {/* Metrics & Privacy/Theme Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-line py-3.5">
          <div className="flex flex-wrap items-center gap-6">
            <div>
              <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                {authoredPosts.length}
              </span>{' '}
              <span className="text-xs text-ink-muted">Outfits</span>
            </div>
            <div>
              <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                {profile.followersCount.toLocaleString()}
              </span>{' '}
              <span className="text-xs text-ink-muted">Followers</span>
            </div>
            {isMe ? (
              <button
                type="button"
                onClick={() => setShowFollowingModal(true)}
                className="text-left hover:text-accent-ink"
              >
                <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                  {profile.followingCount.toLocaleString()}
                </span>{' '}
                <span className="text-xs text-ink-muted underline underline-offset-4">
                  Following
                </span>
              </button>
            ) : (
              <div>
                <span className="font-display text-lg font-extrabold text-ink tabular-nums">
                  {profile.followingCount.toLocaleString()}
                </span>{' '}
                <span className="text-xs text-ink-muted">Following</span>
              </div>
            )}
          </div>

          {isMe ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleTheme}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1 text-xs font-bold text-ink hover:border-accent-border"
              >
                {state.themeMode === 'dark' ? (
                  <SunIcon className="w-3.5 h-3.5 text-accent-ink" />
                ) : (
                  <MoonIcon className="w-3.5 h-3.5 text-accent-ink" />
                )}
                <span>{state.themeMode === 'dark' ? 'Theme: Dark Base' : 'Theme: Warm Cream'}</span>
              </button>
              <button
                type="button"
                onClick={toggleAllowDms}
                aria-pressed={!profile.allowDms}
                className={`min-h-9 rounded-lg border px-3 py-1 text-xs font-bold ${
                  profile.allowDms
                    ? 'border-line bg-surface text-ink'
                    : 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                }`}
              >
                {profile.allowDms ? 'DMs Enabled (Tap to Disable)' : 'DMs Disabled'}
              </button>
            </div>
          ) : (
            !profile.allowDms && (
              <span className="rounded border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                Direct Messages disabled by user
              </span>
            )
          )}
        </div>

        {/* Dynamic Style Preferences & Structured Exclusion Tags */}
        <div className="space-y-3">
          {profile.preferences.isCurrentlyExploring && (
            <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded bg-accent px-2 py-0.5 text-[11px] font-extrabold text-ink-on-accent">
                  Currently Exploring
                </span>
                <span className="text-xs font-semibold text-ink">
                  {profile.preferences.exclusions.length > 0
                    ? 'EXCEPT:'
                    : 'Open to all fits and colors'}
                </span>
                {profile.preferences.exclusions.map((rule) => (
                  <span
                    key={rule.id}
                    className="rounded border border-terracotta-border bg-terracotta-tint px-2 py-0.5 text-[11px] font-semibold text-terracotta-ink"
                  >
                    {rule.label}
                  </span>
                ))}
              </div>
            </div>
          )}

          {(profile.preferences.goals.length > 0 ||
            profile.preferences.aesthetics.length > 0) && (
            <div className="flex flex-wrap gap-1.5">
              {profile.preferences.aesthetics.map((aesthetic) => (
                <span
                  key={aesthetic}
                  className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink"
                >
                  {aesthetic}
                </span>
              ))}
              {profile.preferences.goals.map((goal) => (
                <span
                  key={goal}
                  className="rounded-md border border-line bg-canvas px-2.5 py-1 text-xs text-ink-muted"
                >
                  Goal: {goal}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Cross-Device Anonymous Sync Passphrase (Own Profile Only) */}
        {isMe && (
          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-aqua-ink">
                  Anonymous Cross-Device Sync Key
                </p>
                <p className="text-[11px] text-ink-muted">
                  Copy your recovery key to restore your handle, avatar, muted words, and boards on
                  another browser without email.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  const code = exportSyncCode();
                  if (navigator.clipboard?.writeText) {
                    navigator.clipboard.writeText(code).catch(() => {});
                  }
                  setSyncInput(code);
                  setSyncNotice('Sync key generated & copied to input box.');
                }}
                className="min-h-9 rounded-lg bg-aqua px-3 py-1 text-xs font-bold text-ink-on-accent hover:bg-aqua-hover"
              >
                Copy Sync Key
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              <label htmlFor="profile-sync-key-input" className="sr-only">
                Paste anonymous sync key
              </label>
              <input
                id="profile-sync-key-input"
                type="text"
                value={syncInput}
                onChange={(e) => setSyncInput(e.target.value)}
                placeholder="Paste WHERING-SYNC-V1:... key to restore"
                className="flex-1 min-h-9 rounded-lg border border-line bg-card px-3 text-xs text-ink placeholder:text-ink-muted"
              />
              <button
                type="button"
                onClick={() => {
                  const res = importSyncCode(syncInput);
                  setSyncNotice(res.message);
                }}
                className="min-h-9 rounded-lg border border-accent-border bg-card px-3 text-xs font-bold text-accent-ink hover:bg-accent hover:text-ink-on-accent"
              >
                Restore Key
              </button>
            </div>
            {syncNotice && (
              <p role="status" className="text-[11px] font-semibold text-accent-ink">
                {syncNotice}
              </p>
            )}
          </div>
        )}

        {/* Blocked Users Unblock List (Own Profile Only) */}
        {isMe && state.blockedUserIds.length > 0 && (
          <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
            <p className="text-xs font-bold text-terracotta-ink">
              Blocked Users ({state.blockedUserIds.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {state.blockedUserIds.map((blockedId) => {
                const blockedUser = getUserById(blockedId);
                return (
                  <button
                    key={blockedId}
                    type="button"
                    onClick={() => unblockUser(blockedId)}
                    className="min-h-9 rounded-md border border-line-strong bg-card px-2.5 py-1 text-xs font-semibold text-ink hover:border-accent-border"
                  >
                    Unblock {blockedUser.handle}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Grid Tabs */}
      <div className="flex items-center justify-between border-b border-line pb-2">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('posts')}
            className={`min-h-10 rounded-md px-3.5 py-1.5 text-xs font-bold ${
              tab === 'posts'
                ? 'bg-accent text-ink-on-accent'
                : 'text-ink-muted hover:text-ink'
            }`}
          >
            Outfits ({authoredPosts.length})
          </button>
          {isMe && (
            <button
              type="button"
              onClick={() => setTab('saved')}
              className={`min-h-10 rounded-md px-3.5 py-1.5 text-xs font-bold ${
                tab === 'saved'
                  ? 'bg-accent text-ink-on-accent'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              Saved ({savedPosts.length})
            </button>
          )}
        </div>

        {isMe && (
          <button
            type="button"
            onClick={resetAppData}
            className="min-h-10 rounded-md px-3 py-1.5 text-xs font-semibold text-ink-muted hover:text-terracotta-ink"
          >
            Reset App Data
          </button>
        )}
      </div>

      {/* Outfit Grid */}
      {displayedPosts.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            {tab === 'saved' ? 'No saved fits yet' : 'No outfit posts yet'}
          </h2>
          <p className="text-sm text-ink-muted">
            {tab === 'saved'
              ? 'Save outfits from the feed or Top 20 leaderboards to find them here.'
              : 'Open the raw studio to snap or upload your first anonymous look.'}
          </p>
          {isMe && tab === 'posts' && (
            <button
              type="button"
              onClick={onOpenCamera}
              className="min-h-11 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
            >
              Snap First Fit
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
          {displayedPosts.map((post) => (
            <button
              key={post.id}
              type="button"
              onClick={() => {
                incrementView(post.id);
                onOpenDetail(post);
              }}
              className="group relative aspect-[4/5] overflow-hidden rounded-xl border border-line bg-surface text-left hover:border-accent-border"
            >
              <OutfitImage
                src={post.imageUrl}
                fallbackSrc={post.fallbackVisualUrl}
                alt={`${post.occasion} outfit`}
                className="group-hover:scale-[1.03] transition-transform duration-300"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E1815] via-[#1E1815]/80 to-transparent p-2.5 flex items-center justify-between gap-2">
                <span className="truncate text-[11px] font-bold text-[#FFEBD4]">
                  {post.occasion}
                </span>
                <span className="inline-flex items-center gap-2 text-[11px] font-extrabold tabular-nums">
                  <span className="inline-flex items-center gap-0.5 text-accent">
                    <UpvoteIcon className="w-3 h-3" active />
                    {post.upvotes}
                  </span>
                  <span className="inline-flex items-center gap-0.5 text-terracotta">
                    <DownvoteIcon className="w-3 h-3" active />
                    {post.downvotes}
                  </span>
                </span>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Following Drawer Modal */}
      {showFollowingModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="following-modal-title"
          onClick={() => setShowFollowingModal(false)}
        >
          <div
            className="w-full max-w-md max-h-[80dvh] flex flex-col rounded-t-2xl sm:rounded-xl border border-line-strong bg-card text-ink"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line px-5 py-4">
              <h2 id="following-modal-title" className="font-display text-lg font-bold">
                Following ({state.followingIds.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowFollowingModal(false)}
                aria-label="Close following list"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
            <div className="overflow-y-auto p-4 space-y-2.5">
              {state.followingIds.length === 0 ? (
                <p className="text-sm text-ink-muted text-center py-6">
                  You are not following anyone yet.
                </p>
              ) : (
                state.followingIds.map((followedId) => {
                  const creator = getUserById(followedId);
                  return (
                    <div
                      key={creator.id}
                      className="flex items-center justify-between gap-3 rounded-lg border border-line bg-surface p-3"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setShowFollowingModal(false);
                          onOpenUserProfile(creator.id);
                        }}
                        className="flex items-center gap-3 text-left min-w-0"
                      >
                        <Avatar user={creator} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-xs font-bold text-ink">
                            {creator.handle}
                          </p>
                          <p className="truncate text-[11px] text-ink-muted">
                            {creator.persona}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleFollow(creator.id)}
                        className="min-h-9 rounded-md border border-line bg-card px-3 py-1 text-xs font-semibold text-ink"
                      >
                        Unfollow
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
