import React, { useMemo, useState } from 'react';
import { OCCASIONS } from '../data/mockData';
import { useWhering } from '../services/wheringStore';
import type { OccasionCategory, OutfitPost } from '../types/whering';
import { computeLiveOccasionRank, getTotalVotes } from '../utils/preferences';
import { Avatar } from './Avatar';
import {
  BagIcon,
  BookmarkIcon,
  DownvoteIcon,
  EyeIcon,
  InfoCircleIcon,
  UpvoteIcon,
} from './Icons';
import { OutfitImage } from './OutfitImage';

interface SavedViewProps {
  onBrowseFeed: () => void;
  onOpenDetail: (post: OutfitPost) => void;
  onOpenDemographics: (post: OutfitPost) => void;
  onOpenBuyLinks: (post: OutfitPost) => void;
  onOpenUserProfile: (userId: string) => void;
}

export const SavedView: React.FC<SavedViewProps> = ({
  onBrowseFeed,
  onOpenDetail,
  onOpenDemographics,
  onOpenBuyLinks,
  onOpenUserProfile,
}) => {
  const {
    state,
    getUserById,
    toggleSavePost,
    incrementView,
    createSavedBoard,
    togglePostInBoard,
    deleteSavedBoard,
  } = useWhering();
  const [occasionFilter, setOccasionFilter] = useState<'All' | OccasionCategory>('All');
  const [selectedBoardId, setSelectedBoardId] = useState<'all' | string>('all');
  const [newBoardName, setNewBoardName] = useState('');

  const activeBoard =
    selectedBoardId === 'all'
      ? null
      : state.savedBoards.find((b) => b.id === selectedBoardId) ?? null;

  const savedPosts = useMemo(() => {
    return state.posts.filter((post) => {
      if (!post.savedByMe) return false;
      if (occasionFilter !== 'All' && post.occasion !== occasionFilter) return false;
      if (activeBoard && !activeBoard.postIds.includes(post.id)) return false;
      return true;
    });
  }, [state.posts, occasionFilter, activeBoard]);

  const handleCreateBoard = (event: React.FormEvent) => {
    event.preventDefault();
    if (!newBoardName.trim()) return;
    createSavedBoard(newBoardName);
    setNewBoardName('');
  };

  return (
    <div className="px-4 sm:px-0 pt-3 sm:pt-0 space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
          Historical Rank Archive
        </p>
        <h1 className="font-display text-2xl font-extrabold text-ink">
          Saved Outfits
        </h1>
        <p className="text-xs text-ink-muted">
          Tracks the exact date saved, the outfit ranking when you saved it, and its current live
          standing.
        </p>
      </div>

      {/* Saved Boards Manager */}
      <section
        aria-label="Saved outfit collections and boards"
        className="rounded-xl border border-line bg-card p-3.5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-bold text-ink">
            Saved Boards ({state.savedBoards.length})
          </span>
          <form onSubmit={handleCreateBoard} className="flex items-center gap-1.5">
            <label htmlFor="new-board-input" className="sr-only">
              Create new saved board
            </label>
            <input
              id="new-board-input"
              type="text"
              value={newBoardName}
              onChange={(e) => setNewBoardName(e.target.value)}
              placeholder="New board (e.g. Goa Trip)"
              className="min-h-9 w-44 rounded-lg border border-line bg-surface px-2.5 text-xs text-ink placeholder:text-ink-muted"
            />
            <button
              type="submit"
              className="min-h-9 rounded-lg bg-accent px-3 py-1 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
            >
              + Board
            </button>
          </form>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedBoardId('all')}
            className={`min-h-9 rounded-lg border px-3 py-1 text-xs font-bold ${
              selectedBoardId === 'all'
                ? 'border-aqua-border bg-aqua text-ink-on-accent'
                : 'border-line bg-surface text-ink'
            }`}
          >
            All Saved
          </button>
          {state.savedBoards.map((board) => (
            <div key={board.id} className="inline-flex items-center">
              <button
                type="button"
                onClick={() => setSelectedBoardId(board.id)}
                className={`min-h-9 border px-3 py-1 text-xs font-semibold tabular-nums ${
                  selectedBoardId === board.id
                    ? 'rounded-l-lg border-aqua-border bg-aqua text-ink-on-accent'
                    : 'rounded-l-lg border-line bg-surface text-ink'
                }`}
              >
                {board.name} ({board.postIds.length})
              </button>
              <button
                type="button"
                onClick={() => {
                  if (selectedBoardId === board.id) setSelectedBoardId('all');
                  deleteSavedBoard(board.id);
                }}
                aria-label={`Delete board ${board.name}`}
                className="min-h-9 rounded-r-lg border border-l-0 border-line bg-card px-2 text-xs text-ink-muted hover:text-terracotta-ink"
              >
                ×
              </button>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap gap-2 pb-1">
        {(['All', ...OCCASIONS] as const).map((occ) => (
          <button
            key={occ}
            type="button"
            onClick={() => setOccasionFilter(occ)}
            className={`min-h-10 shrink-0 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
              occasionFilter === occ
                ? 'border-accent bg-accent text-ink-on-accent'
                : 'border-line bg-card text-ink'
            }`}
          >
            {occ}
          </button>
        ))}
      </div>

      {savedPosts.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            No saved outfits here yet
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Tap Save on any fit in the feed or Top 20 leaderboards to capture a historical rank
            snapshot.
          </p>
          <button
            type="button"
            onClick={onBrowseFeed}
            className="min-h-11 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
          >
            Browse Outfit Feed
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {savedPosts.map((post) => {
            const creator = getUserById(post.authorId);
            const snapshot = state.savedSnapshots[post.id];
            const liveRank = computeLiveOccasionRank(state.posts, post.id, post.occasion);
            const totalVotes = getTotalVotes(post);

            const savedRankLabel = snapshot?.savedRank
              ? `#${snapshot.savedRank} in ${snapshot.savedOccasion}`
              : 'Unranked when saved';
            const liveRankLabel = liveRank
              ? `Currently #${liveRank} in ${post.occasion}`
              : 'Currently Unranked';

            return (
              <article
                key={post.id}
                className="overflow-hidden rounded-xl border border-line bg-card flex flex-col"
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
                      alt={`Saved ${post.occasion} outfit by ${creator.handle}`}
                    />
                  </button>
                  <span className="absolute top-3 left-3 rounded bg-[#1E1815]/90 border border-[#4A4038] px-2.5 py-1 text-xs font-bold text-accent">
                    {post.occasion}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenBuyLinks(post)}
                    className="absolute bottom-3 right-3 inline-flex min-h-9 items-center gap-1 rounded-md border border-[#4A4038] bg-[#1E1815]/90 px-2.5 py-1 text-[11px] font-bold text-[#FFEBD4] hover:border-accent"
                  >
                    <BagIcon className="w-3.5 h-3.5 text-accent" />
                    <span>Buy Links</span>
                  </button>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenUserProfile(creator.id)}
                        className="flex items-center gap-2 text-left min-w-0"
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

                      <div className="text-right leading-tight">
                        <div className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                          <EyeIcon className="w-3.5 h-3.5 text-ink-muted" />
                          <span>{post.views.toLocaleString()} views</span>
                        </div>
                        <p className="text-[11px] font-semibold text-ink-muted tabular-nums">
                          {totalVotes.toLocaleString()} total votes
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-ink line-clamp-2">{post.caption}</p>

                    {/* Assign to Saved Boards */}
                    {state.savedBoards.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase text-ink-muted">
                          Boards:
                        </span>
                        {state.savedBoards.map((board) => {
                          const assigned = board.postIds.includes(post.id);
                          return (
                            <button
                              key={board.id}
                              type="button"
                              onClick={() => togglePostInBoard(board.id, post.id)}
                              aria-pressed={assigned}
                              className={`rounded border px-2 py-0.5 text-[10px] font-bold transition-colors ${
                                assigned
                                  ? 'border-aqua-border bg-aqua text-ink-on-accent'
                                  : 'border-line bg-surface text-ink-muted hover:text-ink'
                              }`}
                            >
                              {assigned ? `✓ ${board.name}` : `+ ${board.name}`}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Historical Rank Snapshot Box */}
                    <div className="rounded-lg border border-line bg-surface p-3 space-y-1.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-ink-muted">Saved on</span>
                        <span className="font-semibold text-ink tabular-nums">
                          {snapshot?.savedAtDisplay ?? 'Recently'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-ink-muted">Rank when saved</span>
                        <span className="font-semibold text-ink tabular-nums">
                          {savedRankLabel}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 pt-1 border-t border-line">
                        <span className="text-ink-muted">Live standing</span>
                        <span className="font-bold text-accent-ink tabular-nums">
                          {liveRankLabel}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
                    <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
                      <span className="inline-flex items-center gap-1 text-ink">
                        <UpvoteIcon className="w-3.5 h-3.5 text-accent-ink" active />
                        {post.upvotes.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1 text-ink-muted">
                        <DownvoteIcon className="w-3.5 h-3.5 text-terracotta-ink" active />
                        {post.downvotes.toLocaleString()}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onOpenDemographics(post)}
                        aria-label="Inspect who saved this outfit"
                        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-line bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent-border"
                      >
                        <InfoCircleIcon className="w-3.5 h-3.5 text-accent-ink" />
                        <span>{post.saveDemographics.totalSaves}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => toggleSavePost(post.id)}
                        aria-label="Remove from saved outfits"
                        className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-accent-border bg-accent-tint px-3 py-1.5 text-xs font-bold text-accent-ink"
                      >
                        <BookmarkIcon className="w-3.5 h-3.5" filled />
                        <span>Saved</span>
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
