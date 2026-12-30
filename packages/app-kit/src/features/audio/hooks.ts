import { useEffect } from 'react';
import type { AudioManagerApi, AudioSettings } from './types';

/**
 * Synchronizes audio settings, unlocks browser autoplay on first click/keydown,
 * and optionally keeps external state synced when shuffle auto-advances at track end.
 */
export function useAudioAutoplayUnlock(
  manager: AudioManagerApi,
  settings: AudioSettings,
  enabled: boolean = true,
  onAutoAdvanceTrack?: (nextTrackId: string) => void
): void {
  const { bgmEnabled, bgmTrack, bgmVolume, muted, sfxVolume, shuffle = false } = settings;

  useEffect(() => {
    manager.setOnTrackEnded(onAutoAdvanceTrack ?? null);
    return () => manager.setOnTrackEnded(null);
  }, [manager, onAutoAdvanceTrack]);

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
      shuffle,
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
  }, [manager, enabled, bgmEnabled, bgmTrack, bgmVolume, muted, sfxVolume, shuffle]);
}
