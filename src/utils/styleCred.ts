import type { OutfitPost, SuggestionPost, UserProfile } from '../types/whering';

export interface StyleCredResult {
  points: number;
  badge: string | null;
  tone: 'lime' | 'cobalt' | 'coral';
}

export function computeUserStyleCred(
  user: UserProfile,
  posts: OutfitPost[],
  suggestions: SuggestionPost[]
): StyleCredResult {
  const userPosts = posts.filter((p) => p.authorId === user.id);
  const postCred = userPosts.reduce(
    (sum, p) => sum + Math.max(0, p.upvotes - p.downvotes) + p.saveDemographics.totalSaves * 2,
    0
  );

  let adviceRepliesCount = 0;
  for (const sug of suggestions) {
    for (const comment of sug.comments) {
      if (comment.authorId === user.id) {
        adviceRepliesCount += 1;
      }
    }
  }

  // Also count constructive comments on outfit posts
  let outfitRepliesCount = 0;
  for (const post of posts) {
    for (const comment of post.comments) {
      if (comment.authorId === user.id) {
        outfitRepliesCount += 1;
      }
    }
  }

  const points = postCred + adviceRepliesCount * 120 + outfitRepliesCount * 40;

  // Determine highest earned badge
  if (user.persona === 'College Student' && postCred >= 1200) {
    return { points, badge: 'Top College Stylist', tone: 'lime' };
  }
  if (adviceRepliesCount >= 2 || (outfitRepliesCount >= 3 && points >= 1000)) {
    return { points, badge: 'Trusted Advisor', tone: 'cobalt' };
  }
  if (points >= 2500) {
    return { points, badge: 'Trendsetter', tone: 'lime' };
  }
  if (points >= 600) {
    return { points, badge: 'Fit Veteran', tone: 'coral' };
  }

  return { points, badge: null, tone: 'lime' };
}
