import {
  isAvatarUnlocked as kitIsAvatarUnlocked,
  resolveAvatar as kitResolveAvatar,
} from '@app-kit/features/avatar';
import type { Avatar } from '../types';

const AVATAR_FILES = import.meta.glob<string>('../../assets/dice-bear-avatars/*.svg', {
  eager: true,
  query: '?url',
  import: 'default',
});

const HERO_NAMES = [
  'Alex',
  'Bailey',
  'Charlie',
  'Danny',
  'Emma',
  'Franky',
  'Gaby',
  'Harley',
  'Izzy',
  'Jesse',
  'Kai',
  'Leo',
  'Morgan',
  'Niki',
  'Ollie',
  'Pat',
  'Quinn',
  'Riley',
  'Sam',
  'Taylor',
  'Uma',
  'Vicky',
  'Will',
  'Xena',
  'Yuki',
  'Zoe',
  'Aria',
  'Bodie',
  'Cleo',
  'Dash',
];

const RING_COLORS = [
  '#FF6B4A',
  '#4AC3FF',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#3B82F6',
  '#EAB308',
  '#EF4444',
  '#06B6D4',
  '#F97316',
  '#14B8A6',
  '#6366F1',
  '#D946EF',
  '#84CC16',
  '#FF8FB1',
];

/**
 * Auto-discovers all SVG avatars in /assets/dice-bear-avatars/.
 * Dropping any new .svg file into that folder makes it immediately selectable.
 */
export const AVATARS: Avatar[] = Object.entries(AVATAR_FILES)
  .map(([filePath, url]) => ({
    filename: filePath.split('/').pop() || filePath,
    url,
  }))
  .sort((a, b) => a.filename.localeCompare(b.filename))
  .map((entry, idx) => {
    const num = String(idx + 1).padStart(2, '0');
    const heroName = HERO_NAMES[idx] ?? `Hero ${num}`;
    return {
      id: `av_adventurer_${num}`,
      name: `Adventurer ${heroName}`,
      icon: entry.url,
      color: RING_COLORS[idx % RING_COLORS.length],
      unlocked: true,
    };
  });

export function isAvatarUnlocked(avatarId: string, userLevel: number): boolean {
  return kitIsAvatarUnlocked(avatarId, userLevel, AVATARS);
}

export function resolveAvatar(avatarId: string): Avatar {
  return kitResolveAvatar(avatarId, AVATARS);
}
