import React, { useEffect, useState } from 'react';
import { useWhering } from '../services/wheringStore';
import type { OutfitPost } from '../types/whering';
import { getTotalVotes } from '../utils/preferences';
import { Avatar } from './Avatar';
import { getBudgetTierBadgeClass } from './BuyLinksModal';
import {
  BookmarkIcon,
  CloseIcon,
  CommentIcon,
  DownvoteIcon,
  ExternalLinkIcon,
  EyeIcon,
  InfoCircleIcon,
  UpvoteIcon,
} from './Icons';
import { ModerationMenu } from './ModerationMenu';
import { OutfitImage } from './OutfitImage';
import { StyleCredBadge } from './StyleCredBadge';

interface PostDetailModalProps {
  post: OutfitPost | null;
  onClose: () => void;
  onOpenDemographics: (post: OutfitPost) => void;
  onOpenComments: (post: OutfitPost) => void;
  onOpenUserProfile: (userId: string) => void;
  onFilterBySwatch?: (colorName: string) => void;
}

export const PostDetailModal: React.FC<PostDetailModalProps> = ({
  post,
  onClose,
  onOpenDemographics,
  onOpenComments,
  onOpenUserProfile,
  onFilterBySwatch,
}) => {
  const { state, getUserById, isFollowing, toggleFollow, votePost, toggleSavePost } =
    useWhering();
  const [slideIndex, setSlideIndex] = useState(0);

  useEffect(() => {
    if (!post) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, onClose]);

  if (!post) return null;

  const livePost = state.posts.find((item) => item.id === post.id) ?? post;
  const author = getUserById(livePost.authorId);
  const following = isFollowing(author.id);
  const isMe = author.id === state.currentUser.id;
  const totalVotes = getTotalVotes(livePost);
  const variations = livePost.variations ?? [];
  const hasSlides = variations.length > 1;
  const activeSlide = hasSlides ? variations[slideIndex % variations.length] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="post-detail-title"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-4xl max-h-[92dvh] flex-col md:flex-row overflow-hidden rounded-t-2xl sm:rounded-xl border border-line-strong bg-card text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[4/5] max-h-[45dvh] md:max-h-none md:w-1/2 bg-surface shrink-0">
          <OutfitImage
            src={activeSlide?.imageUrl ?? livePost.imageUrl}
            fallbackSrc={activeSlide?.fallbackVisualUrl ?? livePost.fallbackVisualUrl}
            alt={`${livePost.occasion} outfit by ${author.handle}`}
            priority
          />
          <span className="absolute top-3 left-3 rounded-md border border-[#4A4038] bg-[#1E1815]/90 px-2.5 py-1 text-xs font-bold text-accent">
            {livePost.occasion}
          </span>
          {hasSlides && (
            <div className="absolute bottom-12 inset-x-3 flex items-center justify-center gap-1.5">
              {variations.map((v, idx) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setSlideIndex(idx)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-bold border ${
                    idx === slideIndex
                      ? 'border-accent bg-accent text-ink-on-accent'
                      : 'border-[#4A4038] bg-[#1E1815]/90 text-[#FFEBD4]'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          )}
          {livePost.fitReference && (
            <span className="absolute bottom-3 left-3 rounded-md border border-[#4A4038] bg-[#1E1815]/90 px-2.5 py-1 text-[11px] font-semibold text-[#FFEBD4]">
              {livePost.fitReference}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-y-auto">
          <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenUserProfile(author.id);
              }}
              className="flex items-center gap-3 text-left min-w-0"
            >
              <Avatar user={author} size="md" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 id="post-detail-title" className="truncate text-sm font-bold text-ink">
                    {author.handle}
                  </h2>
                  <StyleCredBadge userId={author.id} />
                </div>
                <p className="truncate text-xs text-ink-muted">{author.persona}</p>
              </div>
            </button>

            <div className="flex items-center gap-1.5 shrink-0">
              {!isMe && (
                <button
                  type="button"
                  onClick={() => toggleFollow(author.id)}
                  className={`min-h-10 rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    following
                      ? 'border border-line bg-surface text-ink'
                      : 'bg-accent text-ink-on-accent hover:bg-accent-hover'
                  }`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
              )}
              <ModerationMenu
                targetType="post"
                targetId={livePost.id}
                targetUserId={author.id}
                targetHandle={author.handle}
                compact
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close outfit breakdown"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface text-ink"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex-1 p-5 space-y-5">
            {livePost.voteShieldActive && (
              <div className="rounded-lg border border-aqua-border bg-aqua-tint px-3 py-2 text-xs font-semibold text-aqua-ink">
                Vote protection active: rapid downvote burst detected and frozen.
              </div>
            )}

            <p className="text-sm text-ink leading-relaxed">{livePost.caption}</p>
            {activeSlide?.note && (
              <p className="rounded-lg border border-accent-border bg-accent-tint px-3 py-2 text-xs font-semibold text-accent-ink">
                {activeSlide.label}: {activeSlide.note}
              </p>
            )}

            {/* Swatches + Tags */}
            <div className="flex flex-wrap items-center gap-2">
              {livePost.colorSwatches.map((swatch) => (
                <button
                  key={swatch.name}
                  type="button"
                  onClick={() => {
                    if (onFilterBySwatch) {
                      onFilterBySwatch(swatch.name);
                      onClose();
                    }
                  }}
                  title={`Filter feed by ${swatch.name}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-accent-border"
                >
                  <span
                    className="h-3 w-3 rounded-full border border-line-strong"
                    style={{ backgroundColor: swatch.hex }}
                  />
                  <span>{swatch.name}</span>
                </button>
              ))}
              {livePost.feedbackTone && (
                <span
                  className={`rounded border px-2 py-0.5 text-xs font-bold ${
                    livePost.feedbackTone === 'strict'
                      ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                      : 'border-aqua-border bg-aqua-tint text-aqua-ink'
                  }`}
                >
                  {livePost.feedbackTone === 'strict' ? 'Strict Fit Critique' : 'Gentle Advice'}
                </span>
              )}
              {livePost.weatherTags?.map((w) => (
                <span
                  key={w}
                  className="rounded border border-aqua-border bg-aqua-tint px-2 py-0.5 text-xs font-semibold text-aqua-ink"
                >
                  {w}
                </span>
              ))}
              {livePost.fitTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded border border-line bg-surface px-2 py-0.5 text-xs font-medium text-ink-muted"
                >
                  Fit: {tag}
                </span>
              ))}
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted mb-2.5">
                Get the Look / Buy Links
              </h3>
              <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                {livePost.pieces.map((piece) => (
                  <li
                    key={piece.id}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-ink-muted">{piece.slot}</span>
                        {piece.budgetTier && (
                          <span
                            className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${getBudgetTierBadgeClass(
                              piece.budgetTier
                            )}`}
                          >
                            {piece.budgetTier}
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-ink">
                        {piece.name}
                        {piece.brand ? ` (${piece.brand})` : ''}
                        {piece.price ? ` · ${piece.price}` : ''}
                      </p>
                    </div>
                    {piece.url && (
                      <a
                        href={piece.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded bg-accent px-2.5 py-1 text-[11px] font-bold text-ink-on-accent hover:bg-accent-hover"
                      >
                        <span>Buy</span>
                        <ExternalLinkIcon className="w-3 h-3" />
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-line px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 bg-card">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => votePost(livePost.id, 'up')}
                aria-label={`Upvote outfit (${livePost.upvotes})`}
                aria-pressed={livePost.userVote === 'up'}
                className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold tabular-nums ${
                  livePost.userVote === 'up'
                    ? 'border-accent bg-accent text-ink-on-accent'
                    : 'border-line bg-surface text-ink'
                }`}
              >
                <UpvoteIcon className="w-4 h-4" active={livePost.userVote === 'up'} />
                <span>{livePost.upvotes.toLocaleString()}</span>
              </button>
              <button
                type="button"
                onClick={() => votePost(livePost.id, 'down')}
                aria-label={`Downvote outfit (${livePost.downvotes})`}
                aria-pressed={livePost.userVote === 'down'}
                className={`inline-flex min-h-11 items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold tabular-nums ${
                  livePost.userVote === 'down'
                    ? 'border-terracotta bg-terracotta text-ink-on-accent'
                    : 'border-line bg-surface text-ink'
                }`}
              >
                <DownvoteIcon className="w-4 h-4" active={livePost.userVote === 'down'} />
                <span>{livePost.downvotes.toLocaleString()}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenComments(livePost)}
                aria-label={`Open styling comments (${livePost.comments.length})`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink tabular-nums"
              >
                <CommentIcon className="w-4 h-4" />
                <span>{livePost.comments.length}</span>
              </button>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right leading-tight">
                <div className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                  <EyeIcon className="w-3.5 h-3.5 text-ink-muted" />
                  <span>{livePost.views.toLocaleString()} views</span>
                </div>
                <p className="text-[11px] font-semibold text-ink-muted tabular-nums">
                  {totalVotes.toLocaleString()} total votes
                </p>
              </div>

              <div className="inline-flex items-center rounded-lg border border-line bg-surface">
                <button
                  type="button"
                  onClick={() => toggleSavePost(livePost.id)}
                  aria-label={livePost.savedByMe ? 'Remove from saved outfits' : 'Save outfit'}
                  aria-pressed={livePost.savedByMe}
                  className={`inline-flex min-h-11 items-center gap-1.5 rounded-l-lg px-3 py-1.5 text-xs font-bold tabular-nums ${
                    livePost.savedByMe ? 'text-accent-ink' : 'text-ink'
                  }`}
                >
                  <BookmarkIcon className="w-4 h-4" filled={livePost.savedByMe} />
                  <span>{livePost.saveDemographics.totalSaves}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenDemographics(livePost)}
                  aria-label="View who saved this outfit"
                  className="inline-flex min-h-11 w-10 items-center justify-center rounded-r-lg border-l border-line text-ink-muted hover:text-accent-ink"
                >
                  <InfoCircleIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
