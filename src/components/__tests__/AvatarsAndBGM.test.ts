import { describe, it, expect } from 'vitest';
import { isAvatarUnlocked } from '../../content/avatars';

describe('Avatar Unlock Logic', () => {
  it('should unlock all avatars at level 1', () => {
    expect(isAvatarUnlocked('av_adventurer_01', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_02', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_03', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_04', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_05', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_06', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_07', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_08', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_09', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_10', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_11', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_12', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_13', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_14', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_15', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_16', 1)).toBe(true);
  });

  it('should return false for invalid avatar IDs', () => {
    expect(isAvatarUnlocked('non_existent_id', 5)).toBe(false);
  });
});
