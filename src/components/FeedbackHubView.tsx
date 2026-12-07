import React, { useMemo, useState } from 'react';
import { isThisDeviceOwnerHost, useWhering } from '../services/wheringStore';
import type { FeedbackCategory, FeedbackFilter } from '../types/whering';
import { categorizeFeedbackText } from '../utils/preferences';
import { Avatar } from './Avatar';
import { CheckIcon, CloseIcon, CommentIcon, StarIcon } from './Icons';

interface FeedbackHubViewProps {
  onOpenUserProfile: (userId: string) => void;
}

const FEEDBACK_FILTERS: FeedbackFilter[] = [
  'All',
  'Bug / Issue',
  'Improvement',
  'Feature Request',
  'Resolved',
];

const FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  'Bug / Issue',
  'Improvement',
  'Feature Request',
];

export const FeedbackHubView: React.FC<FeedbackHubViewProps> = ({ onOpenUserProfile }) => {
  const {
    state,
    getUserById,
    submitFeedback,
    toggleFeedbackHelpful,
    addFeedbackReply,
    toggleFeedbackResolved,
    setOwnerMode,
    dismissReport,
    deletePostAsOwner,
    deleteSuggestionAsOwner,
    blockUser,
    resetAppData,
  } = useWhering();

  const [activeFilter, setActiveFilter] = useState<FeedbackFilter>('All');
  const [expandedReplyIds, setExpandedReplyIds] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Review Submission Modal State
  const [isSubmitOpen, setIsSubmitOpen] = useState(false);
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [manualCategory, setManualCategory] = useState<FeedbackCategory | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const canUseLocalOwnerMode = isThisDeviceOwnerHost();

  const smartCategory = useMemo(() => categorizeFeedbackText(title, body), [title, body]);
  const effectiveCategory = manualCategory ?? smartCategory;

  const summary = useMemo(() => {
    const total = state.feedbackItems.length;
    if (total === 0) {
      return {
        average: '0.0',
        total: 0,
        distribution: [5, 4, 3, 2, 1].map((star) => ({ star, count: 0, pct: 0 })),
      };
    }

    const sum = state.feedbackItems.reduce((acc, item) => acc + item.rating, 0);
    const average = (sum / total).toFixed(1);
    const distribution = [5, 4, 3, 2, 1].map((star) => {
      const count = state.feedbackItems.filter((item) => item.rating === star).length;
      return {
        star,
        count,
        pct: Math.round((count / total) * 100),
      };
    });

    return { average, total, distribution };
  }, [state.feedbackItems]);

  const filterCounts = useMemo(() => {
    const items = state.feedbackItems;
    return {
      All: items.length,
      'Bug / Issue': items.filter((i) => i.category === 'Bug / Issue').length,
      Improvement: items.filter((i) => i.category === 'Improvement').length,
      'Feature Request': items.filter((i) => i.category === 'Feature Request').length,
      Resolved: items.filter((i) => i.resolved).length,
    };
  }, [state.feedbackItems]);

  const visibleItems = useMemo(() => {
    return state.feedbackItems
      .filter((item) => {
        if (activeFilter === 'All') return true;
        if (activeFilter === 'Resolved') return item.resolved;
        return item.category === activeFilter;
      })
      .slice()
      .sort((a, b) => b.createdAtTimestamp - a.createdAtTimestamp);
  }, [state.feedbackItems, activeFilter]);

  const handleSubmitReview = (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !body.trim()) {
      setSubmitError('Enter both a short headline and detailed feedback before submitting.');
      return;
    }
    submitFeedback({
      rating,
      title,
      body,
      category: effectiveCategory,
    });
    setRating(5);
    setTitle('');
    setBody('');
    setManualCategory(null);
    setSubmitError(null);
    setIsSubmitOpen(false);
  };

  const handleReplySubmit = (feedbackId: string, event: React.FormEvent) => {
    event.preventDefault();
    const draft = replyDrafts[feedbackId] ?? '';
    if (!draft.trim()) return;
    addFeedbackReply(feedbackId, draft);
    setReplyDrafts((prev) => ({ ...prev, [feedbackId]: '' }));
    setExpandedReplyIds((prev) => ({ ...prev, [feedbackId]: true }));
  };

  return (
    <div className="px-4 sm:px-0 pt-3 sm:pt-0 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            Transparent Community Reviews
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-ink">
            Ratings & Feedback
          </h1>
          <p className="text-xs text-ink-muted">
            Rate Whering, report bugs, or request features. Helpful votes surface top priorities.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canUseLocalOwnerMode && (
            <button
              type="button"
              onClick={() => setOwnerMode(!state.isOwnerMode)}
              className={`min-h-11 rounded-lg border px-3.5 py-2 text-xs font-bold ${
                state.isOwnerMode
                  ? 'border-aqua-border bg-aqua-tint text-aqua-ink'
                  : 'border-line bg-card text-ink-muted hover:text-ink'
              }`}
            >
              {state.isOwnerMode ? 'Owner Mode Active (Exit)' : 'Enable Owner Mode'}
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSubmitOpen(true)}
            className="min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
          >
            Write a Review
          </button>
        </div>
      </div>

      {/* Owner Moderation Queue (Local Host Owner Mode Only) */}
      {canUseLocalOwnerMode && state.isOwnerMode && (
        <section
          aria-label="Owner moderation report queue"
          className="rounded-2xl border border-terracotta-border bg-terracotta-tint p-4 space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-terracotta-ink">
                Owner Moderation Queue
              </p>
              <h2 className="font-display text-base font-bold text-ink">
                Reported Content ({state.reports.length})
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold text-ink-muted">
                Host device access active
              </span>
              <button
                type="button"
                onClick={resetAppData}
                className="min-h-8 rounded-lg border border-terracotta-border bg-card px-2.5 py-1 text-[11px] font-bold text-terracotta-ink hover:bg-terracotta hover:text-ink-on-accent"
              >
                Clear All App Data
              </button>
            </div>
          </div>

          {state.reports.length === 0 ? (
            <p className="text-xs text-ink-muted">
              Queue clear. No pending community reports.
            </p>
          ) : (
            <div className="space-y-2">
              {state.reports.map((report) => {
                const matchedCreator = state.creators.find(
                  (c) => c.handle.toLowerCase() === report.targetHandle.toLowerCase()
                );
                return (
                  <div
                    key={report.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-card p-3 text-xs"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <p className="font-bold text-ink">
                        {report.targetHandle} ·{' '}
                        <span className="text-terracotta-ink">{report.reason}</span>
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Target: {report.targetType} ({report.targetId})
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {report.targetType === 'post' && (
                        <button
                          type="button"
                          onClick={() => deletePostAsOwner(report.targetId)}
                          className="min-h-9 rounded-lg border border-terracotta-border bg-card px-2.5 py-1 text-xs font-bold text-terracotta-ink hover:bg-terracotta hover:text-ink-on-accent"
                        >
                          Remove Post
                        </button>
                      )}
                      {report.targetType === 'suggestion' && (
                        <button
                          type="button"
                          onClick={() => deleteSuggestionAsOwner(report.targetId)}
                          className="min-h-9 rounded-lg border border-terracotta-border bg-card px-2.5 py-1 text-xs font-bold text-terracotta-ink hover:bg-terracotta hover:text-ink-on-accent"
                        >
                          Remove Poll
                        </button>
                      )}
                      {matchedCreator && (
                        <button
                          type="button"
                          onClick={() => {
                            blockUser(matchedCreator.id);
                            dismissReport(report.id);
                          }}
                          className="min-h-9 rounded-lg bg-terracotta px-2.5 py-1 text-xs font-bold text-ink-on-accent hover:bg-terracotta-hover"
                        >
                          Block User
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => dismissReport(report.id)}
                        className="min-h-9 rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink"
                      >
                        Dismiss
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Play Store-Style Overall Rating Summary Header */}
      <section
        aria-label="Overall community rating summary"
        className="rounded-2xl border border-line bg-card p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="shrink-0 sm:pr-6 sm:border-r sm:border-line text-center sm:text-left">
            <p className="font-display text-5xl font-extrabold text-ink tabular-nums">
              {summary.average}
            </p>
            <div
              className="mt-2 flex items-center justify-center sm:justify-start gap-1 text-accent-ink"
              aria-label={`Average rating ${summary.average} out of 5 stars`}
            >
              {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon
                  key={star}
                  className="w-4 h-4"
                  filled={star <= Math.round(Number(summary.average))}
                />
              ))}
            </div>
            <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
              {summary.total} anonymous reviews
            </p>
          </div>

          <div className="flex-1 space-y-2">
            {summary.distribution.map((row) => (
              <div key={row.star} className="flex items-center gap-3 text-xs">
                <span className="w-6 font-bold text-ink tabular-nums text-right">
                  {row.star}★
                </span>
                <div
                  className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface"
                  role="progressbar"
                  aria-valuenow={row.pct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${row.star} star reviews: ${row.pct}%`}
                >
                  <div
                    className="h-full rounded-full bg-accent transition-all duration-300"
                    style={{ width: `${row.pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[11px] font-semibold text-ink-muted tabular-nums">
                  {row.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Filter community feedback"
      >
        {FEEDBACK_FILTERS.map((filter) => {
          const active = activeFilter === filter;
          const count = filterCounts[filter];
          return (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveFilter(filter)}
              className={`min-h-10 rounded-lg border px-3.5 py-1.5 text-xs font-bold tabular-nums transition-colors ${
                active
                  ? filter === 'Resolved'
                    ? 'border-aqua-border bg-aqua text-ink-on-accent'
                    : 'border-accent bg-accent text-ink-on-accent'
                  : 'border-line bg-card text-ink hover:border-line-strong'
              }`}
            >
              {filter} ({count})
            </button>
          );
        })}
      </div>

      {/* Feedback Cards */}
      {visibleItems.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            No feedback items under {activeFilter}
          </h2>
          <p className="text-sm text-ink-muted">
            Submit the first review or switch back to All to browse community feedback.
          </p>
          <button
            type="button"
            onClick={() => setActiveFilter('All')}
            className="min-h-11 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-on-accent"
          >
            Show All Reviews
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {visibleItems.map((item) => {
            const author = getUserById(item.authorId);
            const showReplies = Boolean(expandedReplyIds[item.id]) || item.replies.length > 0;
            const categoryBadgeStyle =
              item.category === 'Bug / Issue'
                ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                : item.category === 'Feature Request'
                  ? 'border-aqua-border bg-aqua-tint text-aqua-ink'
                  : 'border-line bg-surface text-ink';

            return (
              <article
                key={item.id}
                className="rounded-xl border border-line bg-card p-5 space-y-3.5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile(author.id)}
                    className="flex items-center gap-3 text-left min-w-0"
                  >
                    <Avatar user={author} size="md" />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink hover:text-accent-ink">
                        {author.handle}
                      </p>
                      <p className="text-xs text-ink-muted">
                        {author.persona} · {item.createdAt}
                      </p>
                    </div>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-md border px-2.5 py-1 text-[11px] font-bold ${categoryBadgeStyle}`}
                    >
                      {item.category}
                    </span>
                    {item.resolved && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-aqua px-2.5 py-1 text-[11px] font-extrabold text-ink-on-accent">
                        <CheckIcon className="w-3.5 h-3.5" />
                        <span>Resolved by Owner</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Star Rating + Title + Body */}
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <div
                      className="flex items-center gap-0.5 text-accent-ink"
                      aria-label={`Rated ${item.rating} out of 5 stars`}
                    >
                      {[1, 2, 3, 4, 5].map((star) => (
                        <StarIcon
                          key={star}
                          className="w-3.5 h-3.5"
                          filled={star <= item.rating}
                        />
                      ))}
                    </div>
                    {item.resolved && item.resolvedAt && (
                      <span className="text-[11px] text-aqua-ink font-medium">
                        Closed on {item.resolvedAt}
                      </span>
                    )}
                  </div>

                  <h2 className="text-base font-bold text-ink">{item.title}</h2>
                  <p className="text-sm text-ink-muted leading-relaxed">{item.body}</p>
                </div>

                {/* Helpful Toggle + Reply + Owner-Only Mark Resolved */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-line">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleFeedbackHelpful(item.id)}
                      aria-pressed={item.helpfulByMe}
                      className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold tabular-nums transition-colors ${
                        item.helpfulByMe
                          ? 'border-accent-border bg-accent-tint text-accent-ink'
                          : 'border-line bg-surface text-ink hover:border-line-strong'
                      }`}
                    >
                      Was this helpful? Yes ({item.helpfulCount})
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedReplyIds((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-xs font-semibold text-ink tabular-nums"
                    >
                      <CommentIcon className="w-3.5 h-3.5" />
                      <span>Reply ({item.replies.length})</span>
                    </button>
                  </div>

                  {/* Owner-Only Action (Restricted to this local host device) */}
                  {canUseLocalOwnerMode && state.isOwnerMode && (
                    <button
                      type="button"
                      onClick={() => toggleFeedbackResolved(item.id)}
                      className={`min-h-10 rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors ${
                        item.resolved
                          ? 'border border-line bg-surface text-ink hover:border-terracotta-border'
                          : 'bg-aqua text-ink-on-accent hover:bg-aqua-hover'
                      }`}
                    >
                      {item.resolved ? 'Reopen Issue' : 'Mark as Resolved'}
                    </button>
                  )}
                </div>

                {/* Threaded Replies */}
                {showReplies && (
                  <div className="space-y-2.5 pt-2 border-t border-line">
                    {item.replies.map((reply) => {
                      const replier = getUserById(reply.authorId);
                      return (
                        <div
                          key={reply.id}
                          className="ml-2 sm:ml-5 rounded-lg border border-line bg-surface p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <button
                              type="button"
                              onClick={() => onOpenUserProfile(replier.id)}
                              className="font-bold text-accent-ink"
                            >
                              {replier.handle}
                            </button>
                            <span className="text-[11px] text-ink-muted">
                              {replier.persona} · {reply.createdAt}
                            </span>
                          </div>
                          <p className="text-ink leading-relaxed">{reply.text}</p>
                        </div>
                      );
                    })}

                    <form
                      onSubmit={(e) => handleReplySubmit(item.id, e)}
                      className="ml-2 sm:ml-5 flex gap-2"
                    >
                      <label htmlFor={`fb-reply-${item.id}`} className="sr-only">
                        Reply to review
                      </label>
                      <input
                        id={`fb-reply-${item.id}`}
                        type="text"
                        value={replyDrafts[item.id] ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="Add a reply to this feedback..."
                        className="flex-1 min-h-10 rounded-lg border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-muted"
                      />
                      <button
                        type="submit"
                        className="min-h-10 rounded-lg bg-accent px-3.5 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
                      >
                        Reply
                      </button>
                    </form>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Submit Play Store-Style Review Modal */}
      {isSubmitOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-review-title"
          onClick={() => setIsSubmitOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-line-strong bg-card p-5 text-ink"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5 mb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-ink">
                  Whering Feedback
                </p>
                <h2 id="submit-review-title" className="font-display text-lg font-bold">
                  Rate & Review the Platform
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsSubmitOpen(false)}
                aria-label="Close review dialog"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              {submitError && (
                <p
                  role="alert"
                  className="rounded-lg border border-terracotta-border bg-terracotta-tint p-3 text-xs font-medium text-terracotta-ink"
                >
                  {submitError}
                </p>
              )}

              <div>
                <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                  Your Star Rating ({rating}/5)
                </span>
                <div className="flex items-center gap-2">
                  {([1, 2, 3, 4, 5] as const).map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border ${
                        star <= rating
                          ? 'border-accent-border bg-accent-tint text-accent-ink'
                          : 'border-line bg-surface text-ink-muted'
                      }`}
                    >
                      <StarIcon className="w-5 h-5" filled={star <= rating} />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="feedback-title-input"
                  className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
                >
                  Review Title
                </label>
                <input
                  id="feedback-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="Summarize the bug, improvement, or feature idea"
                  className="w-full min-h-11 rounded-lg border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>

              <div>
                <label
                  htmlFor="feedback-body-input"
                  className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
                >
                  Detailed Review
                </label>
                <textarea
                  id="feedback-body-input"
                  rows={3}
                  value={body}
                  onChange={(e) => {
                    setBody(e.target.value);
                    if (submitError) setSubmitError(null);
                  }}
                  placeholder="Describe what happened, what UI feels off, or what feature you want next..."
                  className="w-full rounded-lg border border-line bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted"
                />
              </div>

              {/* Smart Auto-Categorization + Override */}
              <div className="rounded-xl border border-line bg-surface p-3.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">Category Tag</span>
                  <span className="text-[11px] font-semibold text-accent-ink">
                    {manualCategory ? 'Manual selection' : `Auto-detected: ${smartCategory}`}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {FEEDBACK_CATEGORIES.map((cat) => {
                    const active = effectiveCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setManualCategory(cat)}
                        className={`min-h-9 rounded-md border px-3 py-1 text-xs font-semibold ${
                          active
                            ? 'border-accent bg-accent text-ink-on-accent'
                            : 'border-line bg-card text-ink'
                        }`}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                className="w-full min-h-11 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
              >
                Submit Review
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
