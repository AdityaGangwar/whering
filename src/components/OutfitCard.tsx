import React, { useState } from 'react';
import { useWhering } from '../services/wheringStore';
import type { OutfitPost } from '../types/whering';
import { getTotalVotes, isFitTwinMatch } from '../utils/preferences';
import { Avatar } from './Avatar';
import {
  BagIcon,
  BookmarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CommentIcon,
  DownvoteIcon,
  EyeIcon,
  InfoCircleIcon,
  UpvoteIcon,
} from './Icons';
import { ModerationMenu } from './ModerationMenu';
import { OutfitImage } from './OutfitImage';
import { StyleCredBadge } from './StyleCredBadge';

interface OutfitCardProps {
  post: OutfitPost;
  priority?: boolean;
  rankBadge?: number;
  activeColorFilter?: string | null;
  onFilterBySwatch?: (colorName: string) => void;
  onOpenDetail: (post: OutfitPost) => void;
  onOpenComments: (post: OutfitPost) => void;
  onOpenDemographics: (post: OutfitPost) => void;
  onOpenBuyLinks: (post: OutfitPost) => void;
  onOpenUserProfile: (userId: string) => void;
}

export const OutfitCard: React.FC<OutfitCardProps> = ({
  post,
  priority = false,
  rankBadge,
  activeColorFilter,
  onFilterBySwatch,
  onOpenDetail,
  onOpenComments,
  onOpenDemographics,
  onOpenBuyLinks,
  onOpenUserProfile,
}) => {
  const { state, getUserById, isFollowing, toggleFollow, votePost, toggleSavePost, incrementView } =
    useWhering();
  const author = getUserById(post.authorId);
  const following = isFollowing(author.id);
  const isMe = author.id === state.currentUser.id;
  const totalVotes = getTotalVotes(post);
  const [slideIndex, setSlideIndex] = useState(0);

  const variations = post.variations ?? [];
  const hasThreadSlides = variations.length > 1;
  const activeSlide = hasThreadSlides ? variations[slideIndex % variations.length] : null;
  const displayedImage = activeSlide?.imageUrl ?? post.imageUrl;
  const displayedFallback = activeSlide?.fallbackVisualUrl ?? post.fallbackVisualUrl;
  const fitTwin = !isMe && isFitTwinMatch(state.currentUser, post.fitReference, author.persona);

  const handleOpenPost = () => {
    incrementView(post.id);
    onOpenDetail(post);
  };

  return (
    <article className="border-b sm:border sm:rounded-xl border-line bg-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => onOpenUserProfile(author.id)}
            aria-label={`Open ${author.handle} profile`}
            className="shrink-0 rounded-full"
          >
            <Avatar user={author} size="md" />
          </button>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => onOpenUserProfile(author.id)}
                className="truncate text-sm font-bold text-ink hover:text-accent-ink"
              >
                {author.handle}
              </button>
              <StyleCredBadge userId={author.id} />
              {fitTwin && (
                <span className="rounded border border-aqua-border bg-aqua-tint px-1.5 py-0.5 text-[10px] font-bold text-aqua-ink">
                  Fit Twin
                </span>
              )}
              <span className="text-xs text-ink-muted shrink-0">· {post.createdAt}</span>
            </div>
            <p className="truncate text-xs text-ink-muted">
              {author.persona}
              {post.fitReference ? ` · ${post.fitReference}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="rounded-md border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink">
            {post.occasion}
          </span>
          {!isMe && (
            <button
              type="button"
              onClick={() => toggleFollow(author.id)}
              className={`min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                following
                  ? 'border border-line bg-surface text-ink hover:border-line-strong'
                  : 'bg-accent text-ink-on-accent hover:bg-accent-hover'
              }`}
            >
              {following ? 'Following' : 'Follow'}
            </button>
          )}
          <ModerationMenu
            targetType="post"
            targetId={post.id}
            targetUserId={author.id}
            targetHandle={author.handle}
            compact
          />
        </div>
      </div>

      {/* Outfit Photo (or 1-Piece, 3-Ways Interactive Slides) */}
      <div className="relative aspect-[4/5] bg-surface overflow-hidden">
        <button
          type="button"
          onClick={handleOpenPost}
          aria-label={`Inspect ${post.occasion} outfit by ${author.handle}`}
          className="group block w-full h-full text-left"
        >
          <OutfitImage
            src={displayedImage}
            fallbackSrc={displayedFallback}
            alt={`${post.occasion} outfit check by ${author.handle}`}
            priority={priority}
            className="group-hover:scale-[1.015] transition-transform duration-300"
          />
        </button>

        {rankBadge !== undefined && (
          <span
            className={`pointer-events-none absolute top-3 left-3 rounded-md px-2.5 py-1 font-display text-xs font-extrabold tabular-nums ${
              rankBadge === 1
                ? 'bg-accent text-ink-on-accent'
                : rankBadge <= 3
                  ? 'bg-terracotta text-ink-on-accent'
                  : 'border border-line-strong bg-[#1E1815]/90 text-[#FFEBD4]'
            }`}
          >
            #{rankBadge} {post.occasion}
          </span>
        )}

        {hasThreadSlides && post.pieceThreadTitle && (
          <span className="pointer-events-none absolute top-3 right-3 max-w-[65%] truncate rounded-md border border-[#4A4038] bg-[#1E1815]/90 px-2.5 py-1 text-[11px] font-bold text-accent">
            {post.pieceThreadTitle}
          </span>
        )}

        {hasThreadSlides && (
          <div className="absolute inset-x-3 bottom-14 flex items-center justify-between gap-2 pointer-events-none">
            <button
              type="button"
              onClick={() =>
                setSlideIndex((prev) => (prev - 1 + variations.length) % variations.length)
              }
              aria-label="Previous styling look"
              className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#4A4038] bg-[#1E1815]/90 text-[#FFEBD4] hover:border-accent"
            >
              <ChevronLeftIcon className="w-4 h-4" />
            </button>
            <div className="pointer-events-auto flex items-center gap-1 rounded-full border border-[#4A4038] bg-[#1E1815]/90 px-2.5 py-1">
              {variations.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  aria-label={`View ${v.label}`}
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold transition-colors ${
                    idx === slideIndex
                      ? 'bg-accent text-ink-on-accent'
                      : 'text-[#FFEBD4]/80 hover:text-[#FFEBD4]'
                  }`}
                >
                  {idx + 1}/{variations.length}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => setSlideIndex((prev) => (prev + 1) % variations.length)}
              aria-label="Next styling look"
              className="pointer-events-auto inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#4A4038] bg-[#1E1815]/90 text-[#FFEBD4] hover:border-accent"
            >
              <ChevronRightIcon className="w-4 h-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => onOpenBuyLinks(post)}
          aria-label={`Get the look buy links (${post.pieces.length} items)`}
          className="absolute bottom-3 right-3 inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-[#4A4038] bg-[#1E1815]/90 px-3 py-1.5 text-xs font-bold text-[#FFEBD4] hover:border-accent"
        >
          <BagIcon className="w-3.5 h-3.5 text-accent" />
          <span>Get the Look ({post.pieces.length})</span>
        </button>
      </div>

      {activeSlide && (
        <div className="px-4 py-2 bg-surface border-b border-line flex items-center justify-between gap-2 text-[11px]">
          <span className="font-bold text-accent-ink truncate">{activeSlide.label}</span>
          {activeSlide.note && (
            <span className="text-ink-muted truncate">{activeSlide.note}</span>
          )}
        </div>
      )}

      {/* Downvote-Brigade Shield Notice */}
      {post.voteShieldActive && (
        <div
          role="status"
          className="mx-4 mt-3 rounded-lg border border-aqua-border bg-aqua-tint px-3 py-1.5 text-[11px] font-semibold text-aqua-ink"
        >
          Vote protection active: rapid downvote burst detected and frozen.
        </div>
      )}

      {/* Granular Engagement Row */}
      <div className="px-4 pt-3 pb-2 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => votePost(post.id, 'up')}
            aria-label={`Upvote outfit (${post.upvotes} upvotes)`}
            aria-pressed={post.userVote === 'up'}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold tabular-nums transition-colors ${
              post.userVote === 'up'
                ? 'border-accent bg-accent text-ink-on-accent'
                : 'border-line bg-surface text-ink hover:border-accent-border'
            }`}
          >
            <UpvoteIcon
              className={`w-4 h-4 ${post.userVote === 'up' ? 'text-ink-on-accent' : 'text-accent-ink'}`}
              active={post.userVote === 'up'}
            />
            <span>{post.upvotes.toLocaleString()}</span>
          </button>

          <button
            type="button"
            onClick={() => votePost(post.id, 'down')}
            aria-label={`Downvote outfit (${post.downvotes} downvotes)`}
            aria-pressed={post.userVote === 'down'}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-bold tabular-nums transition-colors ${
              post.userVote === 'down'
                ? 'border-terracotta bg-terracotta text-ink-on-accent'
                : 'border-line bg-surface text-ink hover:border-terracotta-border'
            }`}
          >
            <DownvoteIcon
              className={`w-4 h-4 ${post.userVote === 'down' ? 'text-ink-on-accent' : 'text-terracotta-ink'}`}
              active={post.userVote === 'down'}
            />
            <span>{post.downvotes.toLocaleString()}</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenComments(post)}
            aria-label={`Comments (${post.comments.length})`}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-line-strong tabular-nums"
          >
            <CommentIcon className="w-4 h-4" />
            <span>{post.comments.length}</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right leading-tight">
            <div
              className="inline-flex items-center justify-end gap-1 text-xs font-semibold text-ink tabular-nums"
              aria-label={`${post.views.toLocaleString()} total views`}
            >
              <EyeIcon className="w-3.5 h-3.5 text-ink-muted" />
              <span>{post.views.toLocaleString()} views</span>
            </div>
            <p className="text-[11px] font-semibold text-ink-muted tabular-nums">
              {totalVotes.toLocaleString()} total votes
            </p>
          </div>

          <div className="inline-flex items-center rounded-lg border border-line bg-surface">
            <button
              type="button"
              onClick={() => toggleSavePost(post.id)}
              aria-label={
                post.savedByMe
                  ? `Saved (${post.saveDemographics.totalSaves})`
                  : `Save outfit (${post.saveDemographics.totalSaves})`
              }
              aria-pressed={post.savedByMe}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-l-lg px-3 py-2 text-xs font-bold tabular-nums transition-colors ${
                post.savedByMe ? 'text-accent-ink' : 'text-ink hover:bg-surface-hover'
              }`}
            >
              <BookmarkIcon className="w-4 h-4" filled={post.savedByMe} />
              <span>{post.saveDemographics.totalSaves}</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenDemographics(post)}
              aria-label="Inspect who saved this outfit"
              title="Who saved this outfit"
              className="inline-flex min-h-11 w-10 items-center justify-center rounded-r-lg border-l border-line text-ink-muted hover:text-accent-ink"
            >
              <InfoCircleIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Clickable Color Palette Swatches + Caption & Fit Tags */}
      <div className="px-4 pb-4 space-y-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold text-ink-muted">Palette:</span>
          {post.colorSwatches.map((swatch) => {
            const isActiveFilter =
              activeColorFilter?.toLowerCase() === swatch.name.toLowerCase();
            return (
              <button
                key={swatch.name}
                type="button"
                onClick={() => onFilterBySwatch?.(swatch.name)}
                aria-label={`Filter feed by ${swatch.name} color tone`}
                aria-pressed={isActiveFilter}
                title={`Tap to filter for ${swatch.name} fits`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  isActiveFilter
                    ? 'border-accent-border bg-accent-tint text-accent-ink'
                    : 'border-line bg-surface text-ink hover:border-accent-border'
                }`}
              >
                <span
                  className="h-3 w-3 rounded-full border border-line-strong shrink-0"
                  style={{ backgroundColor: swatch.hex }}
                />
                <span>{swatch.name}</span>
              </button>
            );
          })}
        </div>

        <p className="text-sm text-ink leading-relaxed">
          <button
            type="button"
            onClick={() => onOpenUserProfile(author.id)}
            className="font-bold text-ink hover:text-accent-ink mr-1.5"
          >
            {author.handle}
          </button>
          {post.caption}
        </p>

        <div className="flex flex-wrap gap-1.5">
          {post.feedbackTone && (
            <span
              className={`rounded border px-2 py-0.5 text-[11px] font-bold ${
                post.feedbackTone === 'strict'
                  ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                  : 'border-aqua-border bg-aqua-tint text-aqua-ink'
              }`}
            >
              {post.feedbackTone === 'strict' ? 'Strict Critique' : 'Gentle Advice'}
            </span>
          )}
          {post.weatherTags?.map((w) => (
            <span
              key={w}
              className="rounded bg-aqua-tint/70 border border-aqua-border/60 px-2 py-0.5 text-[11px] font-semibold text-aqua-ink"
            >
              {w}
            </span>
          ))}
          {post.fitTags.map((fit) => (
            <span
              key={fit}
              className="rounded bg-surface border border-line px-2 py-0.5 text-[11px] font-medium text-ink-muted"
            >
              {fit}
            </span>
          ))}
        </div>

        {post.comments.length > 0 && (
          <button
            type="button"
            onClick={() => onOpenComments(post)}
            className="block text-left text-xs font-medium text-ink-muted hover:text-ink pt-0.5"
          >
            View all {post.comments.length} styling notes
          </button>
        )}
      </div>
    </article>
  );
};
