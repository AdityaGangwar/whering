import React, { useEffect, useState } from 'react';
import { useWhering } from '../services/wheringStore';
import { Avatar } from './Avatar';
import { ChevronLeftIcon, CloseIcon } from './Icons';
import { ModerationMenu } from './ModerationMenu';

interface DirectMessagesModalProps {
  isOpen: boolean;
  initialRecipientId: string | null;
  onClose: () => void;
  onOpenUserProfile: (userId: string) => void;
}

export const DirectMessagesModal: React.FC<DirectMessagesModalProps> = ({
  isOpen,
  initialRecipientId,
  onClose,
  onOpenUserProfile,
}) => {
  const { state, getUserById, sendDirectMessage, markThreadRead, toggleAllowDms } = useWhering();
  const [selectedUserId, setSelectedUserId] = useState<string | null>(
    initialRecipientId ?? state.dmThreads[0]?.participantId ?? null
  );
  const [draft, setDraft] = useState('');
  const [showNewChatPicker, setShowNewChatPicker] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const activeThread = selectedUserId
    ? state.dmThreads.find((t) => t.participantId === selectedUserId)
    : undefined;
  const activeParticipant = selectedUserId ? getUserById(selectedUserId) : null;

  const handleSelectThread = (participantId: string, threadId?: string) => {
    setSelectedUserId(participantId);
    setShowNewChatPicker(false);
    if (threadId) {
      markThreadRead(threadId);
    }
  };

  const handleSend = (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedUserId || !draft.trim()) return;
    sendDirectMessage(selectedUserId, draft);
    setDraft('');
  };

  const visibleThreads = state.dmThreads.filter(
    (t) => !state.blockedUserIds.includes(t.participantId)
  );
  const dmCapableCreators = state.creators.filter(
    (c) => c.allowDms && !state.blockedUserIds.includes(c.id)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-scrim p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dm-inbox-title"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-3xl h-[86dvh] sm:h-[78dvh] flex-col overflow-hidden rounded-t-2xl sm:rounded-xl border border-line-strong bg-card text-ink"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="flex items-center gap-3">
            {selectedUserId && (
              <button
                type="button"
                onClick={() => setSelectedUserId(null)}
                aria-label="Back to DM list"
                className="sm:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>
            )}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-accent-ink">
                Anonymous Direct Messages
              </p>
              <h2 id="dm-inbox-title" className="font-display text-lg font-bold">
                Inbox
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleAllowDms}
              aria-pressed={!state.currentUser.allowDms}
              className={`min-h-10 rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                state.currentUser.allowDms
                  ? 'border-line bg-surface text-ink'
                  : 'border-terracotta-border bg-terracotta-tint text-terracotta-ink'
              }`}
            >
              {state.currentUser.allowDms ? 'DMs: Open' : 'DMs: Disabled'}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close direct messages"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-surface"
            >
              <CloseIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 min-h-0">
          {/* Thread List */}
          <div
            className={`${
              selectedUserId ? 'hidden sm:flex' : 'flex'
            } w-full sm:w-72 shrink-0 flex-col border-r border-line bg-card`}
          >
            <div className="p-3 border-b border-line">
              <button
                type="button"
                onClick={() => setShowNewChatPicker((prev) => !prev)}
                className="w-full min-h-10 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
              >
                {showNewChatPicker ? 'Back to Threads' : '+ New Message'}
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-line">
              {showNewChatPicker ? (
                dmCapableCreators.map((creator) => (
                  <button
                    key={creator.id}
                    type="button"
                    onClick={() => handleSelectThread(creator.id)}
                    className="flex w-full items-center gap-3 p-3 text-left hover:bg-surface"
                  >
                    <Avatar user={creator} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-bold text-ink">
                        {creator.handle}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">{creator.persona}</p>
                    </div>
                  </button>
                ))
              ) : visibleThreads.length === 0 ? (
                <div className="p-6 text-center text-xs text-ink-muted">
                  No conversations yet. Tap + New Message to ask a creator about sizing or fit.
                </div>
              ) : (
                visibleThreads.map((thread) => {
                  const participant = getUserById(thread.participantId);
                  const lastMsg = thread.messages[thread.messages.length - 1];
                  const active = selectedUserId === participant.id;
                  return (
                    <button
                      key={thread.id}
                      type="button"
                      onClick={() => handleSelectThread(participant.id, thread.id)}
                      className={`flex w-full items-center gap-3 p-3 text-left transition-colors ${
                        active ? 'bg-surface' : 'hover:bg-surface/60'
                      }`}
                    >
                      <Avatar user={participant} size="md" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <p className="truncate text-xs font-bold text-ink">
                            {participant.handle}
                          </p>
                          {thread.unreadCount > 0 && (
                            <span className="rounded bg-accent px-1.5 py-0.5 text-[10px] font-extrabold text-ink-on-accent tabular-nums">
                              {thread.unreadCount}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[11px] text-ink-muted mt-0.5">
                          {lastMsg ? lastMsg.text : 'Start chatting'}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Active Chat Pane */}
          <div
            className={`${
              selectedUserId ? 'flex' : 'hidden sm:flex'
            } flex-1 flex-col min-w-0 bg-canvas`}
          >
            {!activeParticipant ? (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
                <p className="font-display text-base font-bold text-ink">
                  Select a conversation
                </p>
                <p className="mt-1 text-xs text-ink-muted max-w-xs">
                  Message anonymous style creators about garment sizing, tailoring, or outfit links.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between gap-2 border-b border-line bg-card px-4 py-3">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenUserProfile(activeParticipant.id);
                    }}
                    className="flex items-center gap-2.5 text-left min-w-0"
                  >
                    <Avatar user={activeParticipant} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate text-xs font-bold text-ink hover:text-accent-ink">
                        {activeParticipant.handle}
                      </p>
                      <p className="truncate text-[11px] text-ink-muted">
                        {activeParticipant.persona}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2">
                    {!activeParticipant.allowDms && (
                      <span className="rounded bg-terracotta px-2 py-0.5 text-[11px] font-bold text-ink-on-accent">
                        DMs Disabled
                      </span>
                    )}
                    <ModerationMenu
                      targetType="dm"
                      targetId={activeThread?.id ?? activeParticipant.id}
                      targetUserId={activeParticipant.id}
                      targetHandle={activeParticipant.handle}
                      compact
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {(activeThread?.messages ?? []).length === 0 ? (
                    <p className="text-center text-xs text-ink-muted py-8">
                      No messages yet with {activeParticipant.handle}. Ask about fit or sizing below.
                    </p>
                  ) : (
                    activeThread?.messages.map((msg) => {
                      const fromMe = msg.senderId === state.currentUser.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${fromMe ? 'items-end' : 'items-start'}`}
                        >
                          <div
                            className={`max-w-[82%] rounded-xl px-3.5 py-2.5 text-xs leading-relaxed ${
                              fromMe
                                ? 'bg-accent text-ink-on-accent font-medium'
                                : 'border border-line bg-card text-ink'
                            }`}
                          >
                            {msg.text}
                          </div>
                          <span className="mt-1 text-[10px] text-ink-muted">{msg.sentAt}</span>
                        </div>
                      );
                    })
                  )}
                </div>

                {activeParticipant.allowDms ? (
                  <form
                    onSubmit={handleSend}
                    className="border-t border-line bg-card p-3 flex gap-2"
                  >
                    <label htmlFor="dm-message-input" className="sr-only">
                      Write a direct message
                    </label>
                    <input
                      id="dm-message-input"
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={`Message ${activeParticipant.handle}...`}
                      className="flex-1 min-h-11 rounded-lg border border-line bg-surface px-3.5 text-sm text-ink placeholder:text-ink-muted"
                    />
                    <button
                      type="submit"
                      className="min-h-11 rounded-lg bg-accent px-4 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
                    >
                      Send
                    </button>
                  </form>
                ) : (
                  <div className="border-t border-line bg-surface p-3.5 text-center text-xs text-ink-muted">
                    {activeParticipant.handle} has disabled Direct Messages in their privacy
                    settings.
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
