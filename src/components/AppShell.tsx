import React, { useEffect, useState } from 'react';
import { useWhering } from '../services/wheringStore';
import type { AppView, OccasionCategory, OutfitPost } from '../types/whering';
import { Avatar } from './Avatar';
import {
  BellIcon,
  BookmarkIcon,
  CameraIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FeedIcon,
  FeedbackIcon,
  InstallAppIcon,
  MessageIcon,
  MoonIcon,
  RankingsIcon,
  SlidersIcon,
  SuggestIcon,
  SunIcon,
  UserIcon,
  WheringMark,
} from './Icons';
import { TopRankedSidebar } from './TopRankedSidebar';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface AppShellProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  onOpenCamera: () => void;
  onOpenMessages: () => void;
  onOpenNotifications: () => void;
  onOpenPreferences: () => void;
  onOpenOccasionLeaderboard: (occasion: OccasionCategory) => void;
  onSelectPost: (post: OutfitPost) => void;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  activeView,
  onChangeView,
  onOpenCamera,
  onOpenMessages,
  onOpenNotifications,
  onOpenPreferences,
  onOpenOccasionLeaderboard,
  onSelectPost,
  children,
}) => {
  const { state, toggleTheme } = useWhering();
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  const isDarkTheme = state.themeMode === 'dark';
  const isNativeAndroid =
    typeof window !== 'undefined' && Boolean(window.Capacitor?.isNativePlatform?.());

  useEffect(() => {
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute('content', isDarkTheme ? '#0A0A0A' : '#FFEBD4');
    }
  }, [isDarkTheme]);

  useEffect(() => {
    const handleBeforeInstall = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const result = await installPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  const savedCount = state.posts.filter((p) => p.savedByMe).length;
  const unreadDms = state.dmThreads.reduce((sum, t) => sum + t.unreadCount, 0);
  const unreadNotifs = state.notifications.filter((n) => !n.read).length;

  const navItems: {
    id: AppView;
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }[] = [
    { id: 'feed', label: 'Feed', icon: <FeedIcon className="w-5 h-5" /> },
    { id: 'rankings', label: 'Rankings', icon: <RankingsIcon className="w-5 h-5" /> },
    { id: 'suggestions', label: 'Need Suggestions', icon: <SuggestIcon className="w-5 h-5" /> },
    {
      id: 'saved',
      label: 'Saved',
      icon: <BookmarkIcon className="w-5 h-5" filled={activeView === 'saved'} />,
      badge: savedCount > 0 ? savedCount : undefined,
    },
    { id: 'profile', label: 'Profile', icon: <UserIcon className="w-5 h-5" /> },
  ];

  return (
    <div className="min-h-dvh bg-canvas text-ink flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <header className="md:hidden sticky top-0 z-30 flex min-h-14 pt-[env(safe-area-inset-top,0px)] items-center justify-between gap-2 border-b border-line bg-card/95 px-2.5 backdrop-blur-sm">
        <button
          type="button"
          onClick={() => onChangeView('feed')}
          className="flex items-center gap-1.5 min-h-11 min-w-11 shrink-0"
          aria-label="Whering Home"
        >
          <WheringMark className="w-7 h-7 text-ink" />
          <span className="hidden min-[430px]:inline font-display text-sm font-extrabold tracking-tight text-ink">
            WHERING
          </span>
        </button>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDarkTheme ? 'Switch to Warm Cream theme' : 'Switch to Dark theme'}
            title={isDarkTheme ? 'Warm Cream theme' : 'Dark theme'}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:border-accent-border"
          >
            {isDarkTheme ? <SunIcon className="w-4 h-4 text-accent-ink" /> : <MoonIcon className="w-4 h-4 text-accent-ink" />}
          </button>
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Activity Notifications (${unreadNotifs} unread)`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:border-accent-border"
          >
            <BellIcon className="w-4 h-4" />
            {unreadNotifs > 0 && (
              <span className="absolute top-0.5 right-0.5 rounded-full bg-terracotta px-1 text-[9px] font-extrabold text-ink-on-accent tabular-nums">
                {unreadNotifs}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => onChangeView('feedback')}
            aria-label="Ratings and Feedback"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border ${
              activeView === 'feedback'
                ? 'border-accent-border bg-accent-tint text-accent-ink'
                : 'border-line bg-surface text-ink'
            }`}
          >
            <FeedbackIcon className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onChangeView('saved')}
            aria-label={`Saved outfits (${savedCount})`}
            className={`hidden sm:inline-flex h-11 w-11 items-center justify-center rounded-lg border ${
              activeView === 'saved'
                ? 'border-accent-border bg-accent-tint text-accent-ink'
                : 'border-line bg-surface text-ink'
            }`}
          >
            <BookmarkIcon className="w-4 h-4" filled={activeView === 'saved'} />
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              aria-label="Install Whering app"
              title="Install Whering app"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-accent-border bg-accent-tint text-accent-ink"
            >
              <InstallAppIcon className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onOpenMessages}
            aria-label={`Direct Messages (${unreadDms} unread)`}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-lg border border-line bg-surface text-ink"
          >
            <MessageIcon className="w-4 h-4" />
            {unreadDms > 0 && (
              <span className="absolute top-0.5 right-0.5 rounded-full bg-accent px-1 text-[9px] font-extrabold text-ink-on-accent tabular-nums">
                {unreadDms}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={onOpenPreferences}
            aria-label={
              state.currentUser.preferences.isCurrentlyExploring
                ? 'Edit Exploring preferences and avatar'
                : 'Edit style preferences and avatar'
            }
            className={`inline-flex h-11 w-11 items-center justify-center rounded-lg border ${
              state.currentUser.preferences.isCurrentlyExploring
                ? 'border-accent-border bg-accent-tint text-accent-ink'
                : 'border-line bg-surface text-accent-ink'
            }`}
          >
            <SlidersIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Tablet & Desktop Left Side Rail */}
      <aside
        aria-label="Primary navigation"
        className={`hidden md:flex flex-col shrink-0 border-r border-line bg-card sticky top-0 h-dvh transition-[width] duration-200 ${
          railCollapsed ? 'w-[76px]' : 'w-[244px]'
        }`}
      >
        <div
          className={`flex border-b border-line ${
            railCollapsed
              ? 'flex-col items-center gap-2 py-3 px-2'
              : 'items-center justify-between px-4 h-16 gap-2'
          }`}
        >
          <button
            type="button"
            onClick={() => onChangeView('feed')}
            className="flex items-center gap-2 min-h-11 min-w-0"
            aria-label="Whering Home"
          >
            <WheringMark className="w-7 h-7 shrink-0 text-ink" />
            {!railCollapsed && (
              <span className="font-display text-sm font-extrabold tracking-tight text-ink">
                WHERING
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setRailCollapsed((prev) => !prev)}
            aria-expanded={!railCollapsed}
            aria-label={railCollapsed ? 'Expand navigation rail' : 'Collapse navigation rail'}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:text-ink"
          >
            {railCollapsed ? (
              <ChevronRightIcon className="w-4 h-4" />
            ) : (
              <ChevronLeftIcon className="w-4 h-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
          {!railCollapsed && (
            <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              Discover
            </p>
          )}
          {navItems.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeView(item.id)}
                aria-current={active ? 'page' : undefined}
                aria-label={item.label}
                title={railCollapsed ? item.label : undefined}
                className={`relative flex w-full min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-surface text-accent-ink'
                    : 'text-ink hover:bg-surface/75'
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-accent-border"
                  />
                )}
                <span className="shrink-0">{item.icon}</span>
                {!railCollapsed && <span className="flex-1 text-left truncate">{item.label}</span>}
                {!railCollapsed && item.badge !== undefined && (
                  <span className="rounded bg-aqua px-1.5 py-0.5 text-[11px] font-bold text-ink-on-accent tabular-nums">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Activity Notifications"
            title={railCollapsed ? 'Alerts' : undefined}
            className="flex w-full min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink hover:bg-surface/75"
          >
            <BellIcon className="w-5 h-5 shrink-0" />
            {!railCollapsed && <span className="flex-1 text-left">Alerts</span>}
            {!railCollapsed && unreadNotifs > 0 && (
              <span className="rounded bg-terracotta px-1.5 py-0.5 text-[11px] font-extrabold text-ink-on-accent tabular-nums">
                {unreadNotifs}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenMessages}
            aria-label="Direct Messages Inbox"
            title={railCollapsed ? 'Direct Messages' : undefined}
            className="flex w-full min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink hover:bg-surface/75"
          >
            <MessageIcon className="w-5 h-5 shrink-0" />
            {!railCollapsed && <span className="flex-1 text-left">Messages</span>}
            {!railCollapsed && unreadDms > 0 && (
              <span className="rounded bg-accent px-1.5 py-0.5 text-[11px] font-extrabold text-ink-on-accent tabular-nums">
                {unreadDms}
              </span>
            )}
          </button>

          <div className="pt-3 space-y-1.5">
            <button
              type="button"
              onClick={onOpenCamera}
              aria-label="Open upload and fit camera"
              title={railCollapsed ? 'Snap Fit Check' : undefined}
              className="flex w-full min-h-11 items-center justify-center gap-2 rounded-lg bg-accent px-3 py-2.5 text-sm font-bold text-ink-on-accent hover:bg-accent-hover transition-colors"
            >
              <CameraIcon className="w-5 h-5 shrink-0" />
              {!railCollapsed && <span>Snap Fit Check</span>}
            </button>

            {/* Feedback navigation tab placed directly below the Camera / Create button */}
            <button
              type="button"
              onClick={() => onChangeView('feedback')}
              aria-current={activeView === 'feedback' ? 'page' : undefined}
              aria-label="Feedback"
              title={railCollapsed ? 'Feedback' : undefined}
              className={`relative flex w-full min-h-11 items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
                activeView === 'feedback'
                  ? 'bg-surface text-accent-ink'
                  : 'text-ink hover:bg-surface/75'
              }`}
            >
              {activeView === 'feedback' && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-accent-border"
                />
              )}
              <FeedbackIcon className="w-5 h-5 shrink-0" />
              {!railCollapsed && <span className="flex-1 text-left">Feedback</span>}
            </button>
          </div>
        </nav>

        <div className="border-t border-line p-3 space-y-2">
          {!isNativeAndroid && (
            <a
              href="./downloads/whering-android.apk"
              download="whering-android.apk"
              aria-label="Download Whering Android APK"
              title={railCollapsed ? 'Download Android APK' : undefined}
              className="flex w-full min-h-11 items-center justify-center gap-2 rounded-lg border border-aqua-border bg-aqua-tint px-3 py-2 text-xs font-bold text-aqua-ink hover:bg-aqua hover:text-ink-on-accent transition-colors"
            >
              <InstallAppIcon className="w-4 h-4 shrink-0" />
              {!railCollapsed && <span>Download Android APK</span>}
            </a>
          )}
          {installPrompt && (
            <button
              type="button"
              onClick={handleInstallClick}
              aria-label="Install Whering app"
              title={railCollapsed ? 'Install App' : undefined}
              className="flex w-full min-h-11 items-center justify-center gap-2 rounded-lg border border-accent-border bg-accent-tint px-3 py-2 text-xs font-bold text-accent-ink hover:bg-accent hover:text-ink-on-accent transition-colors"
            >
              <InstallAppIcon className="w-4 h-4 shrink-0" />
              {!railCollapsed && <span>Install App</span>}
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDarkTheme ? 'Switch to Warm Cream theme' : 'Switch to Dark theme'}
            title={railCollapsed ? (isDarkTheme ? 'Warm Cream Theme' : 'Dark Theme') : undefined}
            className="flex w-full min-h-11 items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-left hover:border-line-strong"
          >
            {isDarkTheme ? (
              <SunIcon className="w-4 h-4 shrink-0 text-accent-ink" />
            ) : (
              <MoonIcon className="w-4 h-4 shrink-0 text-accent-ink" />
            )}
            {!railCollapsed && (
              <div className="min-w-0 flex-1 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-ink">
                  {isDarkTheme ? 'Dark Base' : 'Warm Cream'}
                </span>
                <span className="rounded bg-aqua px-1.5 py-0.5 text-[10px] font-extrabold text-ink-on-accent">
                  Switch
                </span>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenPreferences}
            aria-label="Edit avatar and style preferences"
            title={railCollapsed ? 'Avatar & Taste' : undefined}
            className="flex w-full min-h-11 items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-left hover:border-line-strong"
          >
            <SlidersIcon className="w-4 h-4 shrink-0 text-accent-ink" />
            {!railCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink">
                  {state.currentUser.preferences.isCurrentlyExploring
                    ? 'Currently Exploring'
                    : 'Avatar & Taste'}
                </p>
                <p className="truncate text-[11px] text-ink-muted">
                  {state.currentUser.preferences.exclusions.length > 0
                    ? `${state.currentUser.preferences.exclusions.length} exclusions active`
                    : 'Customize rules & DMs'}
                </p>
              </div>
            )}
          </button>

          <button
            type="button"
            onClick={() => onChangeView('profile')}
            aria-label="Open your anonymous profile"
            className="flex w-full min-h-11 items-center gap-3 rounded-lg px-2 py-1.5 text-left hover:bg-surface"
          >
            <Avatar user={state.currentUser} size="sm" />
            {!railCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-ink">
                  {state.currentUser.handle}
                </p>
                <p className="truncate text-[11px] text-ink-muted">
                  {state.currentUser.persona}
                </p>
              </div>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <main className="flex-1 min-w-0 pb-safe-nav md:pb-10">
        <div className="mx-auto flex w-full max-w-[1060px] justify-center gap-8 px-0 sm:px-4 md:px-6 pt-0 md:pt-6">
          <div className={`min-w-0 flex-1 ${activeView === 'feed' ? 'max-w-[580px]' : 'max-w-4xl'}`}>
            {children}
          </div>
          {activeView === 'feed' && (
            <TopRankedSidebar
              onOpenOccasionLeaderboard={onOpenOccasionLeaderboard}
              onSelectPost={onSelectPost}
            />
          )}
        </div>
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur-sm px-2 pb-[env(safe-area-inset-bottom,0px)]"
      >
        <div className="grid grid-cols-5 items-center h-16">
          <button
            type="button"
            onClick={() => onChangeView('feed')}
            aria-label="Feed"
            aria-current={activeView === 'feed' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-11 gap-0.5 text-[11px] font-semibold ${
              activeView === 'feed' ? 'text-accent-ink' : 'text-ink-muted'
            }`}
          >
            <FeedIcon className="w-5 h-5" />
            <span>Feed</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('rankings')}
            aria-label="Rankings"
            aria-current={activeView === 'rankings' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-11 gap-0.5 text-[11px] font-semibold ${
              activeView === 'rankings' ? 'text-accent-ink' : 'text-ink-muted'
            }`}
          >
            <RankingsIcon className="w-5 h-5" />
            <span>Rankings</span>
          </button>

          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={onOpenCamera}
              aria-label="Open fit check camera and gallery upload"
              className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent text-ink-on-accent shadow-lg hover:bg-accent-hover active:scale-95 transition-transform"
            >
              <CameraIcon className="w-6 h-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onChangeView('suggestions')}
            aria-label="Need Suggestions"
            aria-current={activeView === 'suggestions' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-11 gap-0.5 text-[11px] font-semibold ${
              activeView === 'suggestions' ? 'text-accent-ink' : 'text-ink-muted'
            }`}
          >
            <SuggestIcon className="w-5 h-5" />
            <span>Suggest</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeView('profile')}
            aria-label="Profile"
            aria-current={activeView === 'profile' ? 'page' : undefined}
            className={`flex flex-col items-center justify-center min-h-11 gap-0.5 text-[11px] font-semibold ${
              activeView === 'profile' ? 'text-accent-ink' : 'text-ink-muted'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            <span>Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
};
