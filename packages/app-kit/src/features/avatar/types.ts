export interface AvatarItem {
  id: string;
  name: string;
  icon: string; // URL, SVG path, built-in icon key, or emoji
  color: string;
  unlocked: boolean;
  levelRequired?: number;
}

export interface AvatarOption {
  label: string;
  value: string;
}

export interface AvatarMixerState {
  skin: string;
  hair: string;
  hairColor: string;
  eyes: string;
  eyebrows: string;
  mouth: string;
  glasses: string;
}

export interface AvatarMixerOptions {
  skinTones: AvatarOption[];
  hairStyles: AvatarOption[];
  hairColors: AvatarOption[];
  eyeStyles: AvatarOption[];
  eyebrowStyles: AvatarOption[];
  mouthStyles: AvatarOption[];
  glassesStyles: AvatarOption[];
}
