import React, { useEffect } from 'react';
import { useWhering } from '../services/wheringStore';
import type { BudgetTier, OutfitPost } from '../types/whering';
import { BagIcon, CloseIcon, ExternalLinkIcon } from './Icons';

interface BuyLinksModalProps {
  post: OutfitPost | null;
  onClose: () => void;
}

export function getBudgetTierBadgeClass(tier?: BudgetTier): string {
  switch (tier) {
    case 'Thrifted / Local':
      return 'border-accent-border/70 bg-accent-tint text-accent-ink';
    case 'Budget - Under ₹1,000':
      return 'border-aqua-border bg-aqua-tint text-aqua-ink';
    case 'Luxury':
      return 'border-terracotta-border/70 bg-terracotta-tint text-terracotta-ink';
    default:
      return 'border-line-strong bg-surface text-ink';
  }
}

export const BuyLinksModal: React.FC<BuyLinksModalProps> = ({ post, onClose }) => {
  const { getUserById } = useWhering();

  useEffect(() => {
    if (!post) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [post, onClose]);

  if (!post) return null;

  const author = getUserById(post.authorId);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="buy-links-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-2xl sm:rounded-xl border border-line-strong bg-card p-5 text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-ink">
              <BagIcon className="w-3.5 h-3.5" />
              <span>Get the Look</span>
            </div>
            <h2 id="buy-links-title" className="mt-1 font-display text-lg font-bold">
              Shop / Buy Links
            </h2>
            <p className="text-xs text-ink-muted">
              Tagged by {author.handle} for {post.occasion}
              {post.fitReference ? ` · ${post.fitReference}` : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close buy links drawer"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
          {post.pieces.map((item) => (
            <li key={item.id} className="flex items-center justify-between gap-3 p-3.5">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                    {item.slot}
                  </span>
                  {item.budgetTier && (
                    <span
                      className={`rounded border px-1.5 py-0.5 text-[10px] font-bold ${getBudgetTierBadgeClass(
                        item.budgetTier
                      )}`}
                    >
                      {item.budgetTier}
                    </span>
                  )}
                </div>
                <p className="truncate text-sm font-bold text-ink">{item.name}</p>
                <p className="text-xs text-ink-muted">
                  {item.brand ?? 'Unbranded / Vintage'}
                  {item.price ? ` · ${item.price}` : ''}
                </p>
              </div>
              {item.url ? (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
                >
                  <span>Shop</span>
                  <ExternalLinkIcon className="w-3.5 h-3.5" />
                </a>
              ) : (
                <span className="shrink-0 rounded border border-line bg-card px-2.5 py-1 text-[11px] font-semibold text-ink-muted">
                  No URL
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};
