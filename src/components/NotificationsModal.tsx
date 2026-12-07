import React, { useEffect } from 'react';
import { useWhering } from '../services/wheringStore';
import type { AppView } from '../types/whering';
import { BellIcon, CloseIcon } from './Icons';

interface NotificationsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (view: AppView, postId?: string) => void;
}

export const NotificationsModal: React.FC<NotificationsModalProps> = ({
  isOpen,
  onClose,
  onNavigate,
}) => {
  const { state, markAllNotificationsRead } = useWhering();

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="notifications-modal-title"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-md max-h-[82dvh] flex-col rounded-t-2xl sm:rounded-xl border border-line-strong bg-card text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-accent-ink">
              <BellIcon className="w-3.5 h-3.5" />
              <span>Activity Inbox</span>
            </div>
            <h2 id="notifications-modal-title" className="mt-0.5 font-display text-lg font-bold">
              Notifications ({unreadCount} unread)
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={markAllNotificationsRead}
                className="min-h-9 rounded-lg border border-aqua-border bg-aqua-tint px-2.5 py-1 text-xs font-bold text-aqua-ink"
              >
                Mark Read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {state.notifications.length === 0 ? (
            <p className="text-center text-xs text-ink-muted py-8">
              No recent outfit ranking or community notifications.
            </p>
          ) : (
            state.notifications.map((notif) => (
              <button
                key={notif.id}
                type="button"
                onClick={() => {
                  markAllNotificationsRead();
                  onClose();
                  if (notif.targetView) {
                    onNavigate(notif.targetView, notif.targetPostId);
                  }
                }}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  notif.read
                    ? 'border-line bg-surface/60'
                    : 'border-accent-border bg-accent-tint'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-ink">{notif.title}</span>
                  <span className="text-[10px] font-semibold text-ink-muted shrink-0">
                    {notif.createdAt}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-muted leading-relaxed">{notif.body}</p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
