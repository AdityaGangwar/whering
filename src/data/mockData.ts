import type {
  AppNotification,
  BudgetTier,
  DirectThread,
  FeedbackItem,
  ModerationReport,
  OccasionCategory,
  OutfitPost,
  OutfitStory,
  ReportReason,
  SavedBoard,
  SavedPostSnapshot,
  SuggestionPost,
  UserProfile,
} from '../types/whering';
import { SUGGESTION_CATEGORIES } from '../utils/preferences';

export const BUDGET_TIERS: BudgetTier[] = [
  'Thrifted / Local',
  'Budget - Under ₹1,000',
  'Mid-Range',
  'Luxury',
];

export const REPORT_REASONS: ReportReason[] = [
  'Body-shaming / Harassment',
  'Non-outfit / Off-topic',
  'Spam link',
];

export const OCCASIONS: OccasionCategory[] = [
  'College',
  'Office',
  'Couple/Date',
  'Casual',
  'Party',
  'Streetwear',
];

export const OCCASION_SUBTITLES: Record<OccasionCategory, string> = {
  College: 'Campus rotations, lecture layers, and library comfort.',
  Office: 'Sharp tailoring, smart casual layers, and desk-to-dinner.',
  'Couple/Date': 'Evening silhouettes, warm textures, and intentional pairs.',
  Casual: 'Weekend coffee runs, relaxed denim, and easy staples.',
  Party: 'After-hours textures, statement outerwear, and sharp footwear.',
  Streetwear: 'Heavyweight fleece, technical shells, and archival sneakers.',
};

export const OUTFIT_GOAL_OPTIONS = [
  'Daily campus rotation',
  'Sharp office smart-casual',
  'Date night inspiration',
  'Weekend effortless layering',
  'Statement night-out looks',
  'Technical streetwear silhouettes',
  'Capsule wardrobe staples',
];

export const AESTHETIC_OPTIONS = [
  'Quiet Minimal',
  'Boxy Streetwear',
  'Smart Tailored',
  'Vintage Workwear',
  'Monochrome',
  'Soft Preppy',
  'Gorpcore',
  'Relaxed Editorial',
];

export const EXCLUSION_PRESETS: {
  dimension: 'fit' | 'color' | 'vibe';
  label: string;
}[] = [
  { dimension: 'fit', label: 'No baggy fits' },
  { dimension: 'fit', label: 'No slim fit' },
  { dimension: 'fit', label: 'No cropped tops' },
  { dimension: 'fit', label: 'No oversized blazers' },
  { dimension: 'color', label: 'No green color' },
  { dimension: 'color', label: 'No neon tones' },
  { dimension: 'color', label: 'No all-black' },
  { dimension: 'color', label: 'No beige/tan' },
  { dimension: 'vibe', label: 'No distressed denim' },
  { dimension: 'vibe', label: 'No formal suits' },
  { dimension: 'vibe', label: 'No athleisure' },
];

export const NO_FILTER_CAMERA_ROASTS: string[] = [
  'Be Real. The outfit speaks for itself.',
  'No filters found. Just own the fit.',
  'Confidence is the only preset here.',
  'Wrong app for golden-hour blur. Show the actual fabric.',
  'If the fit needs a color grade, swap the jacket instead.',
  'Zero presets loaded. Good tailoring needs zero editing.',
  'Camera lens clean, ego checked. Post the raw fit.',
  'No beauty smoothers here. Creases and texture stay in.',
  'We deleted the LUTs so your silhouette can do the talking.',
  'Lighting check passed. Filter request denied.',
  'Keep it honest. Nobody wears a vintage grain filter in person.',
  'Real drape, real colors, zero AI skin blur.',
  'Your mirror does not have a sepia toggle. Neither do we.',
  'Raw pixels only. Let the proportions take the votes.',
  'Presets are for food pics. Snap the outfit as it sits.',
  'Authentication check: 100% real fabric, 0% saturation slider.',
  'Looking for warmth +15? Step closer to a window instead.',
  'No sparkle overlays. Just sharp cuffs and honest feedback.',
];

export const INITIAL_CURRENT_USER: UserProfile = {
  id: 'user-me',
  handle: 'u/anonymous',
  bio: '',
  persona: 'College Student',
  followersCount: 0,
  followingCount: 0,
  allowDms: true,
  isCurrentUser: true,
  avatar: {
    skinTone: '#E0AC8B',
    hairstyle: 'short-crop',
    hairColor: '#141414',
    outfitStyle: 'hoodie',
    outfitColor: '#18181B',
    eyewear: 'round-frames',
    accessory: 'chain',
    backgroundColor: '#D56741',
  },
  preferences: {
    goals: ['Daily campus rotation'],
    aesthetics: ['Quiet Minimal'],
    isCurrentlyExploring: false,
    exclusions: [],
    mutedKeywords: [],
    exclusionsPaused: false,
    suggestionCategories: [...SUGGESTION_CATEGORIES],
  },
};

export const MOCK_CREATORS: UserProfile[] = [];

export const INITIAL_POSTS: OutfitPost[] = [];

export const INITIAL_SAVED_SNAPSHOTS: Record<string, SavedPostSnapshot> = {};

export const INITIAL_SUGGESTIONS: SuggestionPost[] = [];

export const INITIAL_STORIES: OutfitStory[] = [];

export const INITIAL_DM_THREADS: DirectThread[] = [];

export const INITIAL_FOLLOWING_IDS: string[] = [];

export const INITIAL_FEEDBACK_ITEMS: FeedbackItem[] = [];

export const INITIAL_SAVED_BOARDS: SavedBoard[] = [];

export const INITIAL_NOTIFICATIONS: AppNotification[] = [];

export const INITIAL_REPORTS: ModerationReport[] = [];
