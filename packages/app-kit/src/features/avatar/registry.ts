import type { AvatarItem, AvatarMixerOptions, AvatarMixerState } from './types';

export const DEFAULT_MIXER_STATE: AvatarMixerState = {
  skin: 'f2d3b1',
  hair: 'short01',
  hairColor: '0e0e0e',
  eyes: 'variant01',
  eyebrows: 'variant01',
  mouth: 'variant01',
  glasses: 'none',
};

export const DICEBEAR_MIXER_OPTIONS: AvatarMixerOptions = {
  skinTones: [
    { label: 'Light', value: 'f2d3b1' },
    { label: 'Tan', value: 'ecad80' },
    { label: 'Warm Brown', value: '9e5622' },
    { label: 'Dark Brown', value: '763900' },
  ],
  hairStyles: [
    { label: 'Curly Bangs', value: 'long01' },
    { label: 'Straight Pigtails', value: 'long12' },
    { label: 'Curly Long', value: 'long15' },
    { label: 'Wavy Bob', value: 'long19' },
    { label: 'Spiky Short', value: 'short01' },
    { label: 'Clean Cut', value: 'short06' },
    { label: 'Bangs Short', value: 'short08' },
    { label: 'Messy Crop', value: 'short12' },
    { label: 'None/Bald', value: 'none' },
  ],
  hairColors: [
    { label: 'Black', value: '0e0e0e' },
    { label: 'Brown', value: '6a4e35' },
    { label: 'Blonde', value: 'e5d7a3' },
    { label: 'Red', value: 'ab2a18' },
    { label: 'Purple', value: '592454' },
    { label: 'Blue', value: '85c2c6' },
  ],
  eyeStyles: [
    { label: 'Happy', value: 'variant01' },
    { label: 'Smile', value: 'variant02' },
    { label: 'Open', value: 'variant04' },
    { label: 'Stars', value: 'variant08' },
    { label: 'Glasses', value: 'variant14' },
    { label: 'Wink', value: 'variant22' },
    { label: 'Curious', value: 'variant25' },
    { label: 'Cry', value: 'variant26' },
  ],
  eyebrowStyles: [
    { label: 'Default', value: 'variant01' },
    { label: 'Angry', value: 'variant02' },
    { label: 'Worried', value: 'variant06' },
    { label: 'Flat', value: 'variant07' },
    { label: 'Raised', value: 'variant10' },
  ],
  mouthStyles: [
    { label: 'Smile', value: 'variant01' },
    { label: 'Grin', value: 'variant02' },
    { label: 'Open Laugh', value: 'variant07' },
    { label: 'Tongue Out', value: 'variant12' },
    { label: 'Neutral', value: 'variant18' },
    { label: 'Doubt', value: 'variant20' },
    { label: 'Ooh', value: 'variant26' },
    { label: 'Frown', value: 'variant29' },
  ],
  glassesStyles: [
    { label: 'None', value: 'none' },
    { label: 'Round', value: 'variant01' },
    { label: 'Aviator', value: 'variant02' },
    { label: 'Square', value: 'variant05' },
  ],
};

export function buildDiceBearUrl(state: AvatarMixerState, seed: string = 'custom'): string {
  const hairParam =
    state.hair === 'none'
      ? '&hairProbability=0'
      : `&hair=${state.hair}&hairColor=${state.hairColor}`;
  const glassesParam =
    state.glasses === 'none' ? '' : `&glasses=${state.glasses}&glassesProbability=100`;

  return `https://api.dicebear.com/9.x/adventurer/svg?seed=${encodeURIComponent(
    seed
  )}&skinColor=${state.skin}&eyes=${state.eyes}&eyebrows=${state.eyebrows}&mouth=${state.mouth}${hairParam}${glassesParam}`;
}

export function isAvatarUnlocked(
  avatarId: string,
  userLevel: number,
  presets: AvatarItem[]
): boolean {
  const avatar = presets.find((a) => a.id === avatarId);
  if (!avatar) return false;
  if (avatar.unlocked) return true;
  if (avatar.levelRequired !== undefined && userLevel >= avatar.levelRequired) return true;
  return false;
}

export function resolveAvatar(avatarId: string, presets: AvatarItem[]): AvatarItem {
  if (avatarId && (avatarId.startsWith('http://') || avatarId.startsWith('https://'))) {
    return {
      id: avatarId,
      name: 'Custom Avatar',
      icon: avatarId,
      color: '#8B5CF6',
      unlocked: true,
    };
  }
  return (
    presets.find((a) => a.id === avatarId) ||
    presets[0] || {
      id: 'default',
      name: 'Default',
      icon: '🙂',
      color: '#8B5CF6',
      unlocked: true,
    }
  );
}
