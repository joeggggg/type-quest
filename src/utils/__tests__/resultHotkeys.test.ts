import { describe, it, expect } from 'vitest';
import { resolveResultHotkey } from '../resultHotkeys';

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
});
