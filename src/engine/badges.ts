import type { Achievement, BadgeContext } from '../types';

export function checkBadges(ctx: BadgeContext, allAchievements: Achievement[]): string[] {
  const newlyEarned: string[] = [];
  const alreadyEarned = new Set(ctx.profile.earnedBadgeIds);

  for (const ach of allAchievements) {
    if (alreadyEarned.has(ach.id)) {
      continue;
    }

    try {
      const unlocked = ach.unlockRule(ctx);
      if (unlocked) {
        newlyEarned.push(ach.id);
      }
    } catch (e) {
      console.error(`Error checking unlock rule for badge: ${ach.id}`, e);
    }
  }

  return newlyEarned;
}
