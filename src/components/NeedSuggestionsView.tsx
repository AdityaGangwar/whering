import React, { useEffect, useMemo, useState } from 'react';
import { useWhering } from '../services/wheringStore';
import type { FeedbackTone, SuggestionCategory } from '../types/whering';
import {
  doesTextMatchMutedKeywords,
  getTotalVotes,
  SUGGESTION_CATEGORIES,
} from '../utils/preferences';
import { Avatar } from './Avatar';
import {
  CheckIcon,
  CloseIcon,
  CommentIcon,
  DownvoteIcon,
  EyeIcon,
  UpvoteIcon,
} from './Icons';
import { ModerationMenu } from './ModerationMenu';
import { OutfitImage } from './OutfitImage';
import { PhotoPrivacyEditor } from './PhotoPrivacyEditor';
import { StyleCredBadge } from './StyleCredBadge';

interface NeedSuggestionsViewProps {
  onOpenUserProfile: (userId: string) => void;
}

function formatCountdown(msRemaining: number): string {
  const clamped = Math.max(0, Math.floor(msRemaining / 1000));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} left`;
}

export const NeedSuggestionsView: React.FC<NeedSuggestionsViewProps> = ({
  onOpenUserProfile,
}) => {
  const {
    state,
    getUserById,
    toggleSuggestionCategory,
    resetSuggestionCategories,
    voteSuggestion,
    votePollOption,
    addSuggestionComment,
    incrementSuggestionView,
    publishSuggestion,
    attachUpdatedFit,
  } = useWhering();

  const { preferences } = state.currentUser;
  const activeCategories = preferences.suggestionCategories;
  const isAllSelected = activeCategories.length === SUGGESTION_CATEGORIES.length;

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [expandedCommentId, setExpandedCommentId] = useState<string | null>(null);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [updatingSuggestionId, setUpdatingSuggestionId] = useState<string | null>(null);
  const [updatedFitNote, setUpdatedFitNote] = useState('');
  const [updatedFitImage, setUpdatedFitImage] = useState<string>('');

  // New Suggestion / Poll Modal state
  const [isAskOpen, setIsAskOpen] = useState(false);
  const [askCategory, setAskCategory] = useState<SuggestionCategory>('Wardrobe Mix & Match');
  const [askQuestion, setAskQuestion] = useState('');
  const [askDetails, setAskDetails] = useState('');
  const [askTone, setAskTone] = useState<FeedbackTone>('gentle');
  const [isEmergencyPost, setIsEmergencyPost] = useState(false);
  const [isPollMode, setIsPollMode] = useState(false);
  const [pollDrafts, setPollDrafts] = useState<{ label: string; imageUrl: string }[]>([
    { label: 'Option A', imageUrl: '' },
    { label: 'Option B', imageUrl: '' },
  ]);
  const [editingPollIndex, setEditingPollIndex] = useState<number | null>(null);

  const [askRawImage, setAskRawImage] = useState<string | null>(null);
  const [askFinalImage, setAskFinalImage] = useState<string | null>(null);
  const [askError, setAskError] = useState<string | null>(null);

  // Live 1-second timer tick for Emergency Fit Check countdowns
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const emergencyPosts = useMemo(() => {
    return state.suggestions
      .filter(
        (item) =>
          !state.blockedUserIds.includes(item.authorId) &&
          item.isEmergency &&
          typeof item.emergencyExpiresAt === 'number' &&
          item.emergencyExpiresAt > nowMs
      )
      .slice()
      .sort((a, b) => (a.emergencyExpiresAt ?? 0) - (b.emergencyExpiresAt ?? 0));
  }, [state.suggestions, state.blockedUserIds, nowMs]);

  const visibleSuggestions = useMemo(() => {
    return state.suggestions
      .filter((item) => {
        if (state.blockedUserIds.includes(item.authorId)) return false;
        if (!activeCategories.includes(item.category)) return false;
        if (!preferences.exclusionsPaused && preferences.mutedKeywords?.length) {
          const text = `${item.question} ${item.details} ${item.category}`;
          if (doesTextMatchMutedKeywords(text, preferences.mutedKeywords)) {
            return false;
          }
        }
        return true;
      })
      .slice()
      .sort((a, b) => b.createdAtTimestamp - a.createdAtTimestamp);
  }, [state.suggestions, state.blockedUserIds, activeCategories, preferences]);

  const handleUploadSuggestionPhoto = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAskRawImage(reader.result);
        setAskFinalImage(null);
        setEditingPollIndex(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadPollPhoto = (
    index: number,
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingPollIndex(index);
        setAskRawImage(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmitSuggestion = (event: React.FormEvent) => {
    event.preventDefault();
    if (!askQuestion.trim()) {
      setAskError('Write your styling question before posting.');
      return;
    }

    if (isPollMode) {
      if (pollDrafts.some((opt) => !opt.imageUrl)) {
        setAskError('Upload a photo for each poll option before posting.');
        return;
      }
    } else if (!askFinalImage) {
      setAskError('Upload an outfit photo before posting your suggestion request.');
      return;
    }

    publishSuggestion({
      category: askCategory,
      question: askQuestion,
      details: askDetails,
      imageUrl: isPollMode ? pollDrafts[0].imageUrl : askFinalImage!,
      pollOptions: isPollMode ? pollDrafts : undefined,
      isEmergency: isEmergencyPost,
      feedbackTone: askTone,
    });

    setAskQuestion('');
    setAskDetails('');
    setAskTone('gentle');
    setIsEmergencyPost(false);
    setIsPollMode(false);
    setPollDrafts([
      { label: 'Option A', imageUrl: '' },
      { label: 'Option B', imageUrl: '' },
    ]);
    setAskRawImage(null);
    setAskFinalImage(null);
    setAskError(null);
    setIsAskOpen(false);
  };

  const handleReplySubmit = (suggestionId: string, event: React.FormEvent) => {
    event.preventDefault();
    const draft = replyDrafts[suggestionId] ?? '';
    if (!draft.trim()) return;
    addSuggestionComment(suggestionId, draft);
    setReplyDrafts((prev) => ({ ...prev, [suggestionId]: '' }));
    incrementSuggestionView(suggestionId);
  };

  return (
    <div className="px-4 sm:px-0 pt-3 sm:pt-0 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-accent-ink">
            Personal Styling Advice & Polls
          </p>
          <h1 className="font-display text-2xl font-extrabold text-ink">
            Need Suggestions
          </h1>
          <p className="text-xs text-ink-muted">
            Run A/B outfit polls, trigger 30-min Emergency Fit Checks, or ask for styling tips.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAskOpen(true)}
          className="min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
        >
          + Ask / Start Poll
        </button>
      </div>

      {/* High-Priority Emergency Fit Check Horizontal Strip */}
      {emergencyPosts.length > 0 && (
        <section
          aria-label="Emergency Fit Checks going out in 30 minutes"
          className="rounded-xl border border-terracotta-border bg-terracotta-tint p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="rounded bg-terracotta px-2 py-0.5 text-[11px] font-extrabold text-ink-on-accent">
                EMERGENCY FIT CHECK
              </span>
              <span className="text-xs font-semibold text-ink">
                Going out within 30 mins
              </span>
            </div>
            <span className="text-[11px] font-bold text-terracotta-ink tabular-nums">
              {emergencyPosts.length} urgent
            </span>
          </div>

          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {emergencyPosts.map((em) => {
              const emAuthor = getUserById(em.authorId);
              const msLeft = (em.emergencyExpiresAt ?? nowMs) - nowMs;
              return (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => {
                    incrementSuggestionView(em.id);
                    setExpandedCommentId(em.id);
                    const el = document.getElementById(`suggestion-card-${em.id}`);
                    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }}
                  className="w-72 shrink-0 rounded-xl border border-terracotta-border/70 bg-card p-3 text-left hover:border-accent-border transition-colors space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-ink">
                      {emAuthor.handle}
                    </span>
                    <span className="shrink-0 rounded bg-terracotta px-2 py-0.5 text-[11px] font-extrabold text-ink-on-accent tabular-nums">
                      {formatCountdown(msLeft)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-ink line-clamp-2">
                    {em.question}
                  </p>
                  <p className="text-[11px] text-accent-ink font-semibold">
                    {em.pollOptions ? 'Tap to vote in A/B poll' : `${em.comments.length} replies`}
                  </p>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Persistent Category Filter Bar */}
      <section
        aria-label="Persistent suggestion category filters"
        className="rounded-xl border border-line bg-card p-3.5 space-y-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-ink">
            Active Categories ({activeCategories.length}/{SUGGESTION_CATEGORIES.length})
          </span>
          <span className="text-[11px] text-ink-muted">
            Saved automatically across sessions
          </span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={resetSuggestionCategories}
            aria-pressed={isAllSelected}
            className={`min-h-10 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              isAllSelected
                ? 'border-accent bg-accent text-ink-on-accent'
                : 'border-line bg-surface text-ink hover:border-accent-border'
            }`}
          >
            {isAllSelected && <CheckIcon className="w-3.5 h-3.5" />}
            <span>All</span>
          </button>

          {SUGGESTION_CATEGORIES.map((category) => {
            const active = activeCategories.includes(category);
            return (
              <button
                key={category}
                type="button"
                onClick={() => toggleSuggestionCategory(category)}
                aria-pressed={active}
                className={`min-h-10 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-accent-border bg-accent-tint text-accent-ink'
                    : 'border-line bg-surface text-ink-muted line-through hover:text-ink'
                }`}
              >
                {active && <CheckIcon className="w-3.5 h-3.5" />}
                <span>{category}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Suggestions List or Empty State */}
      {state.suggestions.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            No styling questions or polls yet
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            Upload outfit photos to compare Option A vs Option B or trigger a 30-min Emergency Fit Check before heading out.
          </p>
          <button
            type="button"
            onClick={() => setIsAskOpen(true)}
            className="min-h-11 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
          >
            Ask Community / Post Poll
          </button>
        </div>
      ) : visibleSuggestions.length === 0 ? (
        <div className="rounded-xl border border-line bg-card p-8 text-center space-y-3">
          <h2 className="font-display text-lg font-bold text-ink">
            No suggestion categories selected
          </h2>
          <p className="text-sm text-ink-muted max-w-md mx-auto">
            You deselected every advice category. Turn categories back on or reset to All to view
            community questions.
          </p>
          <button
            type="button"
            onClick={resetSuggestionCategories}
            className="min-h-11 rounded-lg bg-accent px-5 py-2 text-xs font-bold text-ink-on-accent"
          >
            Enable All Categories
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visibleSuggestions.map((item) => {
            const author = getUserById(item.authorId);
            const totalVotes = getTotalVotes(item);
            const commentsOpen = expandedCommentId === item.id;
            const totalPollVotes = item.pollOptions
              ? item.pollOptions.reduce((sum, opt) => sum + opt.votes, 0)
              : 0;
            const isActiveEmergency =
              Boolean(item.isEmergency) &&
              typeof item.emergencyExpiresAt === 'number' &&
              item.emergencyExpiresAt > nowMs;

            return (
              <article
                id={`suggestion-card-${item.id}`}
                key={item.id}
                className={`flex flex-col overflow-hidden rounded-xl border bg-card ${
                  isActiveEmergency ? 'border-terracotta-border' : 'border-line'
                }`}
              >
                <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-line">
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile(author.id)}
                    className="flex items-center gap-2.5 text-left min-w-0"
                  >
                    <Avatar user={author} size="sm" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1">
                        <p className="truncate text-xs font-bold text-ink hover:text-accent-ink">
                          {author.handle}
                        </p>
                        <StyleCredBadge userId={author.id} />
                      </div>
                      <p className="truncate text-[11px] text-ink-muted">
                        {author.persona} · {item.createdAt}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isActiveEmergency && item.emergencyExpiresAt && (
                      <span className="rounded bg-terracotta px-2 py-0.5 text-[10px] font-extrabold text-ink-on-accent tabular-nums">
                        {formatCountdown(item.emergencyExpiresAt - nowMs)}
                      </span>
                    )}
                    <span className="rounded bg-aqua-tint border border-aqua-border px-2 py-1 text-[11px] font-bold text-aqua-ink">
                      {item.category}
                    </span>
                    <ModerationMenu
                      targetType="suggestion"
                      targetId={item.id}
                      targetUserId={author.id}
                      targetHandle={author.handle}
                      compact
                    />
                  </div>
                </div>

                {/* "This or That" Side-by-Side A/B Outfit Poll OR Before/After Updated Fit OR Single Photo */}
                {item.pollOptions && item.pollOptions.length >= 2 ? (
                  <div className="p-3 bg-surface border-b border-line space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-accent-ink uppercase tracking-wider">
                        This or That Poll (Tap to Vote)
                      </span>
                      <span className="text-ink-muted tabular-nums">
                        {totalPollVotes} poll votes
                      </span>
                    </div>
                    <div
                      className={`grid gap-2 ${
                        item.pollOptions.length === 3 ? 'grid-cols-3' : 'grid-cols-2'
                      }`}
                    >
                      {item.pollOptions.map((opt) => {
                        const isPicked = item.userPollVoteId === opt.id;
                        const hasVoted = Boolean(item.userPollVoteId);
                        const pct =
                          totalPollVotes > 0 ? Math.round((opt.votes / totalPollVotes) * 100) : 0;

                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => votePollOption(item.id, opt.id)}
                            aria-pressed={isPicked}
                            className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-colors ${
                              isPicked
                                ? 'border-accent-border bg-accent-tint'
                                : 'border-line bg-card hover:border-accent-border'
                            }`}
                          >
                            <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface">
                              <OutfitImage
                                src={opt.imageUrl}
                                fallbackSrc={opt.fallbackVisualUrl}
                                alt={opt.label}
                              />
                              {isPicked && (
                                <span className="absolute top-1.5 right-1.5 rounded bg-accent px-1.5 py-0.5 text-[10px] font-extrabold text-ink-on-accent">
                                  Picked
                                </span>
                              )}
                            </div>
                            <div className="p-2 space-y-1.5">
                              <p className="truncate text-[11px] font-bold text-ink">
                                {opt.label}
                              </p>
                              {hasVoted && (
                                <div className="space-y-1">
                                  <div className="h-2 w-full overflow-hidden rounded-full bg-surface">
                                    <div
                                      className={`h-full rounded-full transition-all duration-500 ${
                                        isPicked ? 'bg-accent' : 'bg-aqua'
                                      }`}
                                      style={{ width: `${Math.max(4, pct)}%` }}
                                    />
                                  </div>
                                  <p className="text-[10px] font-bold text-ink tabular-nums">
                                    {pct}% ({opt.votes})
                                  </p>
                                </div>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : item.updatedFit ? (
                  <div className="p-3 bg-surface border-b border-line space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-aqua-ink uppercase tracking-wider">
                        Before & Updated Fit Follow-Up
                      </span>
                      <span className="text-ink-muted">{item.updatedFit.updatedAt}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div className="overflow-hidden rounded-lg border border-line bg-card">
                        <div className="aspect-[4/5] w-full overflow-hidden">
                          <OutfitImage
                            src={item.imageUrl}
                            fallbackSrc={item.fallbackVisualUrl}
                            alt="Original outfit before advice"
                          />
                        </div>
                        <p className="px-2 py-1 text-[10px] font-bold uppercase text-ink-muted">
                          Before
                        </p>
                      </div>
                      <div className="overflow-hidden rounded-lg border border-accent-border bg-accent-tint">
                        <div className="aspect-[4/5] w-full overflow-hidden">
                          <OutfitImage
                            src={item.updatedFit.imageUrl}
                            fallbackSrc={item.updatedFit.fallbackVisualUrl}
                            alt="Updated outfit after community feedback"
                          />
                        </div>
                        <p className="px-2 py-1 text-[10px] font-extrabold uppercase text-accent-ink">
                          After · Took Advice
                        </p>
                      </div>
                    </div>
                    <p className="text-xs font-medium text-ink leading-snug">
                      {item.updatedFit.note}
                    </p>
                  </div>
                ) : (
                  <div className="relative aspect-[4/3] w-full bg-surface overflow-hidden">
                    <OutfitImage
                      src={item.imageUrl}
                      fallbackSrc={item.fallbackVisualUrl}
                      alt={`${item.category} advice question by ${author.handle}`}
                    />
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {item.feedbackTone && (
                        <span
                          className={`rounded border px-2 py-0.5 text-[10px] font-bold ${
                            item.feedbackTone === 'strict'
                              ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                              : 'border-aqua-border bg-aqua-tint text-aqua-ink'
                          }`}
                        >
                          {item.feedbackTone === 'strict' ? 'Strict Critique' : 'Gentle Advice'}
                        </span>
                      )}
                      {item.authorId === state.currentUser.id && !item.updatedFit && (
                        <button
                          type="button"
                          onClick={() => {
                            setUpdatingSuggestionId(item.id);
                            setUpdatedFitNote('');
                          }}
                          className="min-h-8 rounded-md border border-accent-border bg-accent-tint px-2.5 py-0.5 text-[11px] font-bold text-accent-ink hover:bg-accent hover:text-ink-on-accent"
                        >
                          + Attach Updated Fit
                        </button>
                      )}
                    </div>
                    <h2 className="text-sm font-bold text-ink leading-snug">
                      {item.question}
                    </h2>
                    {item.details && (
                      <p className="text-xs text-ink-muted leading-relaxed">{item.details}</p>
                    )}

                    {!item.pollOptions && item.optionLabels && item.optionLabels.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {item.optionLabels.map((opt) => (
                          <span
                            key={opt}
                            className="rounded border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-ink"
                          >
                            {opt}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Separate Upvote/Downvote + Views/Total Votes + Replies Toggle */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-line">
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => voteSuggestion(item.id, 'up')}
                        aria-label={`Upvote question (${item.upvotes})`}
                        className={`inline-flex min-h-10 items-center gap-1 rounded-md border px-2.5 text-xs font-bold tabular-nums ${
                          item.userVote === 'up'
                            ? 'border-accent bg-accent text-ink-on-accent'
                            : 'border-line bg-surface text-ink'
                        }`}
                      >
                        <UpvoteIcon className="w-3.5 h-3.5" active={item.userVote === 'up'} />
                        <span>{item.upvotes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => voteSuggestion(item.id, 'down')}
                        aria-label={`Downvote question (${item.downvotes})`}
                        className={`inline-flex min-h-10 items-center gap-1 rounded-md border px-2.5 text-xs font-bold tabular-nums ${
                          item.userVote === 'down'
                            ? 'border-terracotta bg-terracotta text-ink-on-accent'
                            : 'border-line bg-surface text-ink'
                        }`}
                      >
                        <DownvoteIcon className="w-3.5 h-3.5" active={item.userVote === 'down'} />
                        <span>{item.downvotes}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          incrementSuggestionView(item.id);
                          setExpandedCommentId(commentsOpen ? null : item.id);
                        }}
                        aria-expanded={commentsOpen}
                        className="inline-flex min-h-10 items-center gap-1 rounded-md border border-line bg-surface px-2.5 text-xs font-semibold text-ink tabular-nums"
                      >
                        <CommentIcon className="w-3.5 h-3.5" />
                        <span>{item.comments.length}</span>
                      </button>
                    </div>

                    <div className="text-right leading-tight">
                      <div className="inline-flex items-center gap-1 text-xs font-semibold text-ink tabular-nums">
                        <EyeIcon className="w-3.5 h-3.5 text-ink-muted" />
                        <span>{item.views.toLocaleString()} views</span>
                      </div>
                      <p className="text-[11px] font-semibold text-ink-muted tabular-nums">
                        {totalVotes.toLocaleString()} total votes
                      </p>
                    </div>
                  </div>

                  {commentsOpen && (
                    <div className="mt-2 space-y-2.5 border-t border-line pt-3">
                      {item.comments.length === 0 ? (
                        <p className="text-xs text-ink-muted">
                          No advice replies yet. Share your take below.
                        </p>
                      ) : (
                        <div className="space-y-2">
                          {item.comments
                            .filter((r) => !state.blockedUserIds.includes(r.authorId))
                            .map((reply) => {
                              const replier = getUserById(reply.authorId);
                              return (
                                <div
                                  key={reply.id}
                                  className="rounded-lg border border-line bg-surface p-2.5 text-xs"
                                >
                                  <div className="flex items-center justify-between gap-2 mb-1">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => onOpenUserProfile(replier.id)}
                                        className="font-bold text-accent-ink"
                                      >
                                        {replier.handle}
                                      </button>
                                      <StyleCredBadge userId={replier.id} />
                                    </div>
                                    <span className="text-[10px] text-ink-muted">
                                      {replier.persona} · {reply.createdAt}
                                    </span>
                                  </div>
                                  <p className="text-ink leading-relaxed">{reply.text}</p>
                                </div>
                              );
                            })}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => handleReplySubmit(item.id, e)}
                        className="flex gap-2 pt-1"
                      >
                        <label htmlFor={`reply-${item.id}`} className="sr-only">
                          Reply with styling advice
                        </label>
                        <input
                          id={`reply-${item.id}`}
                          type="text"
                          value={replyDrafts[item.id] ?? ''}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          placeholder="Share styling advice..."
                          className="flex-1 min-h-10 rounded-lg border border-line bg-surface px-3 text-xs text-ink placeholder:text-ink-muted"
                        />
                        <button
                          type="submit"
                          className="min-h-10 rounded-lg bg-accent px-3 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
                        >
                          Reply
                        </button>
                      </form>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Ask for Styling Advice / Start Poll Modal */}
      {isAskOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ask-suggestion-title"
          onClick={() => setIsAskOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[92dvh] overflow-y-auto rounded-t-2xl sm:rounded-xl border border-line-strong bg-card p-5 text-ink"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3.5 mb-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-accent-ink">
                  Need Suggestions
                </p>
                <h2 id="ask-suggestion-title" className="font-display text-lg font-bold">
                  Ask for Advice or Start A/B Poll
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsAskOpen(false)}
                aria-label="Close advice form"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            {askRawImage ? (
              <PhotoPrivacyEditor
                sourceImageUrl={askRawImage}
                onRetake={() => {
                  setAskRawImage(null);
                  setEditingPollIndex(null);
                }}
                onComplete={(flattened) => {
                  if (editingPollIndex !== null) {
                    setPollDrafts((prev) =>
                      prev.map((p, idx) =>
                        idx === editingPollIndex ? { ...p, imageUrl: flattened } : p
                      )
                    );
                    setEditingPollIndex(null);
                  } else {
                    setAskFinalImage(flattened);
                  }
                  setAskRawImage(null);
                }}
              />
            ) : (
              <form onSubmit={handleSubmitSuggestion} className="space-y-4">
                {askError && (
                  <p role="alert" className="rounded-lg border border-terracotta-border bg-terracotta-tint p-3 text-xs text-terracotta-ink">
                    {askError}
                  </p>
                )}

                {/* Toggles: Emergency Fit Check + A/B Poll Mode */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsEmergencyPost((prev) => !prev)}
                    aria-pressed={isEmergencyPost}
                    className={`min-h-11 rounded-xl border p-3 text-left transition-colors ${
                      isEmergencyPost
                        ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                        : 'border-line bg-surface text-ink-muted'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-ink">
                      Going out in 30 mins ⚡
                    </p>
                    <p className="text-[11px]">Pin to 30-min Emergency strip</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsPollMode((prev) => !prev)}
                    aria-pressed={isPollMode}
                    className={`min-h-11 rounded-xl border p-3 text-left transition-colors ${
                      isPollMode
                        ? 'border-accent-border bg-accent-tint text-accent-ink'
                        : 'border-line bg-surface text-ink-muted'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-ink">
                      This or That (A/B Poll)
                    </p>
                    <p className="text-[11px]">Compare 2 to 3 outfits side-by-side</p>
                  </button>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                    Critique Vibe
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAskTone('gentle')}
                      aria-pressed={askTone === 'gentle'}
                      className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                        askTone === 'gentle'
                          ? 'border-aqua-border bg-aqua-tint text-aqua-ink'
                          : 'border-line bg-surface text-ink'
                      }`}
                    >
                      Gentle Advice
                    </button>
                    <button
                      type="button"
                      onClick={() => setAskTone('strict')}
                      aria-pressed={askTone === 'strict'}
                      className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-bold ${
                        askTone === 'strict'
                          ? 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
                          : 'border-line bg-surface text-ink'
                      }`}
                    >
                      Strict Critique
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-2">
                    Advice Category
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTION_CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setAskCategory(cat)}
                        className={`min-h-9 rounded-md border px-2.5 py-1 text-xs font-semibold ${
                          askCategory === cat
                            ? 'border-accent bg-accent text-ink-on-accent'
                            : 'border-line bg-surface text-ink'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="ask-question-input"
                    className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
                  >
                    Question
                  </label>
                  <input
                    id="ask-question-input"
                    type="text"
                    value={askQuestion}
                    onChange={(e) => {
                      setAskQuestion(e.target.value);
                      if (askError) setAskError(null);
                    }}
                    placeholder="e.g. Option A olive jacket or Option B charcoal blazer?"
                    className="w-full min-h-11 rounded-lg border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>

                <div>
                  <label
                    htmlFor="ask-details-input"
                    className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1.5"
                  >
                    Context
                  </label>
                  <textarea
                    id="ask-details-input"
                    rows={2}
                    value={askDetails}
                    onChange={(e) => setAskDetails(e.target.value)}
                    placeholder="Describe the occasion, colors, or pieces in your closet..."
                    className="w-full rounded-lg border border-line bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted"
                  />
                </div>

                {isPollMode ? (
                  <div className="rounded-xl border border-line bg-surface p-3.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-accent-ink">
                        Poll Outfit Photos ({pollDrafts.length}/3)
                      </span>
                      {pollDrafts.length < 3 && (
                        <button
                          type="button"
                          onClick={() =>
                            setPollDrafts((prev) => [
                              ...prev,
                              {
                                label: 'Option C',
                                imageUrl: '',
                              },
                            ])
                          }
                          className="min-h-8 rounded border border-accent-border px-2.5 py-1 text-[11px] font-bold text-accent-ink"
                        >
                          + Add Option C
                        </button>
                      )}
                    </div>

                    <div className="space-y-2">
                      {pollDrafts.map((opt, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 rounded-lg border border-line bg-card p-2"
                        >
                          {opt.imageUrl ? (
                            <img
                              src={opt.imageUrl}
                              alt={opt.label}
                              width={48}
                              height={60}
                              className="h-14 w-11 rounded object-cover shrink-0"
                            />
                          ) : (
                            <span className="flex h-14 w-11 shrink-0 items-center justify-center rounded border border-dashed border-line text-[9px] font-bold text-ink-muted text-center">
                              No Pic
                            </span>
                          )}
                          <input
                            type="text"
                            value={opt.label}
                            onChange={(e) =>
                              setPollDrafts((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, label: e.target.value } : item
                                )
                              )
                            }
                            aria-label={`Option ${idx + 1} label`}
                            className="flex-1 min-h-9 rounded border border-line bg-surface px-2.5 text-xs text-ink"
                          />
                          <label
                            htmlFor={`poll-upload-${idx}`}
                            className="inline-flex min-h-9 items-center rounded border border-accent-border px-2.5 text-[11px] font-bold text-accent-ink"
                          >
                            Photo
                          </label>
                          <input
                            id={`poll-upload-${idx}`}
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleUploadPollPhoto(idx, e)}
                            className="sr-only"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="rounded-lg border border-line bg-surface p-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-ink">
                        {askFinalImage
                          ? 'Privacy-edited photo attached'
                          : 'Attach outfit/closet photo'}
                      </p>
                      <p className="text-[11px] text-ink-muted">
                        Opens the blur & sticker privacy editor before posting.
                      </p>
                    </div>
                    <label
                      htmlFor="suggestion-photo-upload"
                      className="inline-flex min-h-10 items-center rounded-lg border border-accent-border px-3 py-1.5 text-xs font-bold text-accent-ink"
                    >
                      {askFinalImage ? 'Replace Photo' : 'Upload Photo'}
                    </label>
                    <input
                      id="suggestion-photo-upload"
                      type="file"
                      accept="image/*"
                      onChange={handleUploadSuggestionPhoto}
                      className="sr-only"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full min-h-11 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
                >
                  {isEmergencyPost ? 'Post Emergency Fit Check' : 'Post Suggestion Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Attach Updated Fit (Before/After) Modal */}
      {updatingSuggestionId && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="attach-updated-fit-title"
          onClick={() => setUpdatingSuggestionId(null)}
        >
          <div
            className="w-full max-w-md rounded-t-2xl sm:rounded-xl border border-line-strong bg-card p-5 text-ink space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-aqua-ink">
                  Before / After Follow-Up
                </p>
                <h2 id="attach-updated-fit-title" className="font-display text-lg font-bold">
                  Share Updated Fit
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setUpdatingSuggestionId(null)}
                aria-label="Close updated fit modal"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              {updatedFitImage && (
                <img
                  src={updatedFitImage}
                  alt="Selected updated fit"
                  className="mx-auto aspect-[4/5] w-40 rounded-lg border border-line object-cover"
                />
              )}

              <div>
                <label
                  htmlFor="updated-fit-upload"
                  className="inline-flex min-h-10 items-center rounded-md border border-accent-border bg-surface px-3 py-1.5 text-xs font-bold text-accent-ink cursor-pointer"
                >
                  {updatedFitImage ? 'Replace Updated Photo' : 'Upload Updated Photo'}
                </label>
                <input
                  id="updated-fit-upload"
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === 'string') setUpdatedFitImage(reader.result);
                    };
                    reader.readAsDataURL(file);
                  }}
                  className="sr-only"
                />
              </div>

              <div>
                <label
                  htmlFor="updated-fit-note"
                  className="block text-xs font-bold uppercase tracking-wider text-ink-muted mb-1"
                >
                  What did you tweak?
                </label>
                <textarea
                  id="updated-fit-note"
                  rows={2}
                  value={updatedFitNote}
                  onChange={(e) => setUpdatedFitNote(e.target.value)}
                  placeholder="e.g. Swapped to trail runners and cuffed the trouser hem."
                  className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink placeholder:text-ink-muted"
                />
              </div>

              <button
                type="button"
                disabled={!updatedFitImage}
                onClick={() => {
                  if (!updatedFitImage) return;
                  attachUpdatedFit(updatingSuggestionId, updatedFitImage, updatedFitNote);
                  setUpdatedFitImage('');
                  setUpdatingSuggestionId(null);
                }}
                className="w-full min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover disabled:opacity-40"
              >
                Publish Updated Fit Comparison
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
