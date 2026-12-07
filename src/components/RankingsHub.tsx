import React, { useMemo, useState } from 'react';
import { OCCASIONS, OCCASION_SUBTITLES } from '../data/mockData';
import { useWhering } from '../services/wheringStore';
import type { LeaderboardWindow, OccasionCategory, OutfitPost } from '../types/whering';
import { getNetScore, getTotalVotes } from '../utils/preferences';
import { Avatar } from './Avatar';
import { getBudgetTierBadgeClass } from './BuyLinksModal';
import {
  BagIcon,
  BookmarkIcon,
  ChevronLeftIcon,
  CommentIcon,
  DownvoteIcon,
  EyeIcon,
  InfoCircleIcon,
  UpvoteIcon,
} from './Icons';
import { OutfitImage } from './OutfitImage';
import { StyleCredBadge } from './StyleCredBadge';

interface RankingsHubProps {
  selectedOccasion: OccasionCategory | null;
  onSelectOccasion: (occasion: OccasionCategory | null) => void;
  onOpenDetail: (post: OutfitPost) => void;
  onOpenComments: (post: OutfitPost) => void;
  onOpenDemographics: (post: OutfitPost) => void;
  onOpenBuyLinks: (post: OutfitPost) => void;
  onOpenUserProfile: (userId: string) => void;
}

const WINDOW_MS: Record<Exclude<LeaderboardWindow, 'all'>, number> = {
  today: 24 * 3600 * 1000,
  week: 7 * 24 * 3600 * 1000,
};

