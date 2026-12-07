import React, { useMemo, useState } from 'react';
import { OCCASIONS } from '../data/mockData';
import { useWhering } from '../services/wheringStore';
import type { OccasionCategory, OutfitPost } from '../types/whering';
import { getNetScore } from '../utils/preferences';
import { Avatar } from './Avatar';
import { OutfitImage } from './OutfitImage';

interface TopRankedSidebarProps {
  onOpenOccasionLeaderboard: (occasion: OccasionCategory) => void;
  onSelectPost: (post: OutfitPost) => void;
}

export const TopRankedSidebar: React.FC<TopRankedSidebarProps> = ({
  onOpenOccasionLeaderboard,
  onSelectPost,
}) => {
  const { state, getUserById } = useWhering();
  const [selectedOccasion, setSelectedOccasion] = useState<OccasionCategory>('College');

  const topFive = useMemo(() => {
    return state.posts
      .filter((post) => post.occasion === selectedOccasion)
      .slice()
      .sort((a, b) => getNetScore(b) - getNetScore(a) || b.upvotes - a.upvotes)
      .slice(0, 5);
  }, [state.posts, selectedOccasion]);

  const leader = topFive[0];
  const runnersUp = topFive.slice(1);

  return (
    <aside
      aria-label="Live top ranked outfits by occasion"
      className="hidden xl:block w-[340px] shrink-0"
    >
      <div className="sticky top-6 space-y-4">
        <div className="rounded-xl border border-line bg-card p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-accent-ink">
                Live Standings
              </p>
              <h2 className="font-display text-base font-bold text-ink">
                Top Ranked by Occasion
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenOccasionLeaderboard(selectedOccasion)}
              className="min-h-9 rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-accent-border hover:text-accent-ink"
            >
              Top 20
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5 mb-4" role="tablist" aria-label="Select occasion">
            {OCCASIONS.map((occasion) => {
              const active = occasion === selectedOccasion;
              return (
                <button
                  key={occasion}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedOccasion(occasion)}
                  className={`min-h-8 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-accent text-ink-on-accent'
                      : 'bg-surface text-ink-muted hover:text-ink'
                  }`}
                >
                  {occasion}
                </button>
              );
            })}
          </div>

          {leader ? (
            <button
              type="button"
              onClick={() => onSelectPost(leader)}
              className="group block w-full text-left rounded-lg border border-line bg-surface overflow-hidden hover:border-accent-border transition-colors"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <OutfitImage
                  src={leader.imageUrl}
                  fallbackSrc={leader.fallbackVisualUrl}
                  alt={`${selectedOccasion} #1 outfit by ${getUserById(leader.authorId).handle}`}
                  className="group-hover:scale-[1.02] transition-transform duration-300"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#1E1815] via-[#1E1815]/85 to-transparent p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center rounded bg-accent px-2 py-0.5 text-xs font-extrabold text-ink-on-accent tabular-nums">
                      #1 {selectedOccasion}
                    </span>
                    <span className="rounded bg-[#1E1815]/85 px-2 py-0.5 text-xs font-bold text-[#FFEBD4] tabular-nums">
                      {leader.upvotes.toLocaleString()} up · {leader.downvotes} down
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-[#FFEBD4] line-clamp-1">
                    {getUserById(leader.authorId).handle}
                  </p>
                </div>
              </div>
            </button>
          ) : (
            <div className="rounded-lg border border-dashed border-line bg-surface p-4 text-center">
              <p className="text-xs font-semibold text-ink">
                No {selectedOccasion} outfits ranked yet
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                First upload in this category takes #1.
              </p>
            </div>
          )}

          <div className="mt-3 divide-y divide-line">
            {runnersUp.map((post, idx) => {
              const creator = getUserById(post.authorId);
              return (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => onSelectPost(post)}
                  className="flex w-full items-center gap-3 py-2.5 text-left hover:bg-surface px-1.5 rounded-md transition-colors"
                >
                  <span className="w-6 text-xs font-extrabold text-ink-muted tabular-nums">
                    #{idx + 2}
                  </span>
                  <Avatar user={creator} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-ink">
                      {creator.handle}
                    </p>
                    <p className="truncate text-[11px] text-ink-muted">{creator.persona}</p>
                  </div>
                  <div className="text-right shrink-0 tabular-nums leading-tight">
                    <p className="text-[11px] font-bold text-accent-ink">
                      {post.upvotes.toLocaleString()} up
                    </p>
                    <p className="text-[10px] font-semibold text-terracotta-ink">
                      {post.downvotes} down
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-card p-4">
          <p className="text-xs font-semibold text-ink">Anonymous Feed Filter</p>
          <p className="mt-1 text-xs text-ink-muted">
            {state.currentUser.preferences.isCurrentlyExploring
              ? `Exploring mode active with ${state.currentUser.preferences.exclusions.length} exclusion rule${
                  state.currentUser.preferences.exclusions.length === 1 ? '' : 's'
                }.`
              : `${state.currentUser.preferences.aesthetics.length} aesthetic preference${
                  state.currentUser.preferences.aesthetics.length === 1 ? '' : 's'
                } active.`}
          </p>
        </div>
      </div>
    </aside>
  );
};
