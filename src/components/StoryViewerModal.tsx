import React, { useEffect, useRef, useState } from 'react';
import { useWhering } from '../services/wheringStore';
import type { OutfitPost } from '../types/whering';
import { Avatar } from './Avatar';
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon } from './Icons';
import { OutfitImage } from './OutfitImage';

interface StoryViewerModalProps {
  storyIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
  onInspectLinkedPost: (post: OutfitPost) => void;
  onOpenUserProfile: (userId: string) => void;
}

const STORY_DURATION_MS = 5000;

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  storyIndex,
  onClose,
  onChangeIndex,
  onInspectLinkedPost,
  onOpenUserProfile,
}) => {
  const { state, getUserById, markStoryViewed } = useWhering();
  const [paused, setPaused] = useState(false);
  const [holdPaused, setHoldPaused] = useState(false);
  const [progressPct, setProgressPct] = useState(0);
  const elapsedRef = useRef(0);

  const stories = state.stories;
  const activeStory = storyIndex !== null ? stories[storyIndex] : undefined;
  const activeStoryId = activeStory?.id;

  useEffect(() => {
    if (!activeStoryId) return;
    markStoryViewed(activeStoryId);
  }, [activeStoryId, markStoryViewed]);

  const isEffectivelyPaused = paused || holdPaused;

  useEffect(() => {
    if (storyIndex === null || !activeStory || isEffectivelyPaused) return;

    const tickMs = 50;
    const interval = window.setInterval(() => {
      elapsedRef.current += tickMs;
      const pct = Math.min(100, (elapsedRef.current / STORY_DURATION_MS) * 100);
      setProgressPct(pct);

      if (elapsedRef.current >= STORY_DURATION_MS) {
        window.clearInterval(interval);
        if (storyIndex < stories.length - 1) {
          onChangeIndex(storyIndex + 1);
        } else {
          onClose();
        }
      }
    }, tickMs);

    return () => window.clearInterval(interval);
  }, [storyIndex, activeStory, isEffectivelyPaused, stories.length, onChangeIndex, onClose]);

  useEffect(() => {
    if (storyIndex === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight' && storyIndex < stories.length - 1) {
        onChangeIndex(storyIndex + 1);
      }
      if (event.key === 'ArrowLeft' && storyIndex > 0) {
        onChangeIndex(storyIndex - 1);
      }
      if (event.key === ' ') {
        event.preventDefault();
        setPaused((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [storyIndex, stories.length, onChangeIndex, onClose]);

  if (storyIndex === null || !activeStory) return null;

  const creator = getUserById(activeStory.authorId);
  const linkedPost = activeStory.linkedPostId
    ? state.posts.find((p) => p.id === activeStory.linkedPostId)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${creator.handle} 24-hour outfit story`}
    >
      <div className="relative flex h-dvh sm:h-[86dvh] w-full max-w-[440px] flex-col overflow-hidden sm:rounded-2xl border border-line-strong bg-card">
        {/* Top Progress Bars (5s Instagram pacing) */}
        <div className="absolute inset-x-0 top-0 z-20 bg-gradient-to-b from-[#1E1815]/90 via-[#1E1815]/60 to-transparent p-3.5 space-y-3">
          <div className="flex gap-1.5">
            {stories.map((story, idx) => (
              <div
                key={story.id}
                className="h-1 flex-1 overflow-hidden rounded-full bg-[#FFEBD4]/30"
              >
                <div
                  className="h-full rounded-full bg-accent transition-[width] duration-75 ease-linear"
                  style={{
                    width:
                      idx < storyIndex
                        ? '100%'
                        : idx === storyIndex
                          ? `${progressPct}%`
                          : '0%',
                  }}
                />
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenUserProfile(creator.id);
              }}
              className="flex items-center gap-2.5 text-left min-w-0"
            >
              <Avatar user={creator} size="sm" />
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#FFEBD4]">
                  {creator.handle}
                </p>
                <p className="text-[11px] text-[#EED0AE] tabular-nums">
                  {activeStory.occasion} · {activeStory.postedAgo} ({activeStory.expiresInHours}h
                  left)
                </p>
              </div>
            </button>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaused((prev) => !prev)}
                aria-label={paused ? 'Resume story playback' : 'Pause story playback'}
                className="min-h-10 rounded-lg border border-[#4A4038] bg-[#1E1815]/85 px-2.5 py-1 text-xs font-semibold text-[#FFEBD4]"
              >
                {isEffectivelyPaused ? 'Paused' : 'Pause'}
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close story viewer"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#4A4038] bg-[#1E1815]/85 text-[#FFEBD4]"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Story Media with Hold-to-Pause + Tap Left/Right Navigation */}
        <div
          className="relative flex-1 bg-surface select-none"
          onPointerDown={() => setHoldPaused(true)}
          onPointerUp={() => setHoldPaused(false)}
          onPointerLeave={() => setHoldPaused(false)}
          onPointerCancel={() => setHoldPaused(false)}
        >
          <OutfitImage
            src={activeStory.imageUrl}
            fallbackSrc={activeStory.fallbackVisualUrl}
            alt={`${activeStory.occasion} story by ${creator.handle}`}
            priority
          />

          {/* Tap Left Zone */}
          {storyIndex > 0 && (
            <button
              type="button"
              onClick={() => onChangeIndex(storyIndex - 1)}
              aria-label="Previous story"
              className="absolute inset-y-16 left-0 w-1/3 flex items-center justify-start pl-2.5 text-[#FFEBD4] hover:text-accent"
            >
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#4A4038] bg-[#1E1815]/80">
                <ChevronLeftIcon className="w-5 h-5" />
              </span>
            </button>
          )}

          {/* Tap Right Zone */}
          <button
            type="button"
            onClick={() => {
              if (storyIndex < stories.length - 1) onChangeIndex(storyIndex + 1);
              else onClose();
            }}
            aria-label="Next story"
            className="absolute inset-y-16 right-0 w-1/3 flex items-center justify-end pr-2.5 text-[#FFEBD4] hover:text-accent"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#4A4038] bg-[#1E1815]/80">
              <ChevronRightIcon className="w-5 h-5" />
            </span>
          </button>
        </div>

        {/* Story Footer */}
        <div className="border-t border-line bg-card p-4 space-y-3">
          <p className="text-sm text-ink">{activeStory.caption}</p>
          {linkedPost && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onInspectLinkedPost(linkedPost);
              }}
              className="w-full min-h-11 rounded-lg bg-accent px-4 py-2 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
            >
              View Outfit Breakdown & Buy Links
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
