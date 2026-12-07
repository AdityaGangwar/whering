import type {
  ExclusionTag,
  FeedbackCategory,
  OccasionCategory,
  OutfitPost,
  PersonaCategory,
  SaveDemographics,
  StylePreferences,
  SuggestionCategory,
  UserProfile,
  WeatherTag,
} from '../types/whering';

export const WEATHER_TAGS: WeatherTag[] = [
  'Humid / Summer',
  'Rainy',
  'Winter Layering',
  'Festive / Ethnic',
  'AC Office',
];

export const PERSONA_CATEGORIES: PersonaCategory[] = [
  'College Student',
  'Office Professional',
  'Creative',
  'Streetwear Enthusiast',
  'Minimalist',
  'Athletic',
];

export const SUGGESTION_CATEGORIES: SuggestionCategory[] = [
  'Hairstyles',
  'Eyewear / Goggles',
  'Wardrobe Mix & Match',
  'Footwear',
  'Accessories',
  'Color Matching',
];

export interface DemographicSlice {
  persona: PersonaCategory;
  count: number;
  percentage: number;
}

export function normalizeExclusionKey(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function doesPostMatchExclusions(
  post: OutfitPost,
  exclusions: ExclusionTag[],
  exclusionsPaused: boolean
): boolean {
  if (exclusionsPaused || exclusions.length === 0) {
    return false;
  }

  const searchableTokens = [
    ...post.fitTags,
    ...post.colorTags,
    ...post.vibeTags,
    post.caption,
    ...post.pieces.map((piece) => `${piece.name} ${piece.brand ?? ''}`),
  ]
    .join(' ')
    .toLowerCase();

  return exclusions.some((rule) => {
    const key = rule.normalizedKey;
    if (!key) return false;
    const stripped = key.replace(/^no\s+/, '').trim();
    if (!stripped) return false;

    const variants = [stripped];
    if (stripped.endsWith(' fits')) {
      variants.push(stripped.replace(/\s+fits$/, ''));
    }
    if (stripped.endsWith(' fit')) {
      variants.push(stripped.replace(/\s+fit$/, ''));
    }
    if (stripped.endsWith(' color')) {
      variants.push(stripped.replace(/\s+color$/, ''));
    }

    return variants.some((token) => searchableTokens.includes(token));
  });
}

export function scorePostForUser(post: OutfitPost, preferences: StylePreferences): number {
  const netVotes = post.upvotes - post.downvotes;
  let affinityBoost = 0;

  if (!preferences.isCurrentlyExploring) {
    const postSignals = [...post.vibeTags, ...post.fitTags, post.occasion]
      .join(' ')
      .toLowerCase();

    for (const aesthetic of preferences.aesthetics) {
      if (postSignals.includes(aesthetic.toLowerCase())) {
        affinityBoost += 45;
      }
    }
    for (const goal of preferences.goals) {
      if (postSignals.includes(goal.toLowerCase().split(' ')[0])) {
        affinityBoost += 25;
      }
    }
  }

  return netVotes + affinityBoost + post.saveDemographics.totalSaves * 0.5;
}

export function computeDemographicBreakdown(demographics: SaveDemographics): DemographicSlice[] {
  const total = Math.max(
    1,
    Object.values(demographics.byPersona).reduce((sum, count) => sum + count, 0)
  );

  return PERSONA_CATEGORIES.map((persona) => {
    const count = demographics.byPersona[persona] ?? 0;
    return {
      persona,
      count,
      percentage: Math.round((count / total) * 100),
    };
  })
    .filter((item) => item.count > 0)
    .sort((a, b) => b.percentage - a.percentage || b.count - a.count);
}

export function getNetScore(post: Pick<OutfitPost, 'upvotes' | 'downvotes'>): number {
  return post.upvotes - post.downvotes;
}

export function doesTextMatchMutedKeywords(
  searchableText: string,
  mutedKeywords?: string[]
): boolean {
  if (!mutedKeywords || mutedKeywords.length === 0) return false;
  const hay = searchableText.toLowerCase();
  return mutedKeywords.some((kw) => {
    const clean = kw.trim().toLowerCase();
    return clean.length > 0 && hay.includes(clean);
  });
}

export function isFitTwinMatch(
  userProfile: Pick<UserProfile, 'fitProfile' | 'persona'>,
  postFitReference?: string,
  authorPersona?: PersonaCategory
): boolean {
  if (userProfile.fitProfile && postFitReference) {
    const ref = postFitReference.toLowerCase();
    const h = userProfile.fitProfile.height.trim().toLowerCase();
    const b = userProfile.fitProfile.buildType.trim().toLowerCase().split(' ')[0];
    if ((h && ref.includes(h)) || (b && ref.includes(b))) {
      return true;
    }
  }
  return Boolean(authorPersona && authorPersona === userProfile.persona);
}

export function getTotalVotes(post: Pick<OutfitPost, 'upvotes' | 'downvotes'>): number {
  return post.upvotes + post.downvotes;
}

export function computeLiveOccasionRank(
  posts: OutfitPost[],
  postId: string,
  occasion: OccasionCategory
): number | null {
  const ranked = posts
    .filter((item) => item.occasion === occasion)
    .slice()
    .sort((a, b) => getNetScore(b) - getNetScore(a) || b.upvotes - a.upvotes)
    .slice(0, 20);

  const index = ranked.findIndex((item) => item.id === postId);
  return index === -1 ? null : index + 1;
}

export function categorizeFeedbackText(title: string, body: string): FeedbackCategory {
  const combined = `${title} ${body}`.toLowerCase();

  const bugKeywords = [
    'bug',
    'crash',
    'error',
    'broken',
    'freeze',
    'glitch',
    'fail',
    'issue',
    'not working',
    'stuck',
    'overlap',
    'clip',
    '404',
  ];
  if (bugKeywords.some((kw) => combined.includes(kw))) {
    return 'Bug / Issue';
  }

  const featureKeywords = [
    'add',
    'feature',
    'request',
    'wish',
    'support',
    'would love',
    'please build',
    'allow us',
    'new tab',
    'dark mode',
    'export',
    'bookmark',
  ];
  if (featureKeywords.some((kw) => combined.includes(kw))) {
    return 'Feature Request';
  }

  return 'Improvement';
}
