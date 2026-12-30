import type { UserProfile, Level, StoryWorld } from '../types';

export function levelForXp(xp: number): number {
  let level = 1;
  while (true) {
    const nextL = level + 1;
    const threshold = (100 * nextL * (nextL - 1)) / 2;
    if (xp < threshold) {
      return level;
    }
    level++;
    // Failsafe to prevent infinite loop
    if (level > 100) return 100;
  }
}

export function xpToNextLevel(xp: number): { current: number; needed: number; pct: number } {
  const currentL = levelForXp(xp);
  const currentThreshold = (100 * currentL * (currentL - 1)) / 2;
  const nextL = currentL + 1;
  const nextThreshold = (100 * nextL * (nextL - 1)) / 2;

  const range = nextThreshold - currentThreshold;
  const currentProgress = xp - currentThreshold;
  const needed = nextThreshold - xp;
  const pct = Math.min(Math.max((currentProgress / range) * 100, 0), 100);

  return {
    current: currentProgress,
    needed,
    pct,
  };
}

export function isWorldUnlocked(profile: UserProfile, world: StoryWorld): boolean {
  return profile.level >= world.unlockAtLevel || profile.unlockedWorldIds.includes(world.id);
}

export function isLevelUnlocked(profile: UserProfile, level: Level, world: StoryWorld): boolean {
  if (!isWorldUnlocked(profile, world)) return false;
  if (level.index === 1) return true;

  // Find the previous level in the same world
  const prevLevelId = `${world.id}-${level.index - 1}`;
  const prevStars = profile.starsByLevel[prevLevelId] || 0;
  return prevStars >= 1;
}

export function nextLevel(world: StoryWorld, currentLevelId: string): Level | null {
  const idx = world.levels.findIndex(l => l.id === currentLevelId);
  if (idx === -1 || idx === world.levels.length - 1) return null;
  return world.levels[idx + 1];
}

/**
 * Finds the next level in the current world, or the first level of the next unlocked world.
 */
export function nextPlayableLevel(
  worlds: StoryWorld[],
  currentWorld: StoryWorld,
  currentLevelId: string,
  profile: UserProfile
): Level | null {
  const inWorld = nextLevel(currentWorld, currentLevelId);
  if (inWorld) return inWorld;

  const worldIdx = worlds.findIndex((w) => w.id === currentWorld.id);
  if (worldIdx === -1) return null;

  for (let i = worldIdx + 1; i < worlds.length; i++) {
    const candidateWorld = worlds[i];
    if (isWorldUnlocked(profile, candidateWorld) && candidateWorld.levels.length > 0) {
      return candidateWorld.levels[0];
    }
  }

  return null;
}
