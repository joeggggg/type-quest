import type { Avatar } from '../types';

export const AVATARS: Avatar[] = [
  {
    id: 'av_fox',
    name: 'Astro Fox',
    icon: 'Orbit', // Lucide icon name representation
    color: '#FF6B4A', // Warm coral
    unlocked: true,
  },
  {
    id: 'av_robo',
    name: 'Robo Bot',
    icon: 'Cpu',
    color: '#4AC3FF', // Sky blue
    unlocked: true,
  },
  {
    id: 'av_monkey',
    name: 'Jungle Monkey',
    icon: 'Trees',
    color: '#3DDC84', // Green grass
    unlocked: false, // Locked initially
  },
  {
    id: 'av_turtle',
    name: 'Ocean Turtle',
    icon: 'Waves',
    color: '#FF8FB1', // Bubble pink
    unlocked: false, // Locked initially
  },
  {
    id: 'av_cat',
    name: 'Magic Cat',
    icon: 'Sparkles',
    color: '#8B5CF6', // Magic grape
    unlocked: false, // Locked initially
  },
  {
    id: 'av_dino',
    name: 'Dino Rex',
    icon: 'Flame',
    color: '#F97316', // Orange
    unlocked: false, // Locked initially
  }
];

// Helper to determine if an avatar is unlocked based on user level
export function isAvatarUnlocked(avatarId: string, userLevel: number): boolean {
  if (avatarId === 'av_fox' || avatarId === 'av_robo') return true;
  if (avatarId === 'av_monkey' && userLevel >= 2) return true;
  if (avatarId === 'av_turtle' && userLevel >= 3) return true;
  if (avatarId === 'av_cat' && userLevel >= 4) return true;
  if (avatarId === 'av_dino' && userLevel >= 5) return true;
  return false;
}
