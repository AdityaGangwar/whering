import React, { useEffect } from 'react';
import type { OutfitPost } from '../types/whering';
import { computeDemographicBreakdown } from '../utils/preferences';
import { BookmarkIcon, CloseIcon } from './Icons';

interface SaveDemographicsModalProps {
  post: OutfitPost | null;
  onClose: () => void;
}

export const SaveDemographicsModal: React.FC<SaveDemographicsModalProps> = ({ post, onClose }) => {
  useEffect(() => {
    if (!post) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, onClose]);

  if (!post) return null;

  const slices = computeDemographicBreakdown(post.saveDemographics);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="save-demographics-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl sm:rounded-xl border border-line-strong bg-card p-5 text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-ink">
              <BookmarkIcon className="w-3.5 h-3.5" filled />
              <span>Save Demographics</span>
            </div>
            <h2 id="save-demographics-title" className="mt-1 font-display text-lg font-bold">
              Who Saved This Outfit
            </h2>
            <p className="text-xs text-ink-muted tabular-nums">
              {post.saveDemographics.totalSaves} total saves across {post.occasion}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close save demographics"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:border-line-strong"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3.5">
          {slices.length === 0 ? (
            <div className="rounded-lg border border-line bg-surface p-4 text-center">
              <p className="text-sm font-medium text-ink">No saves recorded yet.</p>
              <p className="mt-1 text-xs text-ink-muted">
                Tap Save to bookmark this outfit under your persona category.
              </p>
            </div>
          ) : (
            slices.map((slice, index) => {
              const barColor =
                index === 0
                  ? 'bg-accent'
                  : index === 1
                    ? 'bg-aqua'
                    : index === 2
                      ? 'bg-terracotta'
                      : 'bg-ink-muted';

              return (
                <div key={slice.persona} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">{slice.persona}</span>
                    <span className="font-bold text-ink tabular-nums">
                      {slice.percentage}%{' '}
                      <span className="font-normal text-ink-muted">({slice.count})</span>
                    </span>
                  </div>
                  <div
                    className="h-2.5 w-full overflow-hidden rounded-full bg-surface"
                    role="progressbar"
                    aria-valuenow={slice.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${slice.persona}: ${slice.percentage}%`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.max(4, slice.percentage)}%` }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <p className="mt-5 text-[11px] text-ink-muted">
          Breakdown updates live by profile persona whenever anonymous members save this look.
        </p>
      </div>
    </div>
  );
};
