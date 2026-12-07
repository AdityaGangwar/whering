import React, { useEffect, useState } from 'react';
import { AppShell } from './components/AppShell';
import { BuyLinksModal } from './components/BuyLinksModal';
import { CameraModal } from './components/CameraModal';
import { CommentsModal } from './components/CommentsModal';
import { DirectMessagesModal } from './components/DirectMessagesModal';
import { FeedbackHubView } from './components/FeedbackHubView';
import { FeedView } from './components/FeedView';
import { NeedSuggestionsView } from './components/NeedSuggestionsView';
import { NotificationsModal } from './components/NotificationsModal';
import { OnboardingModal } from './components/OnboardingModal';
import { PostDetailModal } from './components/PostDetailModal';
import { ProfileView } from './components/ProfileView';
import { RankingsHub } from './components/RankingsHub';
import { SaveDemographicsModal } from './components/SaveDemographicsModal';
import { SavedView } from './components/SavedView';
import { StoryViewerModal } from './components/StoryViewerModal';
import { useWhering, WheringProvider } from './services/wheringStore';
import type { AppView, OccasionCategory, OutfitPost } from './types/whering';

const WheringAppContent: React.FC = () => {
  const { state } = useWhering();

  const [activeView, setActiveView] = useState<AppView>('feed');
  const [rankingOccasion, setRankingOccasion] = useState<OccasionCategory | null>(null);
  const [profileUserId, setProfileUserId] = useState<string>(state.currentUser.id);
  const [activeColorFilter, setActiveColorFilter] = useState<string | null>(null);

  // Modals & Drawers
  const [isOnboardingOpen, setIsOnboardingOpen] = useState<boolean>(
    !state.hasCompletedOnboarding
  );
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isMessagesOpen, setIsMessagesOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [dmRecipientId, setDmRecipientId] = useState<string | null>(null);

  const [activeStoryIndex, setActiveStoryIndex] = useState<number | null>(null);
  const [detailPost, setDetailPost] = useState<OutfitPost | null>(null);
  const [commentsPost, setCommentsPost] = useState<OutfitPost | null>(null);
  const [demographicsPost, setDemographicsPost] = useState<OutfitPost | null>(null);
  const [buyLinksPost, setBuyLinksPost] = useState<OutfitPost | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [activeView, rankingOccasion, profileUserId]);

  const handleOpenUserProfile = (userId: string) => {
    setProfileUserId(userId);
    setActiveView('profile');
  };

  const handleOpenOccasionLeaderboard = (occasion: OccasionCategory) => {
    setRankingOccasion(occasion);
    setActiveView('rankings');
  };

  const handleChangeView = (view: AppView) => {
    if (view === 'profile') {
      setProfileUserId(state.currentUser.id);
    }
    if (view === 'rankings' && activeView === 'rankings') {
      setRankingOccasion(null);
    }
    setActiveView(view);
  };

  const handleMessageUser = (userId: string) => {
    setDmRecipientId(userId);
    setIsMessagesOpen(true);
  };

  return (
    <>
      <AppShell
        activeView={activeView}
        onChangeView={handleChangeView}
        onOpenCamera={() => setIsCameraOpen(true)}
        onOpenMessages={() => {
          setDmRecipientId(null);
          setIsMessagesOpen(true);
        }}
        onOpenNotifications={() => setIsNotificationsOpen(true)}
        onOpenPreferences={() => setIsOnboardingOpen(true)}
        onOpenOccasionLeaderboard={handleOpenOccasionLeaderboard}
        onSelectPost={(post) => setDetailPost(post)}
      >
        {!state.hasCompletedOnboarding && activeView === 'feed' && (
          <div className="mx-3 sm:mx-0 mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-accent-border bg-accent-tint px-4 py-3">
            <div>
              <p className="text-xs font-bold text-accent-ink">Complete Your Anonymous Setup</p>
              <p className="text-xs text-ink">
                Pick your u/ handle, build your custom avatar, or enable Currently Exploring.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsOnboardingOpen(true)}
              className="min-h-10 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-bold text-ink-on-accent hover:bg-accent-hover"
            >
              Personalize Profile
            </button>
          </div>
        )}

        {activeView === 'feed' && (
          <FeedView
            activeColorFilter={activeColorFilter}
            onChangeColorFilter={setActiveColorFilter}
            onOpenStory={(idx) => setActiveStoryIndex(idx)}
            onOpenCamera={() => setIsCameraOpen(true)}
            onOpenPreferences={() => setIsOnboardingOpen(true)}
            onOpenDetail={(post) => setDetailPost(post)}
            onOpenComments={(post) => setCommentsPost(post)}
            onOpenDemographics={(post) => setDemographicsPost(post)}
            onOpenBuyLinks={(post) => setBuyLinksPost(post)}
            onOpenUserProfile={handleOpenUserProfile}
          />
        )}

        {activeView === 'rankings' && (
          <RankingsHub
            selectedOccasion={rankingOccasion}
            onSelectOccasion={setRankingOccasion}
            onOpenDetail={(post) => setDetailPost(post)}
            onOpenComments={(post) => setCommentsPost(post)}
            onOpenDemographics={(post) => setDemographicsPost(post)}
            onOpenBuyLinks={(post) => setBuyLinksPost(post)}
            onOpenUserProfile={handleOpenUserProfile}
          />
        )}

        {activeView === 'suggestions' && (
          <NeedSuggestionsView onOpenUserProfile={handleOpenUserProfile} />
        )}

        {activeView === 'feedback' && (
          <FeedbackHubView onOpenUserProfile={handleOpenUserProfile} />
        )}

        {activeView === 'saved' && (
          <SavedView
            onBrowseFeed={() => setActiveView('feed')}
            onOpenDetail={(post) => setDetailPost(post)}
            onOpenDemographics={(post) => setDemographicsPost(post)}
            onOpenBuyLinks={(post) => setBuyLinksPost(post)}
            onOpenUserProfile={handleOpenUserProfile}
          />
        )}

        {activeView === 'profile' && (
          <ProfileView
            key={profileUserId}
            userId={profileUserId}
            onBackToOwnProfile={() => setProfileUserId(state.currentUser.id)}
            onOpenPreferences={() => setIsOnboardingOpen(true)}
            onOpenCamera={() => setIsCameraOpen(true)}
            onOpenDetail={(post) => setDetailPost(post)}
            onOpenUserProfile={handleOpenUserProfile}
            onMessageUser={handleMessageUser}
          />
        )}
      </AppShell>

      {isOnboardingOpen && (
        <OnboardingModal
          isOpen={isOnboardingOpen}
          isEditingExisting={state.hasCompletedOnboarding}
          onClose={() => setIsOnboardingOpen(false)}
        />
      )}

      {isCameraOpen && (
        <CameraModal
          isOpen={isCameraOpen}
          onClose={() => setIsCameraOpen(false)}
          onPublished={() => setActiveView('feed')}
        />
      )}

      {isMessagesOpen && (
        <DirectMessagesModal
          key={dmRecipientId ?? 'inbox'}
          isOpen={isMessagesOpen}
          initialRecipientId={dmRecipientId}
          onClose={() => setIsMessagesOpen(false)}
          onOpenUserProfile={handleOpenUserProfile}
        />
      )}

      <StoryViewerModal
        key={activeStoryIndex ?? 'story-closed'}
        storyIndex={activeStoryIndex}
        onClose={() => setActiveStoryIndex(null)}
        onChangeIndex={(nextIdx) => setActiveStoryIndex(nextIdx)}
        onInspectLinkedPost={(post) => setDetailPost(post)}
        onOpenUserProfile={handleOpenUserProfile}
      />

      <PostDetailModal
        key={detailPost?.id ?? 'detail-closed'}
        post={detailPost}
        onClose={() => setDetailPost(null)}
        onOpenDemographics={(post) => setDemographicsPost(post)}
        onOpenComments={(post) => setCommentsPost(post)}
        onOpenUserProfile={handleOpenUserProfile}
        onFilterBySwatch={(colorName) => {
          setActiveColorFilter(colorName);
          setActiveView('feed');
        }}
      />

      {commentsPost && (
        <CommentsModal
          key={commentsPost.id}
          post={commentsPost}
          onClose={() => setCommentsPost(null)}
          onOpenUserProfile={handleOpenUserProfile}
        />
      )}

      <SaveDemographicsModal
        post={demographicsPost}
        onClose={() => setDemographicsPost(null)}
      />

      <BuyLinksModal
        post={buyLinksPost}
        onClose={() => setBuyLinksPost(null)}
      />

      <NotificationsModal
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
        onNavigate={(view, postId) => {
          setActiveView(view);
          if (postId) {
            const found = state.posts.find((p) => p.id === postId);
            if (found) setDetailPost(found);
          }
        }}
      />
    </>
  );
};

export function App() {
  return (
    <WheringProvider>
      <WheringAppContent />
    </WheringProvider>
  );
}

export default App;
