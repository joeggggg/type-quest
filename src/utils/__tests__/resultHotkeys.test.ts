import { describe, it, expect } from 'vitest';
import { resolveResultHotkey } from '../resultHotkeys';
import { nextPlayableLevel } from '../../engine/progression';
import { WORLDS } from '../../content/worlds';
import type { UserProfile } from '../../types';

const makeProfile = (level: number, unlockedWorldIds: UserProfile['unlockedWorldIds']): UserProfile => ({
  id: 'p1',
  name: 'Hero',
  avatarId: 'av_adventurer_01',
  level,
  xp: 0,
  totalScore: 0,
  preferredLanguage: 'en',
  preferredDifficulty: 'words',
  unlockedWorldIds,
  unlockedAvatarIds: [],
  earnedBadgeIds: [],
  bestScores: {},
  starsByLevel: {},
  createdAt: '',
});

describe('Scoring Screen Quick Navigation Hotkeys', () => {
  it('maps M, P, and N (case-insensitive and by physical key code)', () => {
    expect(resolveResultHotkey({ key: 'm', canNextMission: true })).toBe('worldmap');
    expect(resolveResultHotkey({ key: 'M', code: 'KeyM', canNextMission: true })).toBe('worldmap');
    expect(resolveResultHotkey({ key: 'p', canNextMission: true })).toBe('playAgain');
    expect(resolveResultHotkey({ key: 'P', code: 'KeyP', canNextMission: false })).toBe('playAgain');
    expect(resolveResultHotkey({ key: 'n', canNextMission: true })).toBe('nextMission');
    expect(resolveResultHotkey({ key: 'N', code: 'KeyN', canNextMission: true })).toBe('nextMission');
  });

  it('disables Next Mission (N) when round was not won', () => {
    expect(resolveResultHotkey({ key: 'n', code: 'KeyN', canNextMission: false })).toBeNull();
  });

  it('ignores shortcuts when modifier keys are held or focus is in a text input', () => {
    expect(resolveResultHotkey({ key: 'p', ctrlKey: true, canNextMission: true })).toBeNull();
    expect(resolveResultHotkey({ key: 'm', metaKey: true, canNextMission: true })).toBeNull();
    expect(resolveResultHotkey({ key: 'n', altKey: true, canNextMission: true })).toBeNull();
    expect(resolveResultHotkey({ key: 'm', isTextInput: true, canNextMission: true })).toBeNull();
  });

  it('blocks navigation hotkeys while level-up modal is open and allows dismissing it', () => {
    expect(resolveResultHotkey({ key: 'm', isModalOpen: true, canNextMission: true })).toBeNull();
    expect(resolveResultHotkey({ key: 'p', isModalOpen: true, canNextMission: true })).toBeNull();
    expect(resolveResultHotkey({ key: 'n', isModalOpen: true, canNextMission: true })).toBeNull();
    expect(resolveResultHotkey({ key: 'Enter', isModalOpen: true })).toBe('dismissModal');
    expect(resolveResultHotkey({ key: ' ', isModalOpen: true })).toBe('dismissModal');
    expect(resolveResultHotkey({ key: 'Escape', isModalOpen: true })).toBe('dismissModal');
  });

  it('advances to the next world first mission when finishing the final mission of a world', () => {
    const spaceWorld = WORLDS.find((w) => w.id === 'space')!;
    const lastSpaceLevelId = spaceWorld.levels[spaceWorld.levels.length - 1].id;

    // When jungle (world 2) is unlocked, Next Mission jumps straight to jungle-1
    const unlockedNext = nextPlayableLevel(
      WORLDS,
      spaceWorld,
      lastSpaceLevelId,
      makeProfile(2, ['space', 'jungle'])
    );
    expect(unlockedNext?.id).toBe('jungle-1');

    // When final mission of the entire game is finished, returns null (no duplicate World Map [N] button)
    const lastWorld = WORLDS[WORLDS.length - 1];
    const lastLevelId = lastWorld.levels[lastWorld.levels.length - 1].id;
    const afterFinal = nextPlayableLevel(
      WORLDS,
      lastWorld,
      lastLevelId,
      makeProfile(10, ['space', 'jungle', 'ocean', 'castle', 'dino', 'cyber'])
    );
    expect(afterFinal).toBeNull();
  });
});
