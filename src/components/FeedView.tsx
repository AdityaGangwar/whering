import React, { useMemo, useState } from 'react';
import { OCCASIONS } from '../data/mockData';
import { useWhering } from '../services/wheringStore';
import type { FeedSortMode, OccasionCategory, OutfitPost, WeatherTag } from '../types/whering';
import {
  doesPostMatchExclusions,
  doesTextMatchMutedKeywords,
  getNetScore,
  isFitTwinMatch,
  scorePostForUser,
  WEATHER_TAGS,
} from '../utils/preferences';
import { CloseIcon, SlidersIcon } from './Icons';
import { OutfitCard } from './OutfitCard';
import { StoriesBar } from './StoriesBar';

interface FeedViewProps {
  activeColorFilter: string | null;
  onChangeColorFilter: (colorName: string | null) => void;
  onOpenStory: (storyIndex: number) => void;
  onOpenCamera: () => void;
  onOpenPreferences: () => void;
  onOpenDetail: (post: OutfitPost) => void;
  onOpenComments: (post: OutfitPost) => void;
  onOpenDemographics: (post: OutfitPost) => void;
  onOpenBuyLinks: (post: OutfitPost) => void;
  onOpenUserProfile: (userId: string) => void;
}

export const FeedView: React.FC<FeedViewProps> = ({
  activeColorFilter,
  onChangeColorFilter,
  onOpenStory,
  onOpenCamera,
  onOpenPreferences,
  onOpenDetail,
  onOpenComments,
  onOpenDemographics,
  onOpenBuyLinks,
  onOpenUserProfile,
}) => {
  const { state, getUserById, togglePauseExclusions } = useWhering();
  const [selectedOccasion, setSelectedOccasion] = useState<'All' | OccasionCategory>('All');
  const [selectedWeather, setSelectedWeather] = useState<'All' | WeatherTag>('All');
  const [fitTwinOnly, setFitTwinOnly] = useState(false);
  const [sortMode, setSortMode] = useState<FeedSortMode>('for-you');
  const [visibleLimit, setVisibleLimit] = useState(10);

  const { preferences } = state.currentUser;

  // Cross-check tapped color swatch against user's Exploring color exclusions
  const colorConflictRule = useMemo(() => {
    if (
      !activeColorFilter ||
      !preferences.isCurrentlyExploring ||
      preferences.exclusionsPaused
    ) {
      return null;
    }
    const target = activeColorFilter.toLowerCase();
    return (
      preferences.exclusions.find((rule) => rule.normalizedKey.includes(target)) ?? null
    );
  }, [activeColorFilter, preferences]);

  const { visiblePosts, excludedCount } = useMemo(() => {
    const baseMatched = state.posts.filter((post) => {
      if (state.blockedUserIds.includes(post.authorId)) {
        return false;
      }
      if (selectedOccasion !== 'All' && post.occasion !== selectedOccasion) {
        return false;
      }
      if (selectedWeather !== 'All' && !(post.weatherTags ?? []).includes(selectedWeather)) {
        return false;
      }
      if (fitTwinOnly) {
        const author = getUserById(post.authorId);
        if (!isFitTwinMatch(state.currentUser, post.fitReference, author.persona)) {
          return false;
        }
      }
      if (
        sortMode === 'following' &&
        !state.followingIds.includes(post.authorId) &&
        post.authorId !== state.currentUser.id
      ) {
        return false;
      }
      if (activeColorFilter) {
        const swatchMatch = post.colorSwatches.some(
          (sw) => sw.name.toLowerCase() === activeColorFilter.toLowerCase()
        );
        const tagMatch = post.colorTags.some(
          (tag) => tag.toLowerCase() === activeColorFilter.toLowerCase()
        );
        if (!swatchMatch && !tagMatch) {
          return false;
        }
      }
      return true;
    });

    const filtered = baseMatched.filter((post) => {
      if (
        preferences.isCurrentlyExploring &&
        doesPostMatchExclusions(post, preferences.exclusions, preferences.exclusionsPaused)
      ) {
        return false;
      }
      if (!preferences.exclusionsPaused && preferences.mutedKeywords?.length) {
        const searchable = `${post.caption} ${post.occasion} ${post.fitTags.join(' ')} ${post.pieces
          .map((p) => p.name)
          .join(' ')}`;
        if (doesTextMatchMutedKeywords(searchable, preferences.mutedKeywords)) {
          return false;
        }
      }
      return true;
    });
    const blockedCount = baseMatched.length - filtered.length;

    const sorted = filtered.slice().sort((a, b) => {
      if (sortMode === 'top-voted') {
        return getNetScore(b) - getNetScore(a);
      }
      if (sortMode === 'latest') {
        return b.createdAtTimestamp - a.createdAtTimestamp;
      }
      return scorePostForUser(b, preferences) - scorePostForUser(a, preferences);
    });

    return { visiblePosts: sorted, excludedCount: blockedCount };
  }, [
    state.posts,
    state.blockedUserIds,
    state.followingIds,
    state.currentUser,
    getUserById,
    selectedOccasion,
    selectedWeather,
    fitTwinOnly,
    sortMode,
    activeColorFilter,
    preferences,
  ]);

  const slicedPosts = visiblePosts.slice(0, visibleLimit);

  const handleToggleSwatch = (colorName: string) => {
    if (activeColorFilter?.toLowerCase() === colorName.toLowerCase()) {
      onChangeColorFilter(null);
    } else {
      onChangeColorFilter(colorName);
      setVisibleLimit(10);
    }
  };

  return (
    <div className="space-y-4">
      <div className="px-4 sm:px-0 pt-3 sm:pt-0 flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold tracking-tight text-ink">
            Outfit Feed
          </h1>
          <p className="text-xs text-ink-muted">
            Anonymous fit checks ranked by community votes and occasion.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {typeof window !== 'undefined' && !window.Capacitor?.isNativePlatform?.() && (
            <a
              href="./downloads/whering-android.apk"
              download="whering-android.apk"
              className="inline-flex sm:hidden min-h-10 items-center rounded-lg border border-aqua-border bg-aqua-tint px-3 py-1.5 text-xs font-bold text-aqua-ink"
            >
              Get APK
            </a>
          )}
          <button
            type="button"
            onClick={onOpenCamera}
            className="hidden sm:inline-flex min-h-11 items-center rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
          >
            Post Fit Check
          </button>
        </div>
      </div>

      {/* 24h Outfit Stories */}
      <StoriesBar onOpenStory={onOpenStory} onOpenCamera={onOpenCamera} />

      {/* Active Color Swatch Filter Banner (with Exploring Exclusion Cross-Check) */}
      {activeColorFilter && (
        <div className="mx-3 sm:mx-0 rounded-xl border border-accent-border bg-accent-tint p-3.5 flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-accent-ink">
              Filtering feed by {activeColorFilter} color tone
            </p>
            {colorConflictRule && (
              <p className="text-xs text-terracotta-ink mt-0.5">
                Cross-check: Your Exploring exclusion ({colorConflictRule.label}) hides matching
                outfits unless paused.
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {colorConflictRule && (
              <button
                type="button"
                onClick={togglePauseExclusions}
                className="min-h-9 rounded-md border border-accent-border bg-card px-2.5 py-1 text-xs font-bold text-accent-ink"
              >
                Pause Rules
              </button>
            )}
            <button
              type="button"
              onClick={() => onChangeColorFilter(null)}
              aria-label="Clear color tone filter"
              className="inline-flex min-h-9 items-center gap-1 rounded-md bg-accent px-3 py-1 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
            >
              <span>Clear</span>
              <CloseIcon className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* Exploring & Exclusion Filter Status Strip */}
      {preferences.isCurrentlyExploring && (
        <div className="mx-3 sm:mx-0 rounded-xl border border-line bg-card p-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded bg-accent px-2 py-0.5 text-[11px] font-extrabold text-ink-on-accent">
                {preferences.exclusionsPaused ? 'Exploring (Rules Paused)' : 'Currently Exploring'}
              </span>
              {preferences.exclusions.length > 0 && (
                <span className="text-xs font-semibold text-ink">EXCEPT:</span>
              )}
              {preferences.exclusions.map((rule) => (
                <span
                  key={rule.id}
                  className={`rounded border px-2 py-0.5 text-[11px] font-medium ${
                    preferences.exclusionsPaused
                      ? 'border-line bg-surface text-ink-muted line-through'
                      : 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                  }`}
                >
                  {rule.label}
                </span>
              ))}
              {preferences.mutedKeywords?.map((kw) => (
                <span
                  key={kw}
                  className="rounded border border-aqua-border bg-aqua-tint px-2 py-0.5 text-[11px] font-medium text-aqua-ink"
                >
                  Muted: {kw}
                </span>
              ))}
              {excludedCount > 0 && !preferences.exclusionsPaused && (
                <span className="text-[11px] text-ink-muted tabular-nums">
                  ({excludedCount} hidden)
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              {preferences.exclusions.length > 0 && (
                <button
                  type="button"
                  onClick={togglePauseExclusions}
                  className="min-h-9 rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:border-accent-border"
                >
                  {preferences.exclusionsPaused ? 'Resume Rules' : 'Pause Rules'}
                </button>
              )}
              <button
                type="button"
                onClick={onOpenPreferences}
                className="inline-flex min-h-9 items-center gap-1 rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-accent-ink"
              >
                <SlidersIcon className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Occasion Filter Chips + Feed Sort */}
      <div className="px-3 sm:px-0 space-y-2.5">
        <div
          className="flex gap-2 overflow-x-auto sm:flex-wrap sm:overflow-visible no-scrollbar pb-1"
          role="tablist"
          aria-label="Filter feed by occasion"
        >
          {(['All', ...OCCASIONS] as const).map((occasion) => {
            const active = selectedOccasion === occasion;
            return (
              <button
                key={occasion}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedOccasion(occasion);
                  setVisibleLimit(10);
                }}
                className={`min-h-10 shrink-0 rounded-lg border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-accent bg-accent text-ink-on-accent'
                    : 'border-line bg-card text-ink hover:border-line-strong'
                }`}
              >
                {occasion}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(
              [
                { id: 'for-you', label: 'For You' },
                { id: 'top-voted', label: 'Top Voted' },
                { id: 'latest', label: 'Latest' },
                { id: 'following', label: 'Following' },
              ] as { id: FeedSortMode; label: string }[]
            ).map((tab) => {
              const active = sortMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSortMode(tab.id)}
                  aria-pressed={active}
                  className={`min-h-10 rounded-md px-3 py-1.5 text-xs font-bold transition-colors ${
                    active
                      ? 'bg-aqua text-ink-on-accent'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFitTwinOnly((prev) => !prev)}
              aria-pressed={fitTwinOnly}
              className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-bold transition-colors ${
                fitTwinOnly
                  ? 'border-aqua-border bg-aqua text-ink-on-accent'
                  : 'border-line bg-card text-ink-muted hover:text-ink'
              }`}
            >
              Fit Twins
            </button>
            <label htmlFor="weather-filter-select" className="sr-only">
              Filter by season or weather
            </label>
            <select
              id="weather-filter-select"
              value={selectedWeather}
              onChange={(e) => {
                setSelectedWeather(e.target.value as 'All' | WeatherTag);
                setVisibleLimit(10);
              }}
              className="min-h-9 rounded-md border border-line bg-card px-2.5 py-1 text-xs font-semibold text-ink"
            >
              <option value="All">All Weather</option>
              {WEATHER_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Feed Cards or Empty State */}
      {state.posts.length === 0 ? (
        <div className="mx-3 sm:mx-0 rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            No fit checks posted yet
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Upload your first outfit from your camera or photo library to kick off the community feed and live rankings.
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            <button
              type="button"
              onClick={onOpenCamera}
              className="min-h-11 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
            >
              Snap or Upload Fit Check
            </button>
          </div>
        </div>
      ) : slicedPosts.length === 0 ? (
        <div className="mx-3 sm:mx-0 rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            No outfits match these filters
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            {colorConflictRule
              ? `All ${activeColorFilter} outfits are currently hidden by your "${colorConflictRule.label}" exclusion rule.`
              : sortMode === 'following'
                ? 'None of the creators you follow have posted under this filter yet.'
                : 'Your active exclusion rules or color selection filtered out every look.'}
          </p>
          <div className="flex flex-wrap justify-center gap-2.5 pt-2">
            {preferences.isCurrentlyExploring &&
              preferences.exclusions.length > 0 &&
              !preferences.exclusionsPaused && (
                <button
                  type="button"
                  onClick={togglePauseExclusions}
                  className="min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent"
                >
                  Pause Exclusion Rules
                </button>
              )}
            <button
              type="button"
              onClick={() => {
                setSelectedOccasion('All');
                setSelectedWeather('All');
                setFitTwinOnly(false);
                setSortMode('for-you');
                onChangeColorFilter(null);
              }}
              className="min-h-11 rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink"
            >
              Reset All Filters
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-0 sm:space-y-5">
          {slicedPosts.map((post, idx) => (
            <OutfitCard
              key={post.id}
              post={post}
              priority={idx === 0}
              activeColorFilter={activeColorFilter}
              onFilterBySwatch={handleToggleSwatch}
              onOpenDetail={onOpenDetail}
              onOpenComments={onOpenComments}
              onOpenDemographics={onOpenDemographics}
              onOpenBuyLinks={onOpenBuyLinks}
              onOpenUserProfile={onOpenUserProfile}
            />
          ))}

          {visiblePosts.length > visibleLimit && (
            <div className="px-4 sm:px-0 pt-2">
              <button
                type="button"
                onClick={() => setVisibleLimit((prev) => prev + 10)}
                className="w-full min-h-11 rounded-xl border border-line bg-card px-4 py-3 text-sm font-bold text-ink hover:border-accent-border hover:text-accent-ink tabular-nums"
              >
                Load More Outfits ({visiblePosts.length - visibleLimit} remaining)
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
