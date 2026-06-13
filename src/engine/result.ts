import type { UserProfile, RoundSession, Level, WorldId, KeystrokeTally, RoundOutcome } from '../types';
import { calcMetrics } from './metrics';
import { calcScore, calcStars } from './scoring';
import { checkBadges } from './badges';
import { ACHIEVEMENTS } from '../content/achievements';
import { levelForXp } from './progression';
import { WORLDS } from '../content/worlds';
import { AVATARS, isAvatarUnlocked } from '../content/avatars';

export interface BuildRoundArgs {
  profileId: string;
  level: Level;
  worldId: WorldId;
  missionName: string;
  startedAt: number;
  endedAt: number;
  outcome: RoundOutcome;
  keystrokes: KeystrokeTally;
  promptsCompleted: number;
  wordsTyped: number;
  remainingSec: number;
  bestStreak: number;
  correctKeystrokeTimestamps: number[];
  profile: UserProfile;
  history: RoundSession[];
}

export function buildRoundSession(args: BuildRoundArgs): RoundSession {
  const {
    profileId,
    level,
    worldId,
    missionName,
    startedAt,
    endedAt,
    outcome,
    keystrokes,
    promptsCompleted,
    wordsTyped,
    remainingSec,
    bestStreak,
    correctKeystrokeTimestamps,
    profile,
    history,
  } = args;

  // 1. Calculate metrics
  const metrics = calcMetrics({
    keystrokes,
    promptsCompleted,
    targetPrompts: level.targetPrompts,
    wordsTyped,
    startedAt,
    endedAt,
    correctKeystrokeTimestamps,
    currentStreak: 0, // Current streak is 0 at the end of the round
    bestStreak,
  });

  // 2. Calculate score
  const score = calcScore({
    outcome,
    promptsCompleted,
    targetPrompts: level.targetPrompts,
    metrics,
    remainingSec,
    timeLimitSec: level.timeLimitSec,
    bestStreak,
  });

  // 3. Calculate stars
  const stars = calcStars(metrics, outcome, remainingSec, level.timeLimitSec);

  // 4. Construct session shell for badge evaluation
  const sessionId = crypto.randomUUID ? crypto.randomUUID() : `sess_${Math.random().toString(36).substr(2, 9)}`;
  const session: RoundSession = {
    id: sessionId,
    profileId,
    levelId: level.id,
    worldId,
    missionName,
    startedAt,
    endedAt,
    outcome,
    keystrokes,
    promptsCompleted,
    wordsTyped,
    stars,
    score,
    metrics,
    badgesEarned: [], // Will be filled below
  };

  // 5. Check badges
  const badgesEarned = checkBadges({ profile, session, history }, ACHIEVEMENTS);
  session.badgesEarned = badgesEarned;

  return session;
}

export function applyRoundToProfile(profile: UserProfile, session: RoundSession): UserProfile {
  // Fail rounds do not add XP or stars, but do accumulate totalScore
  const isSuccess = session.outcome === 'success';
  const xpGained = isSuccess ? (WORLDS.find(w => w.id === session.worldId)?.levels.find(l => l.id === session.levelId)?.xpReward || 0) : 0;
  
  const newXp = profile.xp + xpGained;
  const newLevel = levelForXp(newXp);
  const newTotalScore = profile.totalScore + session.score.total;

  // Update best scores and stars
  const bestScores = { ...profile.bestScores };
  const starsByLevel = { ...profile.starsByLevel };

  if (isSuccess) {
    bestScores[session.levelId] = Math.max(bestScores[session.levelId] || 0, session.score.total);
    starsByLevel[session.levelId] = Math.max(starsByLevel[session.levelId] || 0, session.stars) as 0 | 1 | 2 | 3;
  }

  // Update unlocked badge ids
  const earnedBadgeIds = [...profile.earnedBadgeIds];
  for (const badgeId of session.badgesEarned) {
    if (!earnedBadgeIds.includes(badgeId)) {
      earnedBadgeIds.push(badgeId);
    }
  }

  // Check world unlocks based on level
  const unlockedWorldIds = [...profile.unlockedWorldIds];
  for (const w of WORLDS) {
    if (newLevel >= w.unlockAtLevel && !unlockedWorldIds.includes(w.id)) {
      unlockedWorldIds.push(w.id);
    }
  }

  // Check avatar unlocks based on level
  const unlockedAvatarIds = [...profile.unlockedAvatarIds];
  for (const av of AVATARS) {
    if (isAvatarUnlocked(av.id, newLevel) && !unlockedAvatarIds.includes(av.id)) {
      unlockedAvatarIds.push(av.id);
    }
  }

  return {
    ...profile,
    xp: newXp,
    level: newLevel,
    totalScore: newTotalScore,
    bestScores,
    starsByLevel,
    earnedBadgeIds,
    unlockedWorldIds,
    unlockedAvatarIds,
  };
}
