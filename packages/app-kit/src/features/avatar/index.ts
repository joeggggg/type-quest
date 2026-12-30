export type {
  AvatarItem,
  AvatarOption,
  AvatarMixerState,
  AvatarMixerOptions,
} from './types';
export {
  DEFAULT_MIXER_STATE,
  DICEBEAR_MIXER_OPTIONS,
  buildDiceBearUrl,
  isAvatarUnlocked,
  resolveAvatar,
} from './registry';
export { AvatarBubble } from './components/AvatarBubble';
export type { AvatarBubbleProps } from './components/AvatarBubble';
export { AvatarMixer } from './components/AvatarMixer';
export type { AvatarMixerProps } from './components/AvatarMixer';
export { AvatarPickerModal } from './components/AvatarPickerModal';
export type {
  AvatarPickerLabels,
  AvatarPickerModalProps,
} from './components/AvatarPickerModal';
