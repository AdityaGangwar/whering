import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from 'react';
import {
  INITIAL_CURRENT_USER,
  INITIAL_DM_THREADS,
  INITIAL_FEEDBACK_ITEMS,
  INITIAL_FOLLOWING_IDS,
  INITIAL_NOTIFICATIONS,
  INITIAL_POSTS,
  INITIAL_REPORTS,
  INITIAL_SAVED_BOARDS,
  INITIAL_SAVED_SNAPSHOTS,
  INITIAL_STORIES,
  INITIAL_SUGGESTIONS,
  MOCK_CREATORS,
  NO_FILTER_CAMERA_ROASTS,
} from '../data/mockData';
import type {
  AppNotification,
  AvatarConfig,
  BuyLinkItem,
  ColorSwatch,
  DirectThread,
  FeedbackCategory,
  FeedbackItem,
  FeedbackTone,
  FitProfile,
  ModerationReport,
  OccasionCategory,
  OutfitPost,
  OutfitStory,
  OutfitVariation,
  PersonaCategory,
  PollOption,
  ReportReason,
  SavedBoard,
  SavedPostSnapshot,
  StylePreferences,
  SuggestionCategory,
  SuggestionPost,
  ThemeMode,
  UserProfile,
  WeatherTag,
} from '../types/whering';
import { buildSwatchesFromTags } from '../utils/colorPalette';
import { buildLookbookSvgUri, pickColorHex } from '../utils/lookbookVisuals';
import { computeLiveOccasionRank, SUGGESTION_CATEGORIES } from '../utils/preferences';
import { computeUserStyleCred, type StyleCredResult } from '../utils/styleCred';

const STORAGE_KEY = 'whering_app_state_v7';
const LEGACY_STORAGE_KEYS = ['whering_app_state_v6'];
const SUGGESTION_FILTER_STORAGE_KEY = 'whering_suggestion_filters_v1';
const THEME_STORAGE_KEY = 'whering_theme_mode_v1';
const SYNC_CHANNEL_NAME = 'whering_sync_channel_v1';

const EXPECTED_PC_HOST_HASH = '21b97a78';

function fnv1a32Hex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function isThisDeviceOwnerHost(): boolean {
  if (typeof window === 'undefined') return false;
  if (typeof window.WheringNativeHost?.isAuthorizedHostDevice === 'function') {
    return window.WheringNativeHost.isAuthorizedHostDevice() === true;
  }
  if (window.Capacitor?.isNativePlatform?.()) {
    return false;
  }
  const host = window.location.hostname;
  const isLocal = host === 'localhost' || host === '127.0.0.1' || host === '[::1]';
  if (!isLocal) return false;
  const pcKey = import.meta.env.VITE_PC_HOST_KEY ?? '';
  return fnv1a32Hex(pcKey) === EXPECTED_PC_HOST_HASH;
}

export interface WheringState {
  themeMode: ThemeMode;
  currentUser: UserProfile;
  isOwnerMode: boolean;
  hasCompletedOnboarding: boolean;
  creators: UserProfile[];
  posts: OutfitPost[];
  savedSnapshots: Record<string, SavedPostSnapshot>;
  savedBoards: SavedBoard[];
  suggestions: SuggestionPost[];
  feedbackItems: FeedbackItem[];
  stories: OutfitStory[];
  dmThreads: DirectThread[];
  notifications: AppNotification[];
  followingIds: string[];
  blockedUserIds: string[];
  reports: ModerationReport[];
  downvoteBursts: Record<string, number[]>;
  viewedPostIds: string[];
  viewedSuggestionIds: string[];
  roastHistoryIndices: number[];
  lastRoastIndex: number | null;
}

export interface NewFeedbackPayload {
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  category: FeedbackCategory;
}

export interface NewOutfitPayload {
  imageUrl: string;
  occasion: OccasionCategory;
  caption: string;
  fitTags: string[];
  colorTags: string[];
  vibeTags: string[];
  weatherTags?: WeatherTag[];
  feedbackTone?: FeedbackTone;
  pieceThreadTitle?: string;
  variations?: OutfitVariation[];
  colorSwatches?: ColorSwatch[];
  fitReference?: string;
  pieces: BuyLinkItem[];
  alsoShareToStory: boolean;
}

export interface NewSuggestionPayload {
  category: SuggestionCategory;
  question: string;
  details: string;
  imageUrl: string;
  optionLabels?: string[];
  pollOptions?: { label: string; imageUrl: string }[];
  isEmergency?: boolean;
  feedbackTone?: FeedbackTone;
}

type WheringAction =
  | {
      type: 'UPDATE_CURRENT_USER';
      payload: {
        handle: string;
        bio: string;
        persona: PersonaCategory;
        fitProfile?: FitProfile;
        allowDms: boolean;
        avatar: AvatarConfig;
        preferences: StylePreferences;
        markOnboarded?: boolean;
      };
    }
  | { type: 'TOGGLE_ALLOW_DMS' }
  | { type: 'TOGGLE_PAUSE_EXCLUSIONS' }
  | { type: 'TOGGLE_SUGGESTION_CATEGORY'; category: SuggestionCategory }
  | { type: 'RESET_SUGGESTION_CATEGORIES' }
  | { type: 'TOGGLE_FOLLOW'; userId: string }
  | { type: 'VOTE_POST'; postId: string; direction: 'up' | 'down' }
  | { type: 'TOGGLE_SAVE_POST'; postId: string }
  | { type: 'ADD_COMMENT'; postId: string; text: string }
  | { type: 'INCREMENT_VIEW'; postId: string }
  | { type: 'VOTE_SUGGESTION'; suggestionId: string; direction: 'up' | 'down' }
  | { type: 'VOTE_POLL_OPTION'; suggestionId: string; optionId: string }
  | { type: 'ADD_SUGGESTION_COMMENT'; suggestionId: string; text: string }
  | { type: 'INCREMENT_SUGGESTION_VIEW'; suggestionId: string }
  | { type: 'PUBLISH_SUGGESTION'; payload: NewSuggestionPayload }
  | { type: 'MARK_STORY_VIEWED'; storyId: string }
  | { type: 'PUBLISH_OUTFIT'; payload: NewOutfitPayload }
  | { type: 'SEND_DM'; recipientId: string; text: string }
  | { type: 'MARK_DM_READ'; threadId: string }
  | { type: 'SUBMIT_FEEDBACK'; payload: NewFeedbackPayload }
  | { type: 'TOGGLE_FEEDBACK_HELPFUL'; feedbackId: string }
  | { type: 'ADD_FEEDBACK_REPLY'; feedbackId: string; text: string }
  | { type: 'TOGGLE_FEEDBACK_RESOLVED'; feedbackId: string }
  | { type: 'SET_OWNER_MODE'; enabled: boolean }
  | { type: 'BLOCK_USER'; userId: string }
  | { type: 'UNBLOCK_USER'; userId: string }
  | {
      type: 'REPORT_CONTENT';
      targetType: ModerationReport['targetType'];
      targetId: string;
      targetHandle: string;
      reason: ReportReason;
    }
  | { type: 'SET_THEME_MODE'; mode: ThemeMode }
  | { type: 'TOGGLE_THEME_MODE' }
  | { type: 'CREATE_SAVED_BOARD'; name: string }
  | { type: 'TOGGLE_POST_IN_BOARD'; boardId: string; postId: string }
  | { type: 'DELETE_SAVED_BOARD'; boardId: string }
  | { type: 'ATTACH_UPDATED_FIT'; suggestionId: string; imageUrl: string; note: string }
  | { type: 'MARK_ALL_NOTIFICATIONS_READ' }
  | { type: 'DISMISS_REPORT'; reportId: string }
  | { type: 'DELETE_POST_AS_OWNER'; postId: string }
  | { type: 'DELETE_SUGGESTION_AS_OWNER'; suggestionId: string }
  | {
      type: 'IMPORT_SYNC_SNAPSHOT';
      snapshot: {
        currentUser: UserProfile;
        followingIds: string[];
        blockedUserIds: string[];
        savedBoards: SavedBoard[];
        savedSnapshots: Record<string, SavedPostSnapshot>;
        themeMode?: ThemeMode;
      };
    }
  | { type: 'SYNC_EXTERNAL_STATE'; nextState: WheringState }
  | { type: 'RECORD_ROAST'; roastIndex: number }
  | { type: 'RESET_STATE' };

