import { useEffect } from 'react';
import type { AudioManagerApi, AudioSettings } from './types';

/**
 * Synchronizes audio settings and unlocks browser autoplay on first click/keydown.
 */
export function useAudioAutoplayUnlock(
  manager: AudioManagerApi,
  settings: AudioSettings,
  enabled: boolean = true
): void {
  const { bgmEnabled, bgmTrack, bgmVolume, muted, sfxVolume } = settings;

  useEffect(() => {
    if (!enabled) {
      manager.stopBGM();
      return;
    }

    const currentSettings: AudioSettings = {
      bgmEnabled,
      bgmTrack,
      bgmVolume,
      muted,
      sfxVolume,
    };

    manager.applySoundSettings(currentSettings);

    const handleInteraction = () => {
      manager.applySoundSettings(currentSettings);
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [manager, enabled, bgmEnabled, bgmTrack, bgmVolume, muted, sfxVolume]);
}
