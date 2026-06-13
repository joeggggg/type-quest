import { describe, it, expect } from 'vitest';
import { calcMetrics, safeDiv } from '../metrics';
import { calcScore, calcStars } from '../scoring';
import { levelForXp, xpToNextLevel, isWorldUnlocked, isLevelUnlocked, nextLevel } from '../progression';
import { validateInput, normalizeChar, isPunctuation } from '../validation';
import { checkBadges } from '../badges';
import { Achievement, UserProfile, RoundSession, Level, StoryWorld } from '../../types';

describe('metrics.ts', () => {
  it('should handle zero keystrokes without divide-by-zero errors (TC-M01)', () => {
    const metrics = calcMetrics({
      keystrokes: { total: 0, correct: 0, incorrect: 0 },
      promptsCompleted: 0,
      targetPrompts: 5,
      wordsTyped: 0,
      startedAt: 1000,
      endedAt: 2000,
      correctKeystrokeTimestamps: [],
      currentStreak: 0,
      bestStreak: 0,
    });

    expect(metrics.hitRate).toBe(0);
    expect(metrics.incorrectRate).toBe(0);
    expect(metrics.accuracy).toBe(0);
    expect(metrics.typingPower).toBe(0);
    expect(metrics.avgResponseMs).toBe(0);
  });

  it('should compute metrics correctly for typical sessions (TC-M02 / TC-M03)', () => {
    const metrics = calcMetrics({
      keystrokes: { total: 10, correct: 8, incorrect: 2 },
      promptsCompleted: 3,
      targetPrompts: 5,
      wordsTyped: 4,
      startedAt: 0,
      endedAt: 12000, // 12 seconds = 0.2 minutes
      correctKeystrokeTimestamps: [1000, 3000, 4000, 6000, 7000, 9000, 10000, 11000],
      currentStreak: 4,
      bestStreak: 6,
    });

    expect(metrics.hitRate).toBe(80);
    expect(metrics.incorrectRate).toBe(20);
    expect(metrics.accuracy).toBe(80);
    expect(metrics.completionRate).toBe(60);
    expect(metrics.typingPower).toBe(20); // 4 words / 0.2 minutes = 20 WPM
    // Gaps: 2s, 1s, 2s, 1s, 2s, 1s, 1s -> Sum = 10000ms. Denominator = 8 - 1 = 7.
    // 10000 / 7 = 1428.57...
    expect(metrics.avgResponseMs).toBeCloseTo(1428.57, 1);
  });
});

describe('scoring.ts', () => {
  it('should reward baseline points on fail outcomes (TC-S01)', () => {
    const score = calcScore({
      outcome: 'fail',
      promptsCompleted: 2,
      targetPrompts: 5,
      metrics: {
        hitRate: 60,
        incorrectRate: 40,
        accuracy: 60,
        completionRate: 40,
        completionTimeMs: 10000,
        typingPower: 10,
        avgResponseMs: 500,
        currentStreak: 0,
        bestStreak: 2,
      },
      remainingSec: 0,
      timeLimitSec: 60,
      bestStreak: 2,
    });

    expect(score.base).toBe(100);
    expect(score.objectiveBonus).toBe(0);
    expect(score.timeBonus).toBe(0);
    expect(score.total).toBe(100 + 0 + 180 + 50 + 20 + 0); // base + obj + accuracy(60*3) + speed(10*5) + streak(2*10) + time
  });

  it('should cap speed and streak bonuses (TC-S03 / TC-S04)', () => {
    const score = calcScore({
      outcome: 'success',
      promptsCompleted: 5,
      targetPrompts: 5,
      metrics: {
        hitRate: 100,
        incorrectRate: 0,
        accuracy: 100,
        completionRate: 100,
        completionTimeMs: 5000,
        typingPower: 120, // High WPM
        avgResponseMs: 100,
        currentStreak: 25,
        bestStreak: 25, // High streak
      },
      remainingSec: 30,
      timeLimitSec: 60,
      bestStreak: 25,
    });

    expect(score.base).toBe(500);
    expect(score.objectiveBonus).toBe(200);
    expect(score.accuracyBonus).toBe(300);
    expect(score.speedBonus).toBe(250); // Capped at 250 (120 * 5 = 600 -> 250)
    expect(score.streakBonus).toBe(200); // Capped at 200 (25 * 10 = 250 -> 200)
    expect(score.timeBonus).toBe(75); // 30 / 60 * 150 = 75
    expect(score.total).toBe(500 + 200 + 300 + 250 + 200 + 75);
  });

  it('should calculate star ratings correctly (TC-St01..TC-St05)', () => {
    const m = (acc: number): any => ({ accuracy: acc });

    // Fail always gets 0 stars
    expect(calcStars(m(100), 'fail', 30, 60)).toBe(0);

    // Success with low accuracy gets 1 star
    expect(calcStars(m(75), 'success', 30, 60)).toBe(1);

    // Success with mid accuracy gets 2 stars
    expect(calcStars(m(85), 'success', 30, 60)).toBe(2);

    // Success with high accuracy but low remaining time gets 2 stars
    expect(calcStars(m(96), 'success', 5, 60)).toBe(2); // Time ratio = 5/60 = 0.08 < 0.25

    // Success with high accuracy and high remaining time gets 3 stars
    expect(calcStars(m(96), 'success', 20, 60)).toBe(3); // Time ratio = 20/60 = 0.33 >= 0.25
  });
});

