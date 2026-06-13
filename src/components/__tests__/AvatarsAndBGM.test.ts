import { describe, it, expect } from 'vitest';
import { isAvatarUnlocked } from '../../content/avatars';

describe('Avatar Unlock Logic', () => {
  it('should unlock default avatars (fox, robo, dog, alien, etc.) at level 1', () => {
    expect(isAvatarUnlocked('av_fox', 1)).toBe(true);
    expect(isAvatarUnlocked('av_robo', 1)).toBe(true);
    expect(isAvatarUnlocked('av_robot_emoji', 1)).toBe(true);
    expect(isAvatarUnlocked('av_alien', 1)).toBe(true);
    expect(isAvatarUnlocked('av_dog', 1)).toBe(true);
    expect(isAvatarUnlocked('av_frog', 1)).toBe(true);
    expect(isAvatarUnlocked('av_dragon', 1)).toBe(true);
    expect(isAvatarUnlocked('av_chick', 1)).toBe(true);
  });

  it('should lock level 2 avatars at level 1, but unlock them at level 2', () => {
    expect(isAvatarUnlocked('av_monkey', 1)).toBe(false);
    expect(isAvatarUnlocked('av_monkey_emoji', 1)).toBe(false);
    expect(isAvatarUnlocked('av_mouse', 1)).toBe(false);
    expect(isAvatarUnlocked('av_lion', 1)).toBe(false);

    expect(isAvatarUnlocked('av_monkey', 2)).toBe(true);
    expect(isAvatarUnlocked('av_monkey_emoji', 2)).toBe(true);
    expect(isAvatarUnlocked('av_mouse', 2)).toBe(true);
    expect(isAvatarUnlocked('av_lion', 2)).toBe(true);
  });

  it('should lock level 3 avatars at level 2, but unlock them at level 3', () => {
    expect(isAvatarUnlocked('av_turtle', 2)).toBe(false);
    expect(isAvatarUnlocked('av_zebra', 2)).toBe(false);
    expect(isAvatarUnlocked('av_unicorn', 2)).toBe(false);
    expect(isAvatarUnlocked('av_panda', 2)).toBe(false);

    expect(isAvatarUnlocked('av_turtle', 3)).toBe(true);
    expect(isAvatarUnlocked('av_zebra', 3)).toBe(true);
    expect(isAvatarUnlocked('av_unicorn', 3)).toBe(true);
    expect(isAvatarUnlocked('av_panda', 3)).toBe(true);
  });

  it('should lock level 4 avatars at level 3, but unlock them at level 4', () => {
    expect(isAvatarUnlocked('av_cat', 3)).toBe(false);
    expect(isAvatarUnlocked('av_goblin', 3)).toBe(false);

    expect(isAvatarUnlocked('av_cat', 4)).toBe(true);
    expect(isAvatarUnlocked('av_goblin', 4)).toBe(true);
  });

  it('should lock level 5 avatars at level 4, but unlock them at level 5', () => {
    expect(isAvatarUnlocked('av_dino', 4)).toBe(false);
    expect(isAvatarUnlocked('av_imp', 4)).toBe(false);

    expect(isAvatarUnlocked('av_dino', 5)).toBe(true);
    expect(isAvatarUnlocked('av_imp', 5)).toBe(true);
  });

  it('should return false for invalid avatar IDs', () => {
    expect(isAvatarUnlocked('non_existent_id', 5)).toBe(false);
  });
});