function loadSavedThemeMode(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    return raw === 'dark' ? 'dark' : 'warm';
  } catch {
    return 'warm';
  }
}

function loadSavedSuggestionCategories(): SuggestionCategory[] {
  try {
    const raw = localStorage.getItem(SUGGESTION_FILTER_STORAGE_KEY);
    if (!raw) return [...SUGGESTION_CATEGORIES];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [...SUGGESTION_CATEGORIES];
    const valid = parsed.filter((item): item is SuggestionCategory =>
      SUGGESTION_CATEGORIES.includes(item as SuggestionCategory)
    );
    return valid;
  } catch {
    return [...SUGGESTION_CATEGORIES];
  }
}

function createInitialState(): WheringState {
  const persistedCategories = loadSavedSuggestionCategories();
  return {
    themeMode: loadSavedThemeMode(),
    currentUser: {
      ...INITIAL_CURRENT_USER,
      preferences: {
        ...INITIAL_CURRENT_USER.preferences,
        suggestionCategories: persistedCategories,
      },
    },
    isOwnerMode: isThisDeviceOwnerHost(),
    hasCompletedOnboarding: false,
    creators: MOCK_CREATORS,
    posts: INITIAL_POSTS,
    savedSnapshots: INITIAL_SAVED_SNAPSHOTS,
    savedBoards: INITIAL_SAVED_BOARDS,
    suggestions: INITIAL_SUGGESTIONS,
    feedbackItems: INITIAL_FEEDBACK_ITEMS,
    stories: INITIAL_STORIES,
    dmThreads: INITIAL_DM_THREADS,
    notifications: INITIAL_NOTIFICATIONS,
    followingIds: INITIAL_FOLLOWING_IDS,
    blockedUserIds: [],
    reports: INITIAL_REPORTS,
    downvoteBursts: {},
    viewedPostIds: [],
    viewedSuggestionIds: [],
    roastHistoryIndices: [],
    lastRoastIndex: null,
  };
}

function loadState(): WheringState {
  const fallback = createInitialState();
  try {
    LEGACY_STORAGE_KEYS.forEach((legacyKey) => localStorage.removeItem(legacyKey));
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<WheringState>;
    if (!parsed || !parsed.currentUser || !Array.isArray(parsed.posts)) {
      return fallback;
    }
    const persistedCategories = loadSavedSuggestionCategories();
    const isHostDevice = isThisDeviceOwnerHost();
    return {
      ...fallback,
      ...parsed,
      themeMode: loadSavedThemeMode(),
      isOwnerMode: isHostDevice ? (parsed.isOwnerMode ?? true) : false,
      blockedUserIds: Array.isArray(parsed.blockedUserIds) ? parsed.blockedUserIds : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : [],
      downvoteBursts: parsed.downvoteBursts ?? {},
      currentUser: {
        ...fallback.currentUser,
        ...parsed.currentUser,
        preferences: {
          ...fallback.currentUser.preferences,
          ...parsed.currentUser.preferences,
          suggestionCategories:
            parsed.currentUser.preferences?.suggestionCategories ?? persistedCategories,
        },
      },
      savedSnapshots: parsed.savedSnapshots ?? fallback.savedSnapshots,
      savedBoards: Array.isArray(parsed.savedBoards) ? parsed.savedBoards : fallback.savedBoards,
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : fallback.suggestions,
      feedbackItems: Array.isArray(parsed.feedbackItems)
        ? parsed.feedbackItems
        : fallback.feedbackItems,
      dmThreads: Array.isArray(parsed.dmThreads) ? parsed.dmThreads : fallback.dmThreads,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
      roastHistoryIndices: Array.isArray(parsed.roastHistoryIndices)
        ? parsed.roastHistoryIndices
        : [],
      lastRoastIndex: typeof parsed.lastRoastIndex === 'number' ? parsed.lastRoastIndex : null,
    };
  } catch {
    return fallback;
  }
}