describe('progression.ts', () => {
  it('should resolve level thresholds correctly (TC-P01 / TC-P02)', () => {
    // Level 1: 0..99 XP
    expect(levelForXp(0)).toBe(1);
    expect(levelForXp(99)).toBe(1);

    // Level 2: 100..299 XP
    expect(levelForXp(100)).toBe(2);
    expect(levelForXp(299)).toBe(2);

    // Level 3: 300..599 XP
    expect(levelForXp(300)).toBe(3);
  });

  it('should compute progress percentages correctly', () => {
    // Current XP = 150. Level 2 threshold = 100. Level 3 threshold = 300.
    // Progress range = 200. Progress = 50. Pct = 50 / 200 = 25%
    const progress = xpToNextLevel(150);
    expect(progress.needed).toBe(150);
    expect(progress.pct).toBe(25);
  });
});

describe('validation.ts', () => {
  it('should normalize letters and strip diacritics', () => {
    expect(normalizeChar('ế')).toBe('e');
    expect(normalizeChar('Đ')).toBe('d');
    expect(normalizeChar('A')).toBe('a');
    expect(isPunctuation(',')).toBe(true);
    expect(isPunctuation('a')).toBe(false);
  });

  it('should validate inputs, matching prefixes and flagging incorrect characters (TC-V01..TC-V04)', () => {
    const prompt = 'hello';
    
    // Exact matching
    const res1 = validateInput(prompt, 'hell', false);
    expect(res1.isComplete).toBe(false);
    expect(res1.isError).toBe(false);
    expect(res1.cursor).toBe(4);
    expect(res1.cells[3].state).toBe('correct');
    expect(res1.cells[4].state).toBe('current');

    // Incorrect matching
    const res2 = validateInput(prompt, 'helo', false);
    expect(res2.isComplete).toBe(false);
    expect(res2.isError).toBe(true);
    expect(res2.cursor).toBe(3); // Mismatch starts at index 3 ('l' vs 'o')
    expect(res2.cells[2].state).toBe('correct');
    expect(res2.cells[3].state).toBe('incorrect');
  });

  it('should respect relaxed validation for accents and punctuation', () => {
    const prompt = 'tiếng Việt.';
    
    // Relaxed match (accents and punctuation stripped in typed value)
    const res = validateInput(prompt, 'tieng viet.', true);
    expect(res.isComplete).toBe(true);
    expect(res.isError).toBe(false);
  });
});

describe('badges.ts', () => {
  const dummyAchievement: Achievement = {
    id: 'badge-1',
    name: 'Test Badge',
    nameVi: 'Huy hiệu test',
    description: 'Trigger test description',
    descriptionVi: 'Mô tả test',
    icon: 'Star',
    rarity: 'bronze',
    unlockRule: (ctx) => ctx.session.metrics.bestStreak >= 10
  };

  const dummyProfile = (earnedIds: string[]): UserProfile => ({
    id: 'p1',
    name: 'Hero',
    avatarId: 'av_fox',
    level: 1,
    xp: 0,
    totalScore: 0,
    preferredLanguage: 'en',
    preferredDifficulty: 'words',
    unlockedWorldIds: ['space'],
    unlockedAvatarIds: ['av_fox'],
    earnedBadgeIds: earnedIds,
    bestScores: {},
    starsByLevel: {},
    createdAt: ''
  });

  const dummySession = (streak: number): RoundSession => ({
    id: 's1',
    profileId: 'p1',
    levelId: 'space-1',
    worldId: 'space',
    missionName: 'Launch',
    startedAt: 0,
    endedAt: 0,
    outcome: 'success',
    keystrokes: { total: 10, correct: 10, incorrect: 0 },
    promptsCompleted: 3,
    wordsTyped: 3,
    stars: 3,
    score: { base: 500, speedBonus: 0, accuracyBonus: 300, streakBonus: 0, objectiveBonus: 200, timeBonus: 0, total: 1000 },
    metrics: { hitRate: 100, incorrectRate: 0, accuracy: 100, completionRate: 100, completionTimeMs: 0, typingPower: 15, avgResponseMs: 0, currentStreak: streak, bestStreak: streak },
    badgesEarned: []
  });

  it('should unlock badge if criteria is met (TC-B01 / TC-B02)', () => {
    const ctx = {
      profile: dummyProfile([]),
      session: dummySession(12),
      history: []
    };

    const earned = checkBadges(ctx, [dummyAchievement]);
    expect(earned).toContain('badge-1');
  });

  it('should ignore already unlocked badges (TC-B03)', () => {
    const ctx = {
      profile: dummyProfile(['badge-1']),
      session: dummySession(12),
      history: []
    };

    const earned = checkBadges(ctx, [dummyAchievement]);
    expect(earned).not.toContain('badge-1');
  });
});
