import { pickRandomTrackId } from './playlist';
import type { AudioManagerApi, AudioManagerConfig, AudioSettings } from './types';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  sfxVolume: 1,
  bgmVolume: 1,
  muted: false,
  bgmEnabled: true,
  bgmTrack: '',
  shuffle: false,
};

export function createAudioManager(config: AudioManagerConfig): AudioManagerApi {
  const { tracks, bgmGainScale = 0.2 } = config;
  const defaultTrack = config.defaultTrack || tracks[0]?.id || '';
  const trackMap = new Map(tracks.map((t) => [t.id, t.url]));

  let audioCtx: AudioContext | null = null;
  let bgmAudio: HTMLAudioElement | null = null;
  let currentSettings: AudioSettings = { ...DEFAULT_AUDIO_SETTINGS, bgmTrack: defaultTrack };
  let onTrackEndedListener: ((nextTrackId: string) => void) | null = null;
  const shufflePlayedIds = new Set<string>();

  function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!audioCtx) {
      try {
        const win = window as unknown as {
          AudioContext?: typeof AudioContext;
          webkitAudioContext?: typeof AudioContext;
        };
        const ContextClass = win.AudioContext || win.webkitAudioContext;
        if (ContextClass) {
          audioCtx = new ContextClass();
        }
      } catch (e) {
        console.warn('[app-kit/audio] Web Audio API not supported.', e);
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTone(
    frequency: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    volume: number = 0.5,
    pitchDropSec: number = 0
  ) {
    const ctx = getAudioContext();
    if (!ctx) return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(frequency, ctx.currentTime);

      if (pitchDropSec > 0) {
        osc.frequency.exponentialRampToValueAtTime(frequency * 0.3, ctx.currentTime + pitchDropSec);
      }

      gain.gain.setValueAtTime(volume * 0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch (err) {
      console.error('[app-kit/audio] Failed to play synthesized tone', err);
    }
  }

  function handleBgmEnded() {
    if (!currentSettings.shuffle || tracks.length <= 1) return;
    const activeTrack = currentSettings.bgmTrack || defaultTrack;
    shufflePlayedIds.add(activeTrack);
    if (shufflePlayedIds.size >= tracks.length) {
      shufflePlayedIds.clear();
      shufflePlayedIds.add(activeTrack);
    }

    const nextTrackId = pickRandomTrackId(tracks, activeTrack, Math.random, shufflePlayedIds);
    if (!nextTrackId) return;
    shufflePlayedIds.add(nextTrackId);

    const nextSettings: AudioSettings = {
      ...currentSettings,
      bgmTrack: nextTrackId,
    };
    manager.applySoundSettings(nextSettings);
    onTrackEndedListener?.(nextTrackId);
  }

  const manager: AudioManagerApi = {
    tracks,
    defaultTrack,
    playTone,

    playCorrect(settings: AudioSettings) {
      if (settings.muted || settings.sfxVolume <= 0) return;
      playTone(750, 0.08, 'sine', settings.sfxVolume, 0);
    },

    playIncorrect(settings: AudioSettings) {
      if (settings.muted || settings.sfxVolume <= 0) return;
      playTone(160, 0.2, 'sawtooth', settings.sfxVolume * 0.6, 0.18);
    },

    playCombo(settings: AudioSettings) {
      if (settings.muted || settings.sfxVolume <= 0) return;
      if (!getAudioContext()) return;
      const notes = [523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          playTone(freq, 0.15, 'sine', settings.sfxVolume * 0.8, 0);
        }, idx * 100);
      });
    },

    playSuccess(settings: AudioSettings) {
      if (settings.muted || settings.sfxVolume <= 0) return;
      if (!getAudioContext()) return;
      const notes = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];
      notes.forEach((freq, idx) => {
        setTimeout(() => {
          playTone(freq, 0.3, 'sine', settings.sfxVolume * 0.8, 0);
        }, idx * 80);
      });
    },

    playFail(settings: AudioSettings) {
      if (settings.muted || settings.sfxVolume <= 0) return;
      if (!getAudioContext()) return;
      playTone(260, 0.6, 'sine', settings.sfxVolume * 0.8, 0.5);
    },

    setOnTrackEnded(listener) {
      onTrackEndedListener = listener;
    },

    applySoundSettings(settings: AudioSettings) {
      currentSettings = { ...settings };
      if (typeof window === 'undefined' || typeof Audio === 'undefined') return;

      const resolvedUrl =
        trackMap.get(settings.bgmTrack || defaultTrack) ||
        trackMap.get(defaultTrack) ||
        tracks[0]?.url;

      if (!resolvedUrl) return;

      if (!bgmAudio) {
        bgmAudio = new Audio();
        bgmAudio.addEventListener('ended', handleBgmEnded);
      }

      // Loop single track normally; disable loop in shuffle mode so 'ended' triggers random next track
      bgmAudio.loop = !(settings.shuffle && tracks.length > 1);

      const isMuted = settings.muted || !settings.bgmEnabled || settings.bgmVolume <= 0;
      bgmAudio.volume = isMuted ? 0 : settings.bgmVolume * bgmGainScale;

      try {
        const currentSrc = bgmAudio.src ? decodeURIComponent(bgmAudio.src) : '';
        const targetSrc = decodeURIComponent(resolvedUrl);

        if (!bgmAudio.src || !currentSrc.endsWith(targetSrc)) {
          bgmAudio.src = resolvedUrl;
          if (!isMuted) {
            bgmAudio.play()?.catch(() => {
              // Autoplay deferred until user interaction
            });
          }
        }

        if (isMuted) {
          if (!bgmAudio.paused) {
            bgmAudio.pause();
          }
        } else if (bgmAudio.paused) {
          bgmAudio.play()?.catch(() => {
            // Autoplay deferred until user interaction
          });
        }
      } catch (e) {
        console.warn('[app-kit/audio] Failed to apply BGM settings', e);
      }
    },

    startBGM(settings: AudioSettings) {
      manager.applySoundSettings(settings);
    },

    stopBGM() {
      if (bgmAudio) {
        try {
          bgmAudio.pause();
        } catch (e) {
          console.warn('[app-kit/audio] Failed to stop BGM', e);
        }
      }
    },

    updateBGMVolume(settings: AudioSettings) {
      manager.applySoundSettings(settings);
    },
  };

  return manager;
}