function formatSnapshotTimestamp(date: Date): string {
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

function normalizeRedditStyleHandle(raw: string, fallbackHandle: string): string {
  const cleaned = raw.trim().replace(/^@+/, '').replace(/^u\//i, '').replace(/\s+/g, '_');
  if (!cleaned) return fallbackHandle;
  return `u/${cleaned.toLowerCase()}`;
}

function wheringReducer(state: WheringState, action: WheringAction): WheringState {
  switch (action.type) {
    case 'UPDATE_CURRENT_USER': {
      const normalizedHandle = normalizeRedditStyleHandle(
        action.payload.handle,
        state.currentUser.handle
      );
      return {
        ...state,
        hasCompletedOnboarding: action.payload.markOnboarded ?? state.hasCompletedOnboarding,
        currentUser: {
          ...state.currentUser,
          handle: normalizedHandle,
          bio: action.payload.bio.trim(),
          persona: action.payload.persona,
          fitProfile: action.payload.fitProfile ?? state.currentUser.fitProfile,
          allowDms: action.payload.allowDms,
          avatar: action.payload.avatar,
          preferences: action.payload.preferences,
        },
      };
    }

    case 'TOGGLE_ALLOW_DMS': {
      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          allowDms: !state.currentUser.allowDms,
        },
      };
    }

    case 'TOGGLE_PAUSE_EXCLUSIONS': {
      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          preferences: {
            ...state.currentUser.preferences,
            exclusionsPaused: !state.currentUser.preferences.exclusionsPaused,
          },
        },
      };
    }

    case 'TOGGLE_SUGGESTION_CATEGORY': {
      const current = state.currentUser.preferences.suggestionCategories;
      const next = current.includes(action.category)
        ? current.filter((cat) => cat !== action.category)
        : [...current, action.category];

      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          preferences: {
            ...state.currentUser.preferences,
            suggestionCategories: next,
          },
        },
      };
    }

    case 'RESET_SUGGESTION_CATEGORIES': {
      return {
        ...state,
        currentUser: {
          ...state.currentUser,
          preferences: {
            ...state.currentUser.preferences,
            suggestionCategories: [...SUGGESTION_CATEGORIES],
          },
        },
      };
    }

    case 'TOGGLE_FOLLOW': {
      if (action.userId === state.currentUser.id) return state;
      const isFollowing = state.followingIds.includes(action.userId);
      const nextFollowingIds = isFollowing
        ? state.followingIds.filter((id) => id !== action.userId)
        : [...state.followingIds, action.userId];

      return {
        ...state,
        followingIds: nextFollowingIds,
        currentUser: {
          ...state.currentUser,
          followingCount: Math.max(
            0,
            state.currentUser.followingCount + (isFollowing ? -1 : 1)
          ),
        },
        creators: state.creators.map((creator) =>
          creator.id === action.userId
            ? {
                ...creator,
                followersCount: Math.max(
                  0,
                  creator.followersCount + (isFollowing ? -1 : 1)
                ),
              }
            : creator
        ),
      };
    }

    case 'VOTE_POST': {
      const now = Date.now();
      const target = state.posts.find((p) => p.id === action.postId);
      if (!target) return state;

      // Downvote-Brigade Shield: freeze new downvotes if already protected or burst detected
      if (action.direction === 'down' && target.userVote !== 'down') {
        if (target.voteShieldActive) {
          return state;
        }
        const recent = (state.downvoteBursts[action.postId] ?? []).filter(
          (ts) => now - ts < 20000
        );
        const nextBursts = [...recent, now];
        if (nextBursts.length >= 3) {
          const shieldNotif: AppNotification = {
            id: `notif-shield-${now}`,
            type: 'shield',
            title: 'Vote Protection Activated',
            body: `Downvote burst detected and frozen on ${target.occasion} post.`,
            createdAt: 'Just now',
            read: false,
            targetView: 'feed',
            targetPostId: target.id,
          };
          return {
            ...state,
            downvoteBursts: {
              ...state.downvoteBursts,
              [action.postId]: nextBursts,
            },
            notifications: [shieldNotif, ...state.notifications],
            posts: state.posts.map((post) =>
              post.id === action.postId ? { ...post, voteShieldActive: true } : post
            ),
          };
        }

        const updatedPosts = state.posts.map((post) => {
          if (post.id !== action.postId) return post;
          let upvotes = post.upvotes;
          if (post.userVote === 'up') upvotes = Math.max(0, upvotes - 1);
          return {
            ...post,
            upvotes,
            downvotes: post.downvotes + 1,
            userVote: 'down' as const,
          };
        });

        return {
          ...state,
          downvoteBursts: {
            ...state.downvoteBursts,
            [action.postId]: nextBursts,
          },
          posts: updatedPosts,
        };
      }

      return {
        ...state,
        posts: state.posts.map((post) => {
          if (post.id !== action.postId) return post;
          let upvotes = post.upvotes;
          let downvotes = post.downvotes;
          let nextVote: 'up' | 'down' | null = action.direction;

          if (post.userVote === action.direction) {
            nextVote = null;
            if (action.direction === 'up') upvotes = Math.max(0, upvotes - 1);
            else downvotes = Math.max(0, downvotes - 1);
          } else {
            if (post.userVote === 'up') upvotes = Math.max(0, upvotes - 1);
            if (post.userVote === 'down') downvotes = Math.max(0, downvotes - 1);
            if (action.direction === 'up') upvotes += 1;
            else downvotes += 1;
          }

          return {
            ...post,
            upvotes,
            downvotes,
            userVote: nextVote,
          };
        }),
      };
    }

    case 'TOGGLE_SAVE_POST': {
      const userPersona = state.currentUser.persona;
      const targetPost = state.posts.find((p) => p.id === action.postId);
      if (!targetPost) return state;

      const nextSaved = !targetPost.savedByMe;
      const nextSnapshots = { ...state.savedSnapshots };

      if (nextSaved) {
        const now = new Date();
        const rankAtSave = computeLiveOccasionRank(
          state.posts,
          targetPost.id,
          targetPost.occasion
        );
        nextSnapshots[targetPost.id] = {
          postId: targetPost.id,
          savedAtIso: now.toISOString(),
          savedAtDisplay: formatSnapshotTimestamp(now),
          savedRank: rankAtSave,
          savedOccasion: targetPost.occasion,
        };
      } else {
        delete nextSnapshots[targetPost.id];
      }

      return {
        ...state,
        savedSnapshots: nextSnapshots,
        posts: state.posts.map((post) => {
          if (post.id !== action.postId) return post;
          const delta = nextSaved ? 1 : -1;
          const currentPersonaCount = post.saveDemographics.byPersona[userPersona] ?? 0;
          const nextPersonaCount = Math.max(0, currentPersonaCount + delta);

          const nextByPersona = {
            ...post.saveDemographics.byPersona,
            [userPersona]: nextPersonaCount,
          };

          const nextTotal = Math.max(
            0,
            Object.values(nextByPersona).reduce((sum, val) => sum + val, 0)
          );

          return {
            ...post,
            savedByMe: nextSaved,
            saveDemographics: {
              totalSaves: nextTotal,
              byPersona: nextByPersona,
            },
          };
        }),
      };
    }

    case 'ADD_COMMENT': {
      const trimmed = action.text.trim();
      if (!trimmed) return state;
      const nowIso = new Date().toISOString();
      return {
        ...state,
        posts: state.posts.map((post) => {
          if (post.id !== action.postId) return post;
          return {
            ...post,
            comments: [
              ...post.comments,
              {
                id: `c-${Date.now()}`,
                authorId: state.currentUser.id,
                text: trimmed,
                createdAt: 'Just now',
                createdAtIso: nowIso,
              },
            ],
          };
        }),
      };
    }

    case 'INCREMENT_VIEW': {
      if (state.viewedPostIds.includes(action.postId)) return state;
      return {
        ...state,
        viewedPostIds: [...state.viewedPostIds, action.postId],
        posts: state.posts.map((post) =>
          post.id === action.postId ? { ...post, views: post.views + 1 } : post
        ),
      };
    }

    case 'VOTE_SUGGESTION': {
      return {
        ...state,
        suggestions: state.suggestions.map((item) => {
          if (item.id !== action.suggestionId) return item;
          let upvotes = item.upvotes;
          let downvotes = item.downvotes;
          let nextVote: 'up' | 'down' | null = action.direction;

          if (item.userVote === action.direction) {
            nextVote = null;
            if (action.direction === 'up') upvotes = Math.max(0, upvotes - 1);
            else downvotes = Math.max(0, downvotes - 1);
          } else {
            if (item.userVote === 'up') upvotes = Math.max(0, upvotes - 1);
            if (item.userVote === 'down') downvotes = Math.max(0, downvotes - 1);
            if (action.direction === 'up') upvotes += 1;
            else downvotes += 1;
          }

          return { ...item, upvotes, downvotes, userVote: nextVote };
        }),
      };
    }

    case 'VOTE_POLL_OPTION': {
      return {
        ...state,
        suggestions: state.suggestions.map((item) => {
          if (item.id !== action.suggestionId || !item.pollOptions) return item;
          const prevOptionId = item.userPollVoteId;
          if (prevOptionId === action.optionId) return item;

          const updatedOptions = item.pollOptions.map((opt) => {
            if (opt.id === prevOptionId) {
              return { ...opt, votes: Math.max(0, opt.votes - 1) };
            }
            if (opt.id === action.optionId) {
              return { ...opt, votes: opt.votes + 1 };
            }
            return opt;
          });

          return {
            ...item,
            pollOptions: updatedOptions,
            userPollVoteId: action.optionId,
          };
        }),
      };
    }

    case 'ADD_SUGGESTION_COMMENT': {
      const trimmed = action.text.trim();
      if (!trimmed) return state;
      const nowIso = new Date().toISOString();
      return {
        ...state,
        suggestions: state.suggestions.map((item) => {
          if (item.id !== action.suggestionId) return item;
          return {
            ...item,
            comments: [
              ...item.comments,
              {
                id: `sc-${Date.now()}`,
                authorId: state.currentUser.id,
                text: trimmed,
                createdAt: 'Just now',
                createdAtIso: nowIso,
              },
            ],
          };
        }),
      };
    }

    case 'INCREMENT_SUGGESTION_VIEW': {
      if (state.viewedSuggestionIds.includes(action.suggestionId)) return state;
      return {
        ...state,
        viewedSuggestionIds: [...state.viewedSuggestionIds, action.suggestionId],
        suggestions: state.suggestions.map((item) =>
          item.id === action.suggestionId ? { ...item, views: item.views + 1 } : item
        ),
      };
    }

    case 'PUBLISH_SUGGESTION': {
      const now = Date.now();
      const id = `sug-user-${now}`;
      const fallbackVisualUrl = buildLookbookSvgUri({
        id: 'ASK',
        occasion: action.payload.category,
        primaryHex: '#27272A',
        secondaryHex: '#52525B',
        accentHex: '#E99C5B',
        fitLabel: 'Advice Check',
        pieces: [{ name: action.payload.category }],
      });

      const builtPollOptions: PollOption[] | undefined =
        action.payload.pollOptions && action.payload.pollOptions.length >= 2
          ? action.payload.pollOptions.map((opt, idx) => ({
              id: `${id}-opt-${idx}`,
              label: opt.label.trim() || `Option ${String.fromCharCode(65 + idx)}`,
              imageUrl: opt.imageUrl || fallbackVisualUrl,
              fallbackVisualUrl,
              votes: 0,
            }))
          : undefined;

      const newSuggestion: SuggestionPost = {
        id,
        authorId: state.currentUser.id,
        category: action.payload.category,
        question: action.payload.question.trim(),
        details: action.payload.details.trim(),
        imageUrl:
          builtPollOptions?.[0]?.imageUrl || action.payload.imageUrl || fallbackVisualUrl,
        fallbackVisualUrl,
        optionLabels:
          action.payload.optionLabels && action.payload.optionLabels.length > 0
            ? action.payload.optionLabels
            : undefined,
        pollOptions: builtPollOptions,
        userPollVoteId: null,
        isEmergency: Boolean(action.payload.isEmergency),
        emergencyExpiresAt: action.payload.isEmergency ? now + 30 * 60 * 1000 : undefined,
        feedbackTone: action.payload.feedbackTone ?? 'gentle',
        upvotes: 1,
        downvotes: 0,
        userVote: 'up',
        views: 1,
        comments: [],
        createdAt: 'Just now',
        createdAtTimestamp: now,
      };

      return {
        ...state,
        suggestions: [newSuggestion, ...state.suggestions],
      };
    }

    case 'MARK_STORY_VIEWED': {
      return {
        ...state,
        stories: state.stories.map((story) =>
          story.id === action.storyId ? { ...story, viewed: true } : story
        ),
      };
    }

    case 'PUBLISH_OUTFIT': {
      const now = Date.now();
      const postId = `post-user-${now}`;
      const [primaryHex, secondaryHex] = pickColorHex(action.payload.colorTags);
      const fallbackVisualUrl = buildLookbookSvgUri({
        id: 'YOU',
        occasion: action.payload.occasion,
        primaryHex,
        secondaryHex,
        accentHex: '#E99C5B',
        fitLabel: action.payload.fitTags[0] ?? 'Authentic Fit',
        pieces: action.payload.pieces,
      });

      const newPost: OutfitPost = {
        id: postId,
        authorId: state.currentUser.id,
        occasion: action.payload.occasion,
        caption: action.payload.caption.trim() || 'Raw fit check straight from the camera.',
        imageUrl: action.payload.imageUrl,
        fallbackVisualUrl,
        fitTags: action.payload.fitTags.length > 0 ? action.payload.fitTags : ['Relaxed'],
        colorTags: action.payload.colorTags.length > 0 ? action.payload.colorTags : ['Black'],
        vibeTags: action.payload.vibeTags.length > 0 ? action.payload.vibeTags : ['Authentic'],
        weatherTags: action.payload.weatherTags,
        feedbackTone: action.payload.feedbackTone ?? 'gentle',
        pieceThreadTitle: action.payload.pieceThreadTitle?.trim() || undefined,
        variations: action.payload.variations,
        colorSwatches:
          action.payload.colorSwatches && action.payload.colorSwatches.length > 0
            ? action.payload.colorSwatches
            : buildSwatchesFromTags(action.payload.colorTags),
        fitReference: action.payload.fitReference?.trim() || undefined,
        pieces: action.payload.pieces,
        upvotes: 1,
        downvotes: 0,
        userVote: 'up',
        views: 1,
        savedByMe: false,
        saveDemographics: {
          totalSaves: 0,
          byPersona: {
            'College Student': 0,
            'Office Professional': 0,
            Creative: 0,
            'Streetwear Enthusiast': 0,
            Minimalist: 0,
            Athletic: 0,
          },
        },
        comments: [],
        createdAt: 'Just now',
        createdAtTimestamp: now,
      };

      const nextStories = action.payload.alsoShareToStory
        ? [
            {
              id: `story-user-${now}`,
              authorId: state.currentUser.id,
              occasion: action.payload.occasion,
              imageUrl: action.payload.imageUrl,
              fallbackVisualUrl,
              caption: newPost.caption,
              postedAgo: 'Just now',
              expiresInHours: 24,
              viewed: false,
              linkedPostId: postId,
            },
            ...state.stories,
          ]
        : state.stories;

      return {
        ...state,
        posts: [newPost, ...state.posts],
        stories: nextStories,
      };
    }

    case 'SEND_DM': {
      const trimmed = action.text.trim();
      if (!trimmed || action.recipientId === state.currentUser.id) return state;

      const recipient = state.creators.find((c) => c.id === action.recipientId);
      if (recipient && !recipient.allowDms) return state;

      const existing = state.dmThreads.find((t) => t.participantId === action.recipientId);
      const newMsg = {
        id: `dm-${Date.now()}`,
        senderId: state.currentUser.id,
        text: trimmed,
        sentAt: 'Just now',
      };

      if (existing) {
        return {
          ...state,
          dmThreads: state.dmThreads.map((thread) =>
            thread.id === existing.id
              ? { ...thread, messages: [...thread.messages, newMsg], unreadCount: 0 }
              : thread
          ),
        };
      }

      return {
        ...state,
        dmThreads: [
          {
            id: `dm-thread-${action.recipientId}`,
            participantId: action.recipientId,
            unreadCount: 0,
            messages: [newMsg],
          },
          ...state.dmThreads,
        ],
      };
    }

    case 'MARK_DM_READ': {
      return {
        ...state,
        dmThreads: state.dmThreads.map((thread) =>
          thread.id === action.threadId ? { ...thread, unreadCount: 0 } : thread
        ),
      };
    }

    case 'SUBMIT_FEEDBACK': {
      const now = Date.now();
      const newFeedback: FeedbackItem = {
        id: `fb-${now}`,
        authorId: state.currentUser.id,
        rating: action.payload.rating,
        title: action.payload.title.trim(),
        body: action.payload.body.trim(),
        category: action.payload.category,
        resolved: false,
        helpfulCount: 0,
        helpfulByMe: false,
        replies: [],
        createdAt: 'Just now',
        createdAtTimestamp: now,
      };
      return {
        ...state,
        feedbackItems: [newFeedback, ...state.feedbackItems],
      };
    }

    case 'TOGGLE_FEEDBACK_HELPFUL': {
      return {
        ...state,
        feedbackItems: state.feedbackItems.map((item) => {
          if (item.id !== action.feedbackId) return item;
          const nextHelpful = !item.helpfulByMe;
          return {
            ...item,
            helpfulByMe: nextHelpful,
            helpfulCount: Math.max(0, item.helpfulCount + (nextHelpful ? 1 : -1)),
          };
        }),
      };
    }

    case 'ADD_FEEDBACK_REPLY': {
      const trimmed = action.text.trim();
      if (!trimmed) return state;
      const nowIso = new Date().toISOString();
      return {
        ...state,
        feedbackItems: state.feedbackItems.map((item) =>
          item.id === action.feedbackId
            ? {
                ...item,
                replies: [
                  ...item.replies,
                  {
                    id: `fbr-${Date.now()}`,
                    authorId: state.currentUser.id,
                    text: trimmed,
                    createdAt: 'Just now',
                    createdAtIso: nowIso,
                  },
                ],
              }
            : item
        ),
      };
    }

    case 'TOGGLE_FEEDBACK_RESOLVED': {
      if (!isThisDeviceOwnerHost() || !state.isOwnerMode) return state;
      const todayLabel = new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
      return {
        ...state,
        feedbackItems: state.feedbackItems.map((item) =>
          item.id === action.feedbackId
            ? {
                ...item,
                resolved: !item.resolved,
                resolvedAt: !item.resolved ? todayLabel : undefined,
              }
            : item
        ),
      };
    }

    case 'SET_OWNER_MODE': {
      if (!isThisDeviceOwnerHost()) {
        return {
          ...state,
          isOwnerMode: false,
        };
      }
      return {
        ...state,
        isOwnerMode: action.enabled,
      };
    }

    case 'BLOCK_USER': {
      if (action.userId === state.currentUser.id) return state;
      if (state.blockedUserIds.includes(action.userId)) return state;
      return {
        ...state,
        blockedUserIds: [...state.blockedUserIds, action.userId],
        followingIds: state.followingIds.filter((id) => id !== action.userId),
      };
    }

    case 'UNBLOCK_USER': {
      return {
        ...state,
        blockedUserIds: state.blockedUserIds.filter((id) => id !== action.userId),
      };
    }

    case 'REPORT_CONTENT': {
      const report: ModerationReport = {
        id: `rep-${Date.now()}`,
        targetType: action.targetType,
        targetId: action.targetId,
        targetHandle: action.targetHandle,
        reason: action.reason,
        createdAtIso: new Date().toISOString(),
      };
      return {
        ...state,
        reports: [report, ...state.reports],
      };
    }

    case 'SET_THEME_MODE': {
      return {
        ...state,
        themeMode: action.mode,
      };
    }

    case 'TOGGLE_THEME_MODE': {
      return {
        ...state,
        themeMode: state.themeMode === 'warm' ? 'dark' : 'warm',
      };
    }

    case 'CREATE_SAVED_BOARD': {
      const cleanName = action.name.trim();
      if (!cleanName) return state;
      const exists = state.savedBoards.some(
        (b) => b.name.toLowerCase() === cleanName.toLowerCase()
      );
      if (exists) return state;
      const newBoard: SavedBoard = {
        id: `board-${Date.now()}`,
        name: cleanName,
        postIds: [],
        createdAt: 'Just now',
      };
      return {
        ...state,
        savedBoards: [newBoard, ...state.savedBoards],
      };
    }

    case 'TOGGLE_POST_IN_BOARD': {
      const targetPost = state.posts.find((p) => p.id === action.postId);
      if (!targetPost) return state;
      return {
        ...state,
        savedBoards: state.savedBoards.map((board) => {
          if (board.id !== action.boardId) return board;
          const has = board.postIds.includes(action.postId);
          return {
            ...board,
            postIds: has
              ? board.postIds.filter((id) => id !== action.postId)
              : [...board.postIds, action.postId],
          };
        }),
      };
    }

    case 'DELETE_SAVED_BOARD': {
      return {
        ...state,
        savedBoards: state.savedBoards.filter((b) => b.id !== action.boardId),
      };
    }

    case 'ATTACH_UPDATED_FIT': {
      const note = action.note.trim() || 'Updated silhouette after community feedback.';
      const targetSug = state.suggestions.find((s) => s.id === action.suggestionId);
      if (!targetSug) return state;

      const updateNotif: AppNotification = {
        id: `notif-upd-${Date.now()}`,
        type: 'suggestion',
        title: 'Before / After Follow-Up Added',
        body: `${state.currentUser.handle} posted an updated fit for "${targetSug.question.slice(0, 48)}..."`,
        createdAt: 'Just now',
        read: false,
        targetView: 'suggestions',
      };

      return {
        ...state,
        notifications: [updateNotif, ...state.notifications],
        suggestions: state.suggestions.map((sug) =>
          sug.id === action.suggestionId
            ? {
                ...sug,
                updatedFit: {
                  imageUrl: action.imageUrl,
                  fallbackVisualUrl: sug.fallbackVisualUrl,
                  note,
                  updatedAt: 'Just now',
                },
              }
            : sug
        ),
      };
    }

    case 'MARK_ALL_NOTIFICATIONS_READ': {
      return {
        ...state,
        notifications: state.notifications.map((n) => ({ ...n, read: true })),
      };
    }

    case 'DISMISS_REPORT': {
      if (!isThisDeviceOwnerHost() || !state.isOwnerMode) return state;
      return {
        ...state,
        reports: state.reports.filter((r) => r.id !== action.reportId),
      };
    }

    case 'DELETE_POST_AS_OWNER': {
      if (!isThisDeviceOwnerHost() || !state.isOwnerMode) return state;
      const nextSnapshots = { ...state.savedSnapshots };
      delete nextSnapshots[action.postId];
      return {
        ...state,
        posts: state.posts.filter((p) => p.id !== action.postId),
        savedSnapshots: nextSnapshots,
        savedBoards: state.savedBoards.map((board) => ({
          ...board,
          postIds: board.postIds.filter((id) => id !== action.postId),
        })),
        reports: state.reports.filter((r) => r.targetId !== action.postId),
      };
    }

    case 'DELETE_SUGGESTION_AS_OWNER': {
      if (!isThisDeviceOwnerHost() || !state.isOwnerMode) return state;
      return {
        ...state,
        suggestions: state.suggestions.filter((s) => s.id !== action.suggestionId),
        reports: state.reports.filter((r) => r.targetId !== action.suggestionId),
      };
    }

    case 'IMPORT_SYNC_SNAPSHOT': {
      const snap = action.snapshot;
      return {
        ...state,
        themeMode: snap.themeMode ?? state.themeMode,
        hasCompletedOnboarding: true,
        currentUser: {
          ...state.currentUser,
          ...snap.currentUser,
          preferences: {
            ...state.currentUser.preferences,
            ...snap.currentUser.preferences,
          },
        },
        followingIds: Array.isArray(snap.followingIds)
          ? snap.followingIds
          : state.followingIds,
        blockedUserIds: Array.isArray(snap.blockedUserIds)
          ? snap.blockedUserIds
          : state.blockedUserIds,
        savedBoards: Array.isArray(snap.savedBoards) ? snap.savedBoards : state.savedBoards,
        savedSnapshots: snap.savedSnapshots ?? state.savedSnapshots,
      };
    }

    case 'SYNC_EXTERNAL_STATE': {
      return {
        ...action.nextState,
        isOwnerMode: isThisDeviceOwnerHost() ? action.nextState.isOwnerMode : false,
      };
    }

    case 'RECORD_ROAST': {
      const nextHistory = state.roastHistoryIndices.includes(action.roastIndex)
        ? state.roastHistoryIndices
        : [...state.roastHistoryIndices, action.roastIndex];

      const shouldResetCycle = nextHistory.length >= NO_FILTER_CAMERA_ROASTS.length;

      return {
        ...state,
        roastHistoryIndices: shouldResetCycle ? [action.roastIndex] : nextHistory,
        lastRoastIndex: action.roastIndex,
      };
    }

    case 'RESET_STATE': {
      localStorage.removeItem(SUGGESTION_FILTER_STORAGE_KEY);
      return createInitialState();
    }

    default:
      return state;
  }
}

