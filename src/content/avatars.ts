import type { Avatar } from '../types';

export const AVATARS: Avatar[] = [
  {
    id: 'av_adventurer_01',
    name: 'Adventurer Alex',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781401971082.svg',
    color: '#FF6B4A',
    unlocked: true,
  },
  {
    id: 'av_adventurer_02',
    name: 'Adventurer Bailey',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781401989836.svg',
    color: '#4AC3FF',
    unlocked: true,
  },
  {
    id: 'av_adventurer_03',
    name: 'Adventurer Charlie',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402013650.svg',
    color: '#10B981',
    unlocked: true,
  },
  {
    id: 'av_adventurer_04',
    name: 'Adventurer Danny',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402019350.svg',
    color: '#F59E0B',
    unlocked: true,
  },
  {
    id: 'av_adventurer_05',
    name: 'Adventurer Emma',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402040428.svg',
    color: '#8B5CF6',
    unlocked: true,
  },
  {
    id: 'av_adventurer_06',
    name: 'Adventurer Franky',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402049545.svg',
    color: '#EC4899',
    unlocked: true,
  },
  {
    id: 'av_adventurer_07',
    name: 'Adventurer Gaby',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402078495.svg',
    color: '#3B82F6',
    unlocked: true,
  },
  {
    id: 'av_adventurer_08',
    name: 'Adventurer Harley',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402083467.svg',
    color: '#EAB308',
    unlocked: true,
  },
  {
    id: 'av_adventurer_09',
    name: 'Adventurer Izzy',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402090342.svg',
    color: '#EF4444',
    unlocked: true,
  },
  {
    id: 'av_adventurer_10',
    name: 'Adventurer Jesse',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402096821.svg',
    color: '#06B6D4',
    unlocked: true,
  },
  {
    id: 'av_adventurer_11',
    name: 'Adventurer Kai',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402101292.svg',
    color: '#F97316',
    unlocked: true,
  },
  {
    id: 'av_adventurer_12',
    name: 'Adventurer Leo',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402106424.svg',
    color: '#14B8A6',
    unlocked: true,
  },
  {
    id: 'av_adventurer_13',
    name: 'Adventurer Morgan',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402110230.svg',
    color: '#6366F1',
    unlocked: true,
  },
  {
    id: 'av_adventurer_14',
    name: 'Adventurer Niki',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402118818.svg',
    color: '#D946EF',
    unlocked: true,
  },
  {
    id: 'av_adventurer_15',
    name: 'Adventurer Ollie',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402126984.svg',
    color: '#84CC16',
    unlocked: true,
  },
  {
    id: 'av_adventurer_16',
    name: 'Adventurer Pat',
    icon: '/assets/dice-bear-avatars/adventurer-neutral-1781402132348.svg',
    color: '#FF8FB1',
    unlocked: true,
  },
];

export function isAvatarUnlocked(avatarId: string, userLevel: number): boolean {
  const avatar = AVATARS.find((a) => a.id === avatarId);
  if (!avatar) return false;
  if (avatar.unlocked) return true;
  if (avatar.levelRequired && userLevel >= avatar.levelRequired) return true;
  return false;
}

export function resolveAvatar(avatarId: string): Avatar {
  if (avatarId && (avatarId.startsWith('http://') || avatarId.startsWith('https://'))) {
    return {
      id: avatarId,
      name: 'Custom Hero',
      icon: avatarId,
      color: '#8B5CF6',
      unlocked: true,
    };
  }
  return AVATARS.find((a) => a.id === avatarId) || AVATARS[0];
}
