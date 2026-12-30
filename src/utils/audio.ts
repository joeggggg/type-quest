import type { AudioSettings } from '@app-kit/features/audio';
import { appAudioManager, BGM_TRACKS } from '../config/appKit';
import type { SoundSettings } from '../types';

export { BGM_TRACKS };

export function toAudioSettings(settings: SoundSettings): AudioSettings {
  return {
    sfxVolume: settings.sfxVolume,
    bgmVolume: settings.bgmVolume,
    muted: settings.muted,
    bgmEnabled: settings.bgmEnabled,
    bgmTrack: settings.bgmTheme || 'nintendo',
    shuffle: Boolean(settings.shuffle),
  };
}

export const AudioManager = {
  playCorrect(settings: SoundSettings) {
    appAudioManager.playCorrect(toAudioSettings(settings));
  },
  playIncorrect(settings: SoundSettings) {
    appAudioManager.playIncorrect(toAudioSettings(settings));
  },
  playCombo(settings: SoundSettings) {
    appAudioManager.playCombo(toAudioSettings(settings));
  },
  playSuccess(settings: SoundSettings) {
    appAudioManager.playSuccess(toAudioSettings(settings));
  },
  playFail(settings: SoundSettings) {
    appAudioManager.playFail(toAudioSettings(settings));
  },
  applySoundSettings(settings: SoundSettings) {
    appAudioManager.applySoundSettings(toAudioSettings(settings));
  },
  startBGM(settings: SoundSettings) {
    appAudioManager.startBGM(toAudioSettings(settings));
  },
  stopBGM() {
    appAudioManager.stopBGM();
  },
  updateBGMVolume(settings: SoundSettings) {
    appAudioManager.updateBGMVolume(toAudioSettings(settings));
  },
};