interface WheringContextValue {
  state: WheringState;
  getUserById: (userId: string) => UserProfile;
  isFollowing: (userId: string) => boolean;
  updateCurrentUser: (payload: {
    handle: string;
    bio: string;
    persona: PersonaCategory;
    fitProfile?: FitProfile;
    allowDms: boolean;
    avatar: AvatarConfig;
    preferences: StylePreferences;
    markOnboarded?: boolean;
  }) => void;
  toggleAllowDms: () => void;
  togglePauseExclusions: () => void;
  toggleSuggestionCategory: (category: SuggestionCategory) => void;
  resetSuggestionCategories: () => void;
  toggleFollow: (userId: string) => void;
  votePost: (postId: string, direction: 'up' | 'down') => void;
  toggleSavePost: (postId: string) => void;
  addComment: (postId: string, text: string) => void;
  incrementView: (postId: string) => void;
  voteSuggestion: (suggestionId: string, direction: 'up' | 'down') => void;
  votePollOption: (suggestionId: string, optionId: string) => void;
  addSuggestionComment: (suggestionId: string, text: string) => void;
  incrementSuggestionView: (suggestionId: string) => void;
  publishSuggestion: (payload: NewSuggestionPayload) => void;
  markStoryViewed: (storyId: string) => void;
  publishOutfit: (payload: NewOutfitPayload) => void;
  sendDirectMessage: (recipientId: string, text: string) => void;
  markThreadRead: (threadId: string) => void;
  submitFeedback: (payload: NewFeedbackPayload) => void;
  toggleFeedbackHelpful: (feedbackId: string) => void;
  addFeedbackReply: (feedbackId: string, text: string) => void;
  toggleFeedbackResolved: (feedbackId: string) => void;
  setOwnerMode: (enabled: boolean) => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  createSavedBoard: (name: string) => void;
  togglePostInBoard: (boardId: string, postId: string) => void;
  deleteSavedBoard: (boardId: string) => void;
  attachUpdatedFit: (suggestionId: string, imageUrl: string, note: string) => void;
  markAllNotificationsRead: () => void;
  dismissReport: (reportId: string) => void;
  deletePostAsOwner: (postId: string) => void;
  deleteSuggestionAsOwner: (suggestionId: string) => void;
  exportSyncCode: () => string;
  importSyncCode: (code: string) => { ok: boolean; message: string };
  blockUser: (userId: string) => void;
  unblockUser: (userId: string) => void;
  reportContent: (
    targetType: ModerationReport['targetType'],
    targetId: string,
    targetHandle: string,
    reason: ReportReason
  ) => void;
  getStyleCred: (userId: string) => StyleCredResult;
  triggerCameraRoast: () => string;
  resetAppData: () => void;
}

