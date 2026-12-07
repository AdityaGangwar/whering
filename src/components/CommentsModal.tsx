import React, { useEffect, useState } from 'react';
import { useWhering } from '../services/wheringStore';
import type { OutfitPost } from '../types/whering';
import { Avatar } from './Avatar';
import { CloseIcon } from './Icons';
import { ModerationMenu } from './ModerationMenu';
import { StyleCredBadge } from './StyleCredBadge';

interface CommentsModalProps {
  post: OutfitPost | null;
  onClose: () => void;
  onOpenUserProfile: (userId: string) => void;
}

export const CommentsModal: React.FC<CommentsModalProps> = ({
  post,
  onClose,
  onOpenUserProfile,
}) => {
  const { state, getUserById, addComment } = useWhering();
  const [draft, setDraft] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!draft.trim()) {
      setErrorMsg('Write constructive styling feedback before posting.');
      return;
    }
    addComment(livePost.id, draft);
    setDraft('');
    setErrorMsg(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="comments-modal-title"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-lg max-h-[85dvh] flex-col rounded-t-2xl sm:rounded-xl border border-line-strong bg-card text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h2 id="comments-modal-title" className="font-display text-lg font-bold">
              Styling Feedback
            </h2>
            <p className="text-xs text-ink-muted">
              On {author.handle} ({livePost.occasion})
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close styling feedback"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {livePost.comments.length === 0 ? (
            <div className="rounded-lg border border-line bg-surface p-4 text-center">
              <p className="text-sm font-medium text-ink">No feedback yet.</p>
              <p className="mt-1 text-xs text-ink-muted">
                Share a note on proportions, color pairing, or footwear.
              </p>
            </div>
          ) : (
            livePost.comments
              .filter((c) => !state.blockedUserIds.includes(c.authorId))
              .map((comment) => {
                const commenter = getUserById(comment.authorId);
                return (
                  <div key={comment.id} className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenUserProfile(commenter.id);
                      }}
                      aria-label={`View ${commenter.handle} profile`}
                      className="shrink-0"
                    >
                      <Avatar user={commenter} size="sm" />
                    </button>
                    <div className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-3.5 py-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenUserProfile(commenter.id);
                            }}
                            className="text-xs font-bold text-ink hover:text-accent-ink"
                          >
                            {commenter.handle}
                          </button>
                          <StyleCredBadge userId={commenter.id} />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-ink-muted">
                            {commenter.persona} · {comment.createdAt}
                          </span>
                          <ModerationMenu
                            targetType="comment"
                            targetId={comment.id}
                            targetUserId={commenter.id}
                            targetHandle={commenter.handle}
                            compact
                          />
                        </div>
                      </div>
                      <p className="mt-1 text-sm text-ink leading-relaxed">{comment.text}</p>
                    </div>
                  </div>
                );
              })
          )}
        </div>

        <form onSubmit={handleSubmit} className="border-t border-line p-4 space-y-2">
          {errorMsg && (
            <p role="alert" className="text-xs font-medium text-terracotta-ink">
              {errorMsg}
            </p>
          )}
          <div className="flex gap-2">
            <label htmlFor="comment-feedback-input" className="sr-only">
              Add styling feedback
            </label>
            <input
              id="comment-feedback-input"
              type="text"
              value={draft}
              onChange={(e) => {
                setDraft(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Give constructive styling feedback..."
              className="flex-1 min-h-11 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm text-ink placeholder:text-ink-muted focus:border-accent-border"
            />
            <button
              type="submit"
              className="min-h-11 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-ink-on-accent hover:bg-accent-hover"
            >
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
