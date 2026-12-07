export type ThemeMode = 'warm' | 'dark';

export type PersonaCategory =
  | 'College Student'
  | 'Office Professional'
  | 'Creative'
  | 'Streetwear Enthusiast'
  | 'Minimalist'
  | 'Athletic';

export type OccasionCategory =
  | 'College'
  | 'Office'
  | 'Couple/Date'
  | 'Casual'
  | 'Party'
  | 'Streetwear';

export type SuggestionCategory =
  | 'Hairstyles'
  | 'Eyewear / Goggles'
  | 'Wardrobe Mix & Match'
  | 'Footwear'
  | 'Accessories'
  | 'Color Matching';

export type BudgetTier =
  | 'Thrifted / Local'
  | 'Budget - Under ₹1,000'
  | 'Mid-Range'
  | 'Luxury';

export type LeaderboardWindow = 'today' | 'week' | 'all';

export type ReportReason =
  | 'Body-shaming / Harassment'
  | 'Non-outfit / Off-topic'
  | 'Spam link';

export type FeedbackTone = 'gentle' | 'strict';

export type WeatherTag =
  | 'Humid / Summer'
  | 'Rainy'
  | 'Winter Layering'
  | 'Festive / Ethnic'
  | 'AC Office';

export type ExclusionDimension = 'fit' | 'color' | 'vibe' | 'custom';

export interface ExclusionTag {
  id: string;
  dimension: ExclusionDimension;
  label: string;
  normalizedKey: string;
}

export interface AvatarConfig {
  skinTone: string;
  hairstyle: 'short-crop' | 'buzz' | 'curls' | 'bob' | 'long-wave' | 'beanie' | 'cap';
  hairColor: string;
  outfitStyle: 'hoodie' | 'blazer' | 'turtleneck' | 'tee' | 'jacket';
  outfitColor: string;
  eyewear: 'none' | 'round-frames' | 'square-shades' | 'wire-rim';
  accessory: 'none' | 'ear-stud' | 'chain' | 'scarf' | 'headphones';
  backgroundColor: string;
}

export interface StylePreferences {
  goals: string[];
  aesthetics: string[];
  isCurrentlyExploring: boolean;
  exclusions: ExclusionTag[];
  mutedKeywords?: string[];
  exclusionsPaused: boolean;
  suggestionCategories: SuggestionCategory[];
}

export interface FitProfile {
  height: string;
  buildType: string;
}

export interface UserProfile {
  id: string;
  handle: string;
  bio: string;
  persona: PersonaCategory;
  fitProfile?: FitProfile;
  followersCount: number;
  followingCount: number;
  allowDms: boolean;
  avatar: AvatarConfig;
  preferences: StylePreferences;
  isCurrentUser?: boolean;
}

export interface BuyLinkItem {
  id: string;
  slot: 'Outerwear' | 'Top' | 'Bottom' | 'Footwear' | 'Accessory';
  name: string;
  brand?: string;
  price?: string;
  budgetTier?: BudgetTier;
  url?: string;
}

export interface ColorSwatch {
  hex: string;
  name: string;
}

export interface SaveDemographics {
  totalSaves: number;
  byPersona: Record<PersonaCategory, number>;
}

export interface SavedPostSnapshot {
  postId: string;
  savedAtIso: string;
  savedAtDisplay: string;
  savedRank: number | null;
  savedOccasion: OccasionCategory;
}

export interface CommentItem {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
  createdAtIso: string;
}

export interface OutfitVariation {
  id: string;
  label: string;
  imageUrl: string;
  fallbackVisualUrl: string;
  note?: string;
}

export interface OutfitPost {
  id: string;
  authorId: string;
  occasion: OccasionCategory;
  caption: string;
  imageUrl: string;
  fallbackVisualUrl: string;
  fitTags: string[];
  colorTags: string[];
  vibeTags: string[];
  weatherTags?: WeatherTag[];
  feedbackTone?: FeedbackTone;
  pieceThreadTitle?: string;
  variations?: OutfitVariation[];
  colorSwatches: ColorSwatch[];
  fitReference?: string;
  pieces: BuyLinkItem[];
  upvotes: number;
  downvotes: number;
  userVote: 'up' | 'down' | null;
  voteShieldActive?: boolean;
  views: number;
  savedByMe: boolean;
  saveDemographics: SaveDemographics;
  comments: CommentItem[];
  createdAt: string;
  createdAtTimestamp: number;
}

export interface PollOption {
  id: string;
  label: string;
  imageUrl: string;
  fallbackVisualUrl: string;
  votes: number;
}

export interface SuggestionPost {
  id: string;
  authorId: string;
  category: SuggestionCategory;
  question: string;
  details: string;
  imageUrl: string;
  fallbackVisualUrl: string;
  optionLabels?: string[];
  pollOptions?: PollOption[];
  userPollVoteId?: string | null;
  isEmergency?: boolean;
  emergencyExpiresAt?: number;
  feedbackTone?: FeedbackTone;
  updatedFit?: {
    imageUrl: string;
    fallbackVisualUrl: string;
    note: string;
    updatedAt: string;
  };
  upvotes: number;
  downvotes: number;
  userVote: 'up' | 'down' | null;
  views: number;
  comments: CommentItem[];
  createdAt: string;
  createdAtTimestamp: number;
}

export interface OutfitStory {
  id: string;
  authorId: string;
  occasion: OccasionCategory;
  imageUrl: string;
  fallbackVisualUrl: string;
  caption: string;
  postedAgo: string;
  expiresInHours: number;
  viewed: boolean;
  linkedPostId?: string;
}

export interface DirectMessage {
  id: string;
  senderId: string;
  text: string;
  sentAt: string;
}

export interface DirectThread {
  id: string;
  participantId: string;
  messages: DirectMessage[];
  unreadCount: number;
}

export type FeedbackCategory = 'Bug / Issue' | 'Improvement' | 'Feature Request';

export type FeedbackFilter = 'All' | FeedbackCategory | 'Resolved';

export interface FeedbackItem {
  id: string;
  authorId: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title: string;
  body: string;
  category: FeedbackCategory;
  resolved: boolean;
  resolvedAt?: string;
  helpfulCount: number;
  helpfulByMe: boolean;
  replies: CommentItem[];
  createdAt: string;
  createdAtTimestamp: number;
}

export interface ModerationReport {
  id: string;
  targetType: 'post' | 'comment' | 'suggestion' | 'dm';
  targetId: string;
  targetHandle: string;
  reason: ReportReason;
  createdAtIso: string;
}

export interface SavedBoard {
  id: string;
  name: string;
  postIds: string[];
  createdAt: string;
}

export interface AppNotification {
  id: string;
  type: 'rank' | 'suggestion' | 'poll' | 'shield' | 'feedback';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  targetView?: AppView;
  targetPostId?: string;
}

export type AppView = 'feed' | 'rankings' | 'suggestions' | 'feedback' | 'saved' | 'profile';

export type FeedSortMode = 'for-you' | 'top-voted' | 'latest' | 'following';
