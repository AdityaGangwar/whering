import React from 'react';
import { useWhering } from '../services/wheringStore';
import type { OutfitStory } from '../types/whering';
import { Avatar } from './Avatar';
import { CameraIcon } from './Icons';

interface StoriesBarProps {
  onOpenStory: (storyIndex: number) => void;
  onOpenCamera: () => void;
}

export const StoriesBar: React.FC<StoriesBarProps> = ({ onOpenStory, onOpenCamera }) => {
  const { state, getUserById } = useWhering();

  return (
    <section
      aria-label="24-hour outfit stories"
      className="border-b sm:border sm:rounded-xl border-line bg-card px-3 py-3"
    >
      <div className="flex items-center justify-between mb-2 px-1">
        <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
          24h Outfit Stories
        </h2>
        <span className="text-[11px] text-ink-muted tabular-nums">
          {state.stories.length} live · 5s pace
        </span>
      </div>

      <div className="flex items-start gap-3 overflow-x-auto no-scrollbar py-1">
        <button
          type="button"
          onClick={onOpenCamera}
          className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 text-center group"
        >
          <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-dashed border-accent-border bg-surface text-accent-ink group-hover:bg-accent group-hover:text-ink-on-accent transition-colors">
            <CameraIcon className="w-5 h-5" />
          </span>
          <span className="w-full truncate text-[11px] font-semibold text-ink">
            Add Fit
          </span>
        </button>

        {state.stories
          .filter((story) => !state.blockedUserIds.includes(story.authorId))
          .map((story: OutfitStory, index: number) => {
          const creator = getUserById(story.authorId);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpenStory(index)}
              aria-label={`View ${creator.handle}'s ${story.occasion} story`}
              className="flex w-[74px] shrink-0 flex-col items-center gap-1.5 text-center"
            >
              <Avatar
                user={creator}
                size="lg"
                ringMode={story.viewed ? 'viewed' : 'unviewed'}
              />
              <span className="w-full truncate text-[11px] font-medium text-ink">
                {creator.handle.replace(/^u\//, '')}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