const WheringContext = createContext<WheringContextValue | null>(null);

export const WheringProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(wheringReducer, undefined, loadState);
  const suppressBroadcastRef = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    const ch = new BroadcastChannel(SYNC_CHANNEL_NAME);
    channelRef.current = ch;
    ch.onmessage = (event) => {
      if (event.data && event.data.type === 'WHERING_STATE_SYNC' && event.data.state) {
        suppressBroadcastRef.current = true;
        dispatch({ type: 'SYNC_EXTERNAL_STATE', nextState: event.data.state as WheringState });
      }
    };
    return () => {
      ch.close();
      channelRef.current = null;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.themeMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, state.themeMode);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      localStorage.setItem(
        SUGGESTION_FILTER_STORAGE_KEY,
        JSON.stringify(state.currentUser.preferences.suggestionCategories)
      );
    } catch {
      // Ignore quota errors in private browsing
    }

    if (suppressBroadcastRef.current) {
      suppressBroadcastRef.current = false;
      return;
    }
    try {
      channelRef.current?.postMessage({ type: 'WHERING_STATE_SYNC', state });
    } catch {
      // Ignore BroadcastChannel serialization errors
    }
  }, [state]);

  const userMap = useMemo(() => {
    const map = new Map<string, UserProfile>();
    map.set(state.currentUser.id, state.currentUser);
    state.creators.forEach((creator) => map.set(creator.id, creator));
    return map;
  }, [state.currentUser, state.creators]);

  const getUserById = useCallback(
    (userId: string): UserProfile => userMap.get(userId) ?? state.currentUser,
    [userMap, state.currentUser]
  );

  const isFollowing = useCallback(
    (userId: string) => state.followingIds.includes(userId),
    [state.followingIds]
  );

  const updateCurrentUser = useCallback(
    (payload: {
      handle: string;
      bio: string;
      persona: PersonaCategory;
      fitProfile?: FitProfile;
      allowDms: boolean;
      avatar: AvatarConfig;
      preferences: StylePreferences;
      markOnboarded?: boolean;
    }) => {
      dispatch({ type: 'UPDATE_CURRENT_USER', payload });
    },
    []
  );

  const toggleAllowDms = useCallback(() => dispatch({ type: 'TOGGLE_ALLOW_DMS' }), []);
  const togglePauseExclusions = useCallback(
    () => dispatch({ type: 'TOGGLE_PAUSE_EXCLUSIONS' }),
    []
  );
  const toggleSuggestionCategory = useCallback(
    (category: SuggestionCategory) => dispatch({ type: 'TOGGLE_SUGGESTION_CATEGORY', category }),
    []
  );
  const resetSuggestionCategories = useCallback(
    () => dispatch({ type: 'RESET_SUGGESTION_CATEGORIES' }),
    []
  );
  const toggleFollow = useCallback((userId: string) => dispatch({ type: 'TOGGLE_FOLLOW', userId }), []);
  const votePost = useCallback(
    (postId: string, direction: 'up' | 'down') => dispatch({ type: 'VOTE_POST', postId, direction }),
    []
  );
  const toggleSavePost = useCallback(
    (postId: string) => dispatch({ type: 'TOGGLE_SAVE_POST', postId }),
    []
  );
  const addComment = useCallback(
    (postId: string, text: string) => dispatch({ type: 'ADD_COMMENT', postId, text }),
    []
  );
  const incrementView = useCallback(
    (postId: string) => dispatch({ type: 'INCREMENT_VIEW', postId }),
    []
  );
  const voteSuggestion = useCallback(
    (suggestionId: string, direction: 'up' | 'down') =>
      dispatch({ type: 'VOTE_SUGGESTION', suggestionId, direction }),
    []
  );
  const votePollOption = useCallback(
    (suggestionId: string, optionId: string) =>
      dispatch({ type: 'VOTE_POLL_OPTION', suggestionId, optionId }),
    []
  );
  const addSuggestionComment = useCallback(
    (suggestionId: string, text: string) =>
      dispatch({ type: 'ADD_SUGGESTION_COMMENT', suggestionId, text }),
    []
  );
  const incrementSuggestionView = useCallback(
    (suggestionId: string) => dispatch({ type: 'INCREMENT_SUGGESTION_VIEW', suggestionId }),
    []
  );
  const publishSuggestion = useCallback(
    (payload: NewSuggestionPayload) => dispatch({ type: 'PUBLISH_SUGGESTION', payload }),
    []
  );
  const markStoryViewed = useCallback(
    (storyId: string) => dispatch({ type: 'MARK_STORY_VIEWED', storyId }),
    []
  );
  const publishOutfit = useCallback(
    (payload: NewOutfitPayload) => dispatch({ type: 'PUBLISH_OUTFIT', payload }),
    []
  );
  const sendDirectMessage = useCallback(
    (recipientId: string, text: string) => dispatch({ type: 'SEND_DM', recipientId, text }),
    []
  );
  const markThreadRead = useCallback(
    (threadId: string) => dispatch({ type: 'MARK_DM_READ', threadId }),
    []
  );
  const submitFeedback = useCallback(
    (payload: NewFeedbackPayload) => dispatch({ type: 'SUBMIT_FEEDBACK', payload }),
    []
  );
  const toggleFeedbackHelpful = useCallback(
    (feedbackId: string) => dispatch({ type: 'TOGGLE_FEEDBACK_HELPFUL', feedbackId }),
    []
  );
  const addFeedbackReply = useCallback(
    (feedbackId: string, text: string) =>
      dispatch({ type: 'ADD_FEEDBACK_REPLY', feedbackId, text }),
    []
  );
  const toggleFeedbackResolved = useCallback(
    (feedbackId: string) => dispatch({ type: 'TOGGLE_FEEDBACK_RESOLVED', feedbackId }),
    []
  );
  const setOwnerMode = useCallback(
    (enabled: boolean) => dispatch({ type: 'SET_OWNER_MODE', enabled }),
    []
  );
  const setThemeMode = useCallback(
    (mode: ThemeMode) => dispatch({ type: 'SET_THEME_MODE', mode }),
    []
  );
  const toggleTheme = useCallback(() => dispatch({ type: 'TOGGLE_THEME_MODE' }), []);
  const createSavedBoard = useCallback(
    (name: string) => dispatch({ type: 'CREATE_SAVED_BOARD', name }),
    []
  );
  const togglePostInBoard = useCallback(
    (boardId: string, postId: string) => dispatch({ type: 'TOGGLE_POST_IN_BOARD', boardId, postId }),
    []
  );
  const deleteSavedBoard = useCallback(
    (boardId: string) => dispatch({ type: 'DELETE_SAVED_BOARD', boardId }),
    []
  );
  const attachUpdatedFit = useCallback(
    (suggestionId: string, imageUrl: string, note: string) =>
      dispatch({ type: 'ATTACH_UPDATED_FIT', suggestionId, imageUrl, note }),
    []
  );
  const markAllNotificationsRead = useCallback(
    () => dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' }),
    []
  );
  const dismissReport = useCallback(
    (reportId: string) => dispatch({ type: 'DISMISS_REPORT', reportId }),
    []
  );
  const deletePostAsOwner = useCallback(
    (postId: string) => dispatch({ type: 'DELETE_POST_AS_OWNER', postId }),
    []
  );
  const deleteSuggestionAsOwner = useCallback(
    (suggestionId: string) =>
      dispatch({ type: 'DELETE_SUGGESTION_AS_OWNER', suggestionId }),
    []
  );
  const exportSyncCode = useCallback((): string => {
    const snapshot = {
      currentUser: state.currentUser,
      followingIds: state.followingIds,
      blockedUserIds: state.blockedUserIds,
      savedBoards: state.savedBoards,
      savedSnapshots: state.savedSnapshots,
      themeMode: state.themeMode,
    };
    const json = JSON.stringify(snapshot);
    const bytes = new TextEncoder().encode(json);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return `WHERING-SYNC-V1:${btoa(binary)}`;
  }, [
    state.currentUser,
    state.followingIds,
    state.blockedUserIds,
    state.savedBoards,
    state.savedSnapshots,
    state.themeMode,
  ]);
  const importSyncCode = useCallback((code: string): { ok: boolean; message: string } => {
    try {
      const cleaned = code.trim().replace(/^WHERING-SYNC-V1:/i, '');
      const binary = atob(cleaned);
      const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
      const json = new TextDecoder().decode(bytes);
      const parsed = JSON.parse(json) as {
        currentUser?: UserProfile;
        followingIds?: string[];
        blockedUserIds?: string[];
        savedBoards?: SavedBoard[];
        savedSnapshots?: Record<string, SavedPostSnapshot>;
        themeMode?: ThemeMode;
      };
      if (!parsed || !parsed.currentUser || !parsed.currentUser.handle) {
        return { ok: false, message: 'Invalid Whering sync passphrase format.' };
      }
      dispatch({
        type: 'IMPORT_SYNC_SNAPSHOT',
        snapshot: {
          currentUser: parsed.currentUser,
          followingIds: parsed.followingIds ?? [],
          blockedUserIds: parsed.blockedUserIds ?? [],
          savedBoards: parsed.savedBoards ?? [],
          savedSnapshots: parsed.savedSnapshots ?? {},
          themeMode: parsed.themeMode,
        },
      });
      return { ok: true, message: `Synced anonymous profile ${parsed.currentUser.handle}.` };
    } catch {
      return { ok: false, message: 'Could not decode sync passphrase. Check and try again.' };
    }
  }, []);
  const blockUser = useCallback((userId: string) => dispatch({ type: 'BLOCK_USER', userId }), []);
  const unblockUser = useCallback(
    (userId: string) => dispatch({ type: 'UNBLOCK_USER', userId }),
    []
  );
  const reportContent = useCallback(
    (
      targetType: ModerationReport['targetType'],
      targetId: string,
      targetHandle: string,
      reason: ReportReason
    ) => dispatch({ type: 'REPORT_CONTENT', targetType, targetId, targetHandle, reason }),
    []
  );

  const styleCredCache = useMemo(() => {
    const map = new Map<string, StyleCredResult>();
    map.set(
      state.currentUser.id,
      computeUserStyleCred(state.currentUser, state.posts, state.suggestions)
    );
    state.creators.forEach((creator) => {
      map.set(creator.id, computeUserStyleCred(creator, state.posts, state.suggestions));
    });
    return map;
  }, [state.currentUser, state.creators, state.posts, state.suggestions]);

  const getStyleCred = useCallback(
    (userId: string): StyleCredResult =>
      styleCredCache.get(userId) ?? { points: 0, badge: null, tone: 'lime' },
    [styleCredCache]
  );

  const triggerCameraRoast = useCallback((): string => {
    const total = NO_FILTER_CAMERA_ROASTS.length;
    const availableIndices = NO_FILTER_CAMERA_ROASTS.map((_, idx) => idx).filter(
      (idx) => idx !== state.lastRoastIndex && !state.roastHistoryIndices.includes(idx)
    );

    const pool =
      availableIndices.length > 0
        ? availableIndices
        : NO_FILTER_CAMERA_ROASTS.map((_, idx) => idx).filter(
            (idx) => idx !== state.lastRoastIndex
          );

    const pickedIndex = pool[Math.floor(Math.random() * pool.length)] ?? 0 % total;
    dispatch({ type: 'RECORD_ROAST', roastIndex: pickedIndex });
    return NO_FILTER_CAMERA_ROASTS[pickedIndex];
  }, [state.lastRoastIndex, state.roastHistoryIndices]);

  const resetAppData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    dispatch({ type: 'RESET_STATE' });
  }, []);

  const value = useMemo<WheringContextValue>(
    () => ({
      state,
      getUserById,
      isFollowing,
      updateCurrentUser,
      toggleAllowDms,
      togglePauseExclusions,
      toggleSuggestionCategory,
      resetSuggestionCategories,
      toggleFollow,
      votePost,
      toggleSavePost,
      addComment,
      incrementView,
      voteSuggestion,
      votePollOption,
      addSuggestionComment,
      incrementSuggestionView,
      publishSuggestion,
      markStoryViewed,
      publishOutfit,
      sendDirectMessage,
      markThreadRead,
      submitFeedback,
      toggleFeedbackHelpful,
      addFeedbackReply,
      toggleFeedbackResolved,
      setOwnerMode,
      setThemeMode,
      toggleTheme,
      createSavedBoard,
      togglePostInBoard,
      deleteSavedBoard,
      attachUpdatedFit,
      markAllNotificationsRead,
      dismissReport,
      deletePostAsOwner,
      deleteSuggestionAsOwner,
      exportSyncCode,
      importSyncCode,
      blockUser,
      unblockUser,
      reportContent,
      getStyleCred,
      triggerCameraRoast,
      resetAppData,
    }),
    [
      state,
      getUserById,
      isFollowing,
      updateCurrentUser,
      toggleAllowDms,
      togglePauseExclusions,
      toggleSuggestionCategory,
      resetSuggestionCategories,
      toggleFollow,
      votePost,
      toggleSavePost,
      addComment,
      incrementView,
      voteSuggestion,
      votePollOption,
      addSuggestionComment,
      incrementSuggestionView,
      publishSuggestion,
      markStoryViewed,
      publishOutfit,
      sendDirectMessage,
      markThreadRead,
      submitFeedback,
      toggleFeedbackHelpful,
      addFeedbackReply,
      toggleFeedbackResolved,
      setOwnerMode,
      setThemeMode,
      toggleTheme,
      createSavedBoard,
      togglePostInBoard,
      deleteSavedBoard,
      attachUpdatedFit,
      markAllNotificationsRead,
      dismissReport,
      deletePostAsOwner,
      deleteSuggestionAsOwner,
      exportSyncCode,
      importSyncCode,
      blockUser,
      unblockUser,
      reportContent,
      getStyleCred,
      triggerCameraRoast,
      resetAppData,
    ]
  );

  return <WheringContext.Provider value={value}>{children}</WheringContext.Provider>;
};

export function useWhering(): WheringContextValue {
  const ctx = useContext(WheringContext);
  if (!ctx) {
    throw new Error('useWhering must be used within WheringProvider');
  }
  return ctx;
}
