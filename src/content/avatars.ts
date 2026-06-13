import type { Avatar } from '../types';

export const AVATARS: Avatar[] = [
  {
    id: 'av_fox',
    name: 'Astro Fox',
    icon: 'Orbit',
    color: '#FF6B4A',
    unlocked: true,
  },
  {
    id: 'av_robo',
    name: 'Robo Bot',
    icon: 'Cpu',
    color: '#4AC3FF',
    unlocked: true,
  },
  {
    id: 'av_robot_emoji',
    name: 'Robo Emo',
    icon: '🤖',
    color: '#3B82F6',
    unlocked: true,
  },
  {
    id: 'av_alien',
    name: 'Cosmic Alien',
    icon: '👽',
    color: '#10B981',
    unlocked: true,
  },
  {
    id: 'av_dog',
    name: 'Playful Doggy',
    icon: '🐶',
    color: '#F59E0B',
    unlocked: true,
  },
  {
    id: 'av_frog',
    name: 'Happy Froggy',
    icon: '🐸',
    color: '#10B981',
    unlocked: true,
  },
  {
    id: 'av_dragon',
    name: 'Cute Dragon',
    icon: '🐲',
    color: '#059669',
    unlocked: true,
  },
  {
    id: 'av_chick',
    name: 'Sweet Chick',
    icon: '🐥',
    color: '#FBBF24',
    unlocked: true,
  },
  // Level 2
  {
    id: 'av_monkey',
    name: 'Jungle Monkey',
    icon: 'Trees',
    color: '#3DDC84',
    unlocked: false,
    levelRequired: 2,
  },
  {
    id: 'av_monkey_emoji',
    name: 'Cheeky Monkey',
    icon: '🐵',
    color: '#B45309',
    unlocked: false,
    levelRequired: 2,
  },
  {
    id: 'av_mouse',
    name: 'Little Mouse',
    icon: '🐭',
    color: '#94A3B8',
    unlocked: false,
    levelRequired: 2,
  },
  {
    id: 'av_lion',
    name: 'Brave Lion',
    icon: '🦁',
    color: '#D97706',
    unlocked: false,
    levelRequired: 2,
  },
  // Level 3
  {
    id: 'av_turtle',
    name: 'Ocean Turtle',
    icon: 'Waves',
    color: '#FF8FB1',
    unlocked: false,
    levelRequired: 3,
  },
  {
    id: 'av_zebra',
    name: 'Striped Zebra',
    icon: '🦓',
    color: '#6B7280',
    unlocked: false,
    levelRequired: 3,
  },
  {
    id: 'av_unicorn',
    name: 'Magic Unicorn',
    icon: '🦄',
    color: '#EC4899',
    unlocked: false,
    levelRequired: 3,
  },
  {
    id: 'av_panda',
    name: 'Chubby Panda',
    icon: '🐼',
    color: '#1F2937',
    unlocked: false,
    levelRequired: 3,
  },
  // Level 4
  {
    id: 'av_cat',
    name: 'Magic Cat',
    icon: 'Sparkles',
    color: '#8B5CF6',
    unlocked: false,
    levelRequired: 4,
  },
  {
    id: 'av_goblin',
    name: 'Red Goblin',
    icon: '👺',
    color: '#EF4444',
    unlocked: false,
    levelRequired: 4,
  },
  // Level 5
  {
    id: 'av_dino',
    name: 'Dino Rex',
    icon: 'Flame',
    color: '#F97316',
    unlocked: false,
    levelRequired: 5,
  },
  {
    id: 'av_imp',
    name: 'Lil Imp',
    icon: '👿',
    color: '#8B5CF6',
    unlocked: false,
    levelRequired: 5,
  },
];

export function isAvatarUnlocked(avatarId: string, userLevel: number): boolean {
  const avatar = AVATARS.find((a) => a.id === avatarId);
  if (!avatar) return false;
  if (avatar.unlocked) return true;
  if (avatar.levelRequired && userLevel >= avatar.levelRequired) return true;
  return false;
}
