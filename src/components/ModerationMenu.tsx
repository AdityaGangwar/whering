import React, { useEffect, useRef, useState } from 'react';
import { REPORT_REASONS } from '../data/mockData';
import { isThisDeviceOwnerHost, useWhering } from '../services/wheringStore';
import type { ModerationReport, ReportReason } from '../types/whering';

interface ModerationMenuProps {
  targetType: ModerationReport['targetType'];
  targetId: string;
  targetUserId: string;
  targetHandle: string;
  compact?: boolean;
}

export const ModerationMenu: React.FC<ModerationMenuProps> = ({
  targetType,
  targetId,
  targetUserId,
  targetHandle,
  compact = false,
}) => {
  const { state, blockUser, reportContent, deletePostAsOwner, deleteSuggestionAsOwner } =
    useWhering();
  const canModerateAsHost = isThisDeviceOwnerHost() && state.isOwnerMode;
  const [open, setOpen] = useState(false);
  const [reporting, setReporting] = useState(false);
  const [reportedNotice, setReportedNotice] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const isMe = targetUserId === state.currentUser.id;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setOpen(false);
        setReporting(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        setReporting(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleReport = (reason: ReportReason) => {
    reportContent(targetType, targetId, targetHandle, reason);
    setReporting(false);
    setOpen(false);
    setReportedNotice(`Reported (${reason}). Rate the Fit, Not the Body.`);
  };

  const handleBlock = () => {
    blockUser(targetUserId);
    setOpen(false);
  };

  return (
    <div ref={menuRef} className="relative inline-flex items-center">
      {reportedNotice && (
        <span
          role="status"
          className="mr-2 rounded bg-terracotta-tint border border-terracotta-border px-2 py-0.5 text-[10px] font-semibold text-terracotta-ink"
        >
          {reportedNotice}
        </span>
      )}

      <button
        type="button"
        onClick={() => {
          setOpen((prev) => !prev);
          setReporting(false);
        }}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Safety and moderation options for ${targetHandle}`}
        className={`inline-flex items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:text-ink hover:border-line-strong ${
          compact ? 'h-9 w-9 text-xs' : 'h-10 w-10 text-sm'
        }`}
      >
        <span aria-hidden="true" className="font-bold tracking-widest">
          •••
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1.5 z-40 w-60 rounded-xl border border-line-strong bg-card p-2 shadow-2xl space-y-1"
        >
          <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
            Rate the Fit, Not the Body
          </p>

          {!reporting ? (
            <>
              <button
                type="button"
                role="menuitem"
                onClick={() => setReporting(true)}
                className="flex w-full min-h-10 items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-ink hover:bg-surface"
              >
                <span>Report {targetType}</span>
                <span aria-hidden="true" className="text-terracotta-ink">
                  ›
                </span>
              </button>

              {!isMe && (
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleBlock}
                  className="flex w-full min-h-10 items-center rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-terracotta-ink hover:bg-terracotta-tint"
                >
                  Block {targetHandle}
                </button>
              )}
              {canModerateAsHost &&
                (targetType === 'post' || targetType === 'suggestion') && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      if (targetType === 'post') {
                        deletePostAsOwner(targetId);
                      } else {
                        deleteSuggestionAsOwner(targetId);
                      }
                      setOpen(false);
                    }}
                    className="flex w-full min-h-10 items-center rounded-lg px-2.5 py-1.5 text-left text-xs font-bold text-terracotta-ink hover:bg-terracotta-tint"
                  >
                    Remove {targetType === 'post' ? 'Post' : 'Suggestion'} (Host)
                  </button>
                )}
            </>
          ) : (
            <div className="space-y-1">
              <p className="px-2.5 py-1 text-[11px] font-semibold text-accent-ink">
                Select report reason:
              </p>
              {REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  role="menuitem"
                  onClick={() => handleReport(reason)}
                  className="flex w-full min-h-10 items-center rounded-lg px-2.5 py-1.5 text-left text-xs font-medium text-ink hover:bg-surface"
                >
                  {reason}
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
