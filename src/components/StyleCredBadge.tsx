import React from 'react';
import { useWhering } from '../services/wheringStore';

interface StyleCredBadgeProps {
  userId: string;
  showPoints?: boolean;
}

export const StyleCredBadge: React.FC<StyleCredBadgeProps> = ({
  userId,
  showPoints = false,
}) => {
  const { getStyleCred } = useWhering();
  const cred = getStyleCred(userId);

  if (!cred.badge && !showPoints) return null;

  const toneClass =
    cred.tone === 'lime'
      ? 'border-accent-border/70 bg-accent-tint text-accent-ink'
      : cred.tone === 'cobalt'
        ? 'border-aqua-border bg-aqua-tint text-aqua-ink'
        : 'border-terracotta-border/70 bg-terracotta-tint text-terracotta-ink';

  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {cred.badge && (
        <span
          className={`inline-flex items-center rounded border px-1.5 py-0.5 text-[10px] font-bold tracking-tight ${toneClass}`}
        >
          {cred.badge}
        </span>
      )}
      {showPoints && (
        <span className="rounded border border-line bg-surface px-2 py-0.5 text-[11px] font-bold text-ink tabular-nums">
          {cred.points.toLocaleString()} Style Cred
        </span>
      )}
    </span>
  );
};
