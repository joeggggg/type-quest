import { describe, it, expect } from 'vitest';
import { isAvatarUnlocked } from '../../content/avatars';

describe('Avatar Unlock Logic', () => {
  it('should unlock default avatars (Alex, Bailey, Charlie, Danny, Emma, Franky) at level 1', () => {
    expect(isAvatarUnlocked('av_adventurer_01', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_02', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_03', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_04', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_05', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_06', 1)).toBe(true);
  });

  it('should lock level 2 avatars at level 1, but unlock them at level 2', () => {
    expect(isAvatarUnlocked('av_adventurer_07', 1)).toBe(false);
    expect(isAvatarUnlocked('av_adventurer_08', 1)).toBe(false);
    expect(isAvatarUnlocked('av_adventurer_09', 1)).toBe(false);

    expect(isAvatarUnlocked('av_adventurer_07', 2)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_08', 2)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_09', 2)).toBe(true);
  });

  it('should lock level 3 avatars at level 2, but unlock them at level 3', () => {
    expect(isAvatarUnlocked('av_adventurer_10', 2)).toBe(false);
    expect(isAvatarUnlocked('av_adventurer_11', 2)).toBe(false);
    expect(isAvatarUnlocked('av_adventurer_12', 2)).toBe(false);

    expect(isAvatarUnlocked('av_adventurer_10', 3)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_11', 3)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_12', 3)).toBe(true);
  });

  it('should lock level 4 avatars at level 3, but unlock them at level 4', () => {
    expect(isAvatarUnlocked('av_adventurer_13', 3)).toBe(false);
    expect(isAvatarUnlocked('av_adventurer_14', 3)).toBe(false);

    expect(isAvatarUnlocked('av_adventurer_13', 4)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_14', 4)).toBe(true);
  });

  it('should lock level 5 avatars at level 4, but unlock them at level 5', () => {
    expect(isAvatarUnlocked('av_adventurer_15', 4)).toBe(false);
    expect(isAvatarUnlocked('av_adventurer_16', 4)).toBe(false);

    expect(isAvatarUnlocked('av_adventurer_15', 5)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_16', 5)).toBe(true);
  });

  it('should return false for invalid avatar IDs', () => {
    expect(isAvatarUnlocked('non_existent_id', 5)).toBe(false);
  });
});
