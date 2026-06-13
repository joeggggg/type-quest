import type { ScoreBreakdown, PerformanceMetrics, RoundOutcome } from '../types';
import type { ScoreInput } from '../types';
import { safeDiv } from './metrics';

export function calcScore(input: ScoreInput): ScoreBreakdown {
  const {
    outcome,
    metrics,
    remainingSec,
    timeLimitSec,
    bestStreak,
  } = input;

  const base = outcome === 'success' ? 500 : 100;
  const objectiveBonus = outcome === 'success' ? 200 : 0;
  const accuracyBonus = Math.round(metrics.accuracy * 3); // 0..300
  const speedBonus = Math.min(metrics.typingPower * 5, 250); // Capped at 250
  const streakBonus = Math.min(bestStreak * 10, 200); // Capped combo at 200

  const timeBonus = outcome === 'success'
    ? Math.round(safeDiv(remainingSec, timeLimitSec) * 150)
    : 0;

  const total = base + objectiveBonus + accuracyBonus + speedBonus + streakBonus + timeBonus;

  return {
    base,
    speedBonus,
    accuracyBonus,
    streakBonus,
    objectiveBonus,
    timeBonus,
    total,
  };
}

export function calcStars(metrics: PerformanceMetrics, outcome: RoundOutcome, remainingSec: number, timeLimitSec: number): 0 | 1 | 2 | 3 {
  if (outcome === 'fail') return 0;
  
  const timeRatio = safeDiv(remainingSec, timeLimitSec);

  if (metrics.accuracy >= 95 && timeRatio >= 0.25) {
    return 3;
  }
  if (metrics.accuracy >= 80) {
    return 2;
  }
  return 1;
}