export const RankingsHub: React.FC<RankingsHubProps> = ({
  selectedOccasion,
  onSelectOccasion,
  onOpenDetail,
  onOpenComments,
  onOpenDemographics,
  onOpenBuyLinks,
  onOpenUserProfile,
}) => {
  const { state, getUserById, isFollowing, toggleFollow, votePost, toggleSavePost, incrementView } =
    useWhering();
  const [timeWindow, setTimeWindow] = useState<LeaderboardWindow>('all');
  const [mountNow] = useState(() => Date.now());

  const occasionWinners = useMemo(() => {
    return OCCASIONS.map((occasion) => {
      const sorted = state.posts
        .filter(
          (post) =>
            post.occasion === occasion && !state.blockedUserIds.includes(post.authorId)
        )
        .slice()
        .sort((a, b) => getNetScore(b) - getNetScore(a) || b.upvotes - a.upvotes);
      return {
        occasion,
        leader: sorted[0],
        totalEntries: sorted.length,
      };
    });
  }, [state.posts, state.blockedUserIds]);

  const topTwenty = useMemo(() => {
    if (!selectedOccasion) return [];
    return state.posts
      .filter((post) => {
        if (post.occasion !== selectedOccasion) return false;
        if (state.blockedUserIds.includes(post.authorId)) return false;
        if (timeWindow !== 'all') {
          return mountNow - post.createdAtTimestamp <= WINDOW_MS[timeWindow];
        }
        return true;
      })
      .slice()
      .sort((a, b) => getNetScore(b) - getNetScore(a) || b.upvotes - a.upvotes)
      .slice(0, 20);
  }, [state.posts, state.blockedUserIds, selectedOccasion, timeWindow, mountNow]);

  if (!selectedOccasion) {
    return (
      <div className="px-4 sm:px-0 pt-3 sm:pt-0 space-y-6">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            Explore & Leaderboards
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-ink">
            Occasion Rankings
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Select an occasion banner to inspect the #1 outfit and browse the ranked Top 20.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {occasionWinners.map(({ occasion, leader, totalEntries }) => {
            const creator = leader ? getUserById(leader.authorId) : null;
            return (
              <button
                key={occasion}
                type="button"
                onClick={() => onSelectOccasion(occasion)}
                className="group relative flex flex-col overflow-hidden rounded-xl border border-line bg-card text-left hover:border-accent-border transition-colors"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface">
                  {leader && (
                    <OutfitImage
                      src={leader.imageUrl}
                      fallbackSrc={leader.fallbackVisualUrl}
                      alt={`Most voted ${occasion} outfit`}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1E1815] via-[#1E1815]/65 to-[#1E1815]/15" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="rounded-md bg-accent px-2.5 py-1 text-xs font-extrabold text-ink-on-accent">
                      Most Voted {occasion} Outfit
                    </span>
                    <span className="rounded-md border border-[#4A4038] bg-[#1E1815]/85 px-2 py-1 text-[11px] font-bold text-[#FFEBD4] tabular-nums">
                      Top {Math.min(20, totalEntries)}
                    </span>
                  </div>

                  {leader && creator && (
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <Avatar user={creator} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-[#FFEBD4]">
                              #1 {creator.handle}
                            </p>
                            <p className="truncate text-xs text-[#EED0AE]">{creator.persona}</p>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-md bg-[#1E1815]/90 border border-[#4A4038] px-2.5 py-1 text-xs font-extrabold text-accent tabular-nums">
                          {leader.upvotes.toLocaleString()} up · {leader.downvotes} down
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-4 flex items-center justify-between gap-3">
                  <p className="text-xs text-ink-muted line-clamp-1">
                    {OCCASION_SUBTITLES[occasion]}
                  </p>
                  <span className="shrink-0 text-xs font-bold text-accent-ink">
                    Open Top 20
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  const numberOne = topTwenty[0];
  const numberOneAuthor = numberOne ? getUserById(numberOne.authorId) : null;
  const remainingTopTwenty = topTwenty.slice(1);

  return (
    <div className="px-4 sm:px-0 pt-3 sm:pt-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onSelectOccasion(null)}
            aria-label="Back to all occasion rankings"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-card text-ink hover:border-accent-border"
          >
            <ChevronLeftIcon className="w-5 h-5" />
          </button>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
              Top 20 Leaderboard
            </p>
            <h1 className="font-display text-2xl font-extrabold text-ink">
              {selectedOccasion} Outfits
            </h1>
          </div>
        </div>

        {/* Segmented Time-Window Tabs: Today | This Week | All Time */}
        <div
          role="tablist"
          aria-label="Leaderboard time window"
          className="inline-flex rounded-xl border border-line bg-card p-1 gap-1"
        >
          {(
            [
              { id: 'today', label: 'Today' },
              { id: 'week', label: 'This Week' },
              { id: 'all', label: 'All Time' },
            ] as { id: LeaderboardWindow; label: string }[]
          ).map((win) => {
            const active = timeWindow === win.id;
            return (
              <button
                key={win.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTimeWindow(win.id)}
                className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                  active ? 'bg-accent text-ink-on-accent' : 'text-ink-muted hover:text-ink'
                }`}
              >
                {win.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Occasion Switcher */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar max-w-full">
        {OCCASIONS.map((occasion) => (
          <button
            key={occasion}
            type="button"
            onClick={() => onSelectOccasion(occasion)}
            className={`min-h-9 shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold ${
              occasion === selectedOccasion
                ? 'bg-accent-tint border border-accent-border text-accent-ink'
                : 'border border-line bg-card text-ink-muted hover:text-ink'
            }`}
          >
            {occasion}
          </button>
        ))}
      </div>

      {topTwenty.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            No entries in this time window
          </h2>
          <p className="text-sm text-ink-muted">
            Switch to This Week or All Time to view all ranked {selectedOccasion} outfits.
          </p>
          <button
            type="button"
            onClick={() => setTimeWindow('all')}
            className="min-h-11 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-on-accent"
          >
            View All Time
          </button>
        </div>
      ) : (
        <>
          {/* #1 Ranked Outfit Spotlight */}
          {numberOne && numberOneAuthor && (
            <section
              aria-label={`Number 1 ranked ${selectedOccasion} outfit`}
              className="overflow-hidden rounded-2xl border border-accent-border bg-card"
            >
              <div className="grid grid-cols-1 md:grid-cols-12">
                <div className="relative md:col-span-5 aspect-[4/5] md:aspect-auto md:min-h-[420px] w-full bg-surface overflow-hidden">
                  <button
                    type="button"
                    onClick={() => {
                      incrementView(numberOne.id);
                      onOpenDetail(numberOne);
                    }}
                    className="block w-full h-full text-left"
                  >
                    <OutfitImage
                      src={numberOne.imageUrl}
                      fallbackSrc={numberOne.fallbackVisualUrl}
                      alt={`#1 ${selectedOccasion} outfit by ${numberOneAuthor.handle}`}
                      priority
                    />
                  </button>
                  <span className="absolute top-4 left-4 rounded-md bg-accent px-3 py-1.5 font-display text-sm font-extrabold text-ink-on-accent tabular-nums">
                    #1 RANKED · {selectedOccasion.toUpperCase()}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenBuyLinks(numberOne)}
                    className="absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-1 rounded-md border border-[#4A4038] bg-[#1E1815]/90 px-2.5 py-1 text-xs font-bold text-accent"
                  >
                    <BagIcon className="w-3.5 h-3.5" />
                    <span>Buy Links</span>
                  </button>
                </div>

                <div className="md:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onOpenUserProfile(numberOneAuthor.id)}
                        className="flex items-center gap-3 text-left min-w-0"
                      >
                        <Avatar user={numberOneAuthor} size="md" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <p className="truncate text-base font-bold text-ink">
                              {numberOneAuthor.handle}
                            </p>
                            <StyleCredBadge userId={numberOneAuthor.id} />
                          </div>
                          <p className="truncate text-xs text-ink-muted">
                            {numberOneAuthor.persona}
                            {numberOne.fitReference ? ` · ${numberOne.fitReference}` : ''}
                          </p>
                        </div>
                      </button>
                      {numberOneAuthor.id !== state.currentUser.id && (
                        <button
                          type="button"
                          onClick={() => toggleFollow(numberOneAuthor.id)}
                          className={`min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-bold shrink-0 ${
                            isFollowing(numberOneAuthor.id)
                              ? 'border border-line bg-surface text-ink'
                              : 'bg-accent text-ink-on-accent hover:bg-accent-hover'
                          }`}
                        >
                          {isFollowing(numberOneAuthor.id) ? 'Following' : 'Follow'}
                        </button>
                      )}
                    </div>

                    <p className="text-sm text-ink leading-relaxed">{numberOne.caption}</p>

                    <div>
                      <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                        Winning Breakdown
                      </h2>
                      <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                        {numberOne.pieces.map((piece) => (
                          <li
                            key={piece.id}
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
                          >
                            <span className="text-ink-muted font-medium">{piece.slot}</span>
                            <div className="flex flex-wrap items-center justify-end gap-1.5 text-right">
                              {piece.budgetTier && (
                                <span
                                  className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${getBudgetTierBadgeClass(
                                    piece.budgetTier
                                  )}`}
                                >
                                  {piece.budgetTier}
                                </span>
                              )}
                              <span className="text-ink font-semibold">
                                {piece.name}
                                {piece.brand ? ` (${piece.brand})` : ''}
                              </span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => votePost(numberOne.id, 'up')}
                        aria-label={`Upvote #1 outfit (${numberOne.upvotes})`}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold tabular-nums ${
                          numberOne.userVote === 'up'
                            ? 'border-accent bg-accent text-ink-on-accent'
                            : 'border-line bg-surface text-ink'
                        }`}
                      >
                        <UpvoteIcon className="w-4 h-4" active={numberOne.userVote === 'up'} />
                        <span>{numberOne.upvotes.toLocaleString()}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => votePost(numberOne.id, 'down')}
                        aria-label={`Downvote #1 outfit (${numberOne.downvotes})`}
                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold tabular-nums ${
                          numberOne.userVote === 'down'
                            ? 'border-terracotta bg-terracotta text-ink-on-accent'
                            : 'border-line bg-surface text-ink'
                        }`}
                      >
                        <DownvoteIcon className="w-4 h-4" active={numberOne.userVote === 'down'} />
                        <span>{numberOne.downvotes.toLocaleString()}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenComments(numberOne)}
                        aria-label="Open styling feedback"
                        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink tabular-nums"
                      >
                        <CommentIcon className="w-4 h-4" />
                        <span>{numberOne.comments.length}</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right leading-tight">
                        <div className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                          <EyeIcon className="w-3.5 h-3.5 text-ink-muted" />
                          <span>{numberOne.views.toLocaleString()} views</span>
                        </div>
                        <p className="text-[11px] font-semibold text-ink-muted tabular-nums">
                          {getTotalVotes(numberOne).toLocaleString()} total votes
                        </p>
                      </div>

                      <div className="inline-flex items-center rounded-lg border border-line bg-surface">
                        <button
                          type="button"
                          onClick={() => toggleSavePost(numberOne.id)}
                          className={`inline-flex min-h-11 items-center gap-1.5 rounded-l-lg px-3 py-2 text-xs font-bold tabular-nums ${
                            numberOne.savedByMe ? 'text-accent-ink' : 'text-ink'
                          }`}
                        >
                          <BookmarkIcon className="w-4 h-4" filled={numberOne.savedByMe} />
                          <span>{numberOne.saveDemographics.totalSaves}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenDemographics(numberOne)}
                          aria-label="Inspect #1 save demographics"
                          className="inline-flex min-h-11 w-10 items-center justify-center rounded-r-lg border-l border-line text-ink-muted hover:text-accent-ink"
                        >
                          <InfoCircleIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Ranked #2 through #20 Grid */}
          {remainingTopTwenty.length > 0 && (
            <section
              aria-label={`Ranked #2 to #${topTwenty.length} ${selectedOccasion} outfits`}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-ink">
                  Ranked #2 to #{topTwenty.length}
                </h2>
                <span className="text-xs text-ink-muted tabular-nums">
                  {timeWindow === 'today'
                    ? 'Last 24 hours'
                    : timeWindow === 'week'
                      ? 'Last 7 days'
                      : 'All time'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {remainingTopTwenty.map((post, idx) => {
                  const rank = idx + 2;
                  const creator = getUserById(post.authorId);
                  const totalVotes = getTotalVotes(post);

                  return (
                    <article
                      key={post.id}
                      className="flex flex-col overflow-hidden rounded-xl border border-line bg-card"
                    >
                      <div className="relative aspect-[4/5] w-full bg-surface overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            incrementView(post.id);
                            onOpenDetail(post);
                          }}
                          className="block w-full h-full text-left"
                        >
                          <OutfitImage
                            src={post.imageUrl}
                            fallbackSrc={post.fallbackVisualUrl}
                            alt={`#${rank} ${selectedOccasion} outfit by ${creator.handle}`}
                          />
                        </button>
                        <span
                          className={`absolute top-3 left-3 rounded-md px-2.5 py-1 font-display text-xs font-extrabold tabular-nums ${
                            rank <= 3
                              ? 'bg-terracotta text-ink-on-accent'
                              : 'border border-[#4A4038] bg-[#1E1815]/90 text-[#FFEBD4]'
                          }`}
                        >
                          #{rank}
                        </span>
                        <button
                          type="button"
                          onClick={() => onOpenBuyLinks(post)}
                          className="absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-1 rounded bg-[#1E1815]/90 border border-[#4A4038] px-2.5 py-1 text-[11px] font-bold text-accent"
                        >
                          <BagIcon className="w-3 h-3" />
                          <span>Buy Links</span>
                        </button>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onOpenUserProfile(creator.id)}
                              className="flex items-center gap-2 text-left min-w-0"
                            >
                              <Avatar user={creator} size="sm" />
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1">
                                  <p className="truncate text-xs font-bold text-ink">
                                    {creator.handle}
                                  </p>
                                  <StyleCredBadge userId={creator.id} />
                                </div>
                                <p className="truncate text-[11px] text-ink-muted">
                                  {creator.persona}
                                  {post.fitReference ? ` · ${post.fitReference}` : ''}
                                </p>
                              </div>
                            </button>

                            <div className="text-right leading-tight shrink-0">
                              <div className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                                <EyeIcon className="w-3.5 h-3.5 text-ink-muted" />
                                <span>{post.views.toLocaleString()} views</span>
                              </div>
                              <p className="text-[11px] font-semibold text-ink-muted tabular-nums">
                                {totalVotes.toLocaleString()} total votes
                              </p>
                            </div>
                          </div>

                          <p className="text-xs text-ink line-clamp-2 leading-relaxed">
                            {post.caption}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => votePost(post.id, 'up')}
                              aria-label={`Upvote rank #${rank} (${post.upvotes})`}
                              className={`inline-flex min-h-10 items-center gap-1 rounded-md border px-2.5 text-xs font-bold tabular-nums ${
                                post.userVote === 'up'
                                  ? 'border-accent bg-accent text-ink-on-accent'
                                  : 'border-line bg-surface text-ink'
                              }`}
                            >
                              <UpvoteIcon className="w-3.5 h-3.5" active={post.userVote === 'up'} />
                              <span>{post.upvotes.toLocaleString()}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => votePost(post.id, 'down')}
                              aria-label={`Downvote rank #${rank} (${post.downvotes})`}
                              className={`inline-flex min-h-10 items-center gap-1 rounded-md border px-2.5 text-xs font-bold tabular-nums ${
                                post.userVote === 'down'
                                  ? 'border-terracotta bg-terracotta text-ink-on-accent'
                                  : 'border-line bg-surface text-ink'
                              }`}
                            >
                              <DownvoteIcon
                                className="w-3.5 h-3.5"
                                active={post.userVote === 'down'}
                              />
                              <span>{post.downvotes.toLocaleString()}</span>
                            </button>
                          </div>

                          <div className="inline-flex items-center rounded-md border border-line bg-surface">
                            <button
                              type="button"
                              onClick={() => toggleSavePost(post.id)}
                              aria-label={`Save rank #${rank}`}
                              className={`inline-flex min-h-10 items-center gap-1 rounded-l-md px-2.5 text-xs font-bold tabular-nums ${
                                post.savedByMe ? 'text-accent-ink' : 'text-ink'
                              }`}
                            >
                              <BookmarkIcon className="w-3.5 h-3.5" filled={post.savedByMe} />
                              <span>{post.saveDemographics.totalSaves}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenDemographics(post)}
                              aria-label={`Inspect rank #${rank} save demographics`}
                              className="inline-flex min-h-10 w-9 items-center justify-center rounded-r-md border-l border-line text-ink-muted hover:text-accent-ink"
                            >
                              <InfoCircleIcon className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
