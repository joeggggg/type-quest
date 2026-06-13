import type { PerformanceMetrics } from '../types';
import type { MetricInput } from '../types';

export const safeDiv = (n: number, d: number): number => (d === 0 ? 0 : n / d);

export function calcMetrics(input: MetricInput): PerformanceMetrics {
  const {
    keystrokes,
    promptsCompleted,
    targetPrompts,
    wordsTyped,
    startedAt,
    endedAt,
    correctKeystrokeTimestamps,
    currentStreak,
    bestStreak,
  } = input;

  const hitRate = safeDiv(keystrokes.correct, keystrokes.total) * 100;
  const incorrectRate = safeDiv(keystrokes.incorrect, keystrokes.total) * 100;
  const accuracy = hitRate;

  const completionRate = safeDiv(promptsCompleted, targetPrompts) * 100;
  const completionTimeMs = endedAt - startedAt;
  const minutesElapsed = safeDiv(completionTimeMs, 60000);

  // WPM equivalent "Typing Power"
  const typingPower = Math.round(safeDiv(wordsTyped, minutesElapsed));

  // Compute gaps between correct keystrokes
  let sumGaps = 0;
  if (correctKeystrokeTimestamps.length >= 2) {
    for (let i = 1; i < correctKeystrokeTimestamps.length; i++) {
      sumGaps += correctKeystrokeTimestamps[i] - correctKeystrokeTimestamps[i - 1];
    }
  }
  const denominator = Math.max(keystrokes.correct - 1, 0);
  const avgResponseMs = safeDiv(sumGaps, denominator);

  return {
    hitRate,
    incorrectRate,
    accuracy,
    completionRate,
    completionTimeMs,
    typingPower,
    avgResponseMs,
    currentStreak,
    bestStreak,
  };
}
