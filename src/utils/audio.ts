import type { SoundSettings } from '../types';

let audioCtx: AudioContext | null = null;
let bgmAudio: HTMLAudioElement | null = null;

// Lazily get/initialize the AudioContext to respect browser interaction rules
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    try {
      audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio API not supported in this browser.', e);
    }
  }
  // Resume context if it was suspended (browser policy)
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Utility to create a synthesized beep with parameters
function synthTone(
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
      // Linear pitch fall for slide/buzz effects
      osc.frequency.exponentialRampToValueAtTime(frequency * 0.3, ctx.currentTime + pitchDropSec);
    }

    // Envelope
    gain.gain.setValueAtTime(volume * 0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + durationSec);
  } catch (err) {
    console.error('Failed to play synthesized sound', err);
  }
}

export const AudioManager = {
  // Synthesized Sound Effects (SFX)
  playCorrect(settings: SoundSettings) {
    if (settings.muted || settings.sfxVolume <= 0) return;
    // Short high-pitched sine beep
    synthTone(750, 0.08, 'sine', settings.sfxVolume, 0);
  },

  playIncorrect(settings: SoundSettings) {
    if (settings.muted || settings.sfxVolume <= 0) return;
    // Low-pitched square buzz with slight slide
    synthTone(160, 0.2, 'sawtooth', settings.sfxVolume * 0.6, 0.18);
  },

  playCombo(settings: SoundSettings) {
    if (settings.muted || settings.sfxVolume <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    // Quick arpeggio C5 -> E5 -> G5
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5 frequencies
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        synthTone(freq, 0.15, 'sine', settings.sfxVolume * 0.8, 0);
      }, idx * 100);
    });
  },

  playSuccess(settings: SoundSettings) {
    if (settings.muted || settings.sfxVolume <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    // Triumphant pentatonic scale sweep (C5 -> D5 -> E5 -> G5 -> A5 -> C6)
    const notes = [523.25, 587.33, 659.25, 783.99, 880.00, 1046.50];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        synthTone(freq, 0.3, 'sine', settings.sfxVolume * 0.8, 0);
      }, idx * 80);
    });
  },

  playFail(settings: SoundSettings) {
    if (settings.muted || settings.sfxVolume <= 0) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    // Descending sad drone
    synthTone(260, 0.6, 'sine', settings.sfxVolume * 0.8, 0.5);
  },

  // Background Music (BGM)
  startBGM(settings: SoundSettings) {
    if (typeof window === 'undefined') return;
    
    // Create audio node if it doesn't exist
    if (!bgmAudio) {
      bgmAudio = new Audio();
      bgmAudio.src = 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3'; // Kid-safe chill background track fallback
      bgmAudio.loop = true;
    }

    try {
      bgmAudio.volume = settings.muted ? 0 : settings.bgmVolume * 0.2; // Keep background soft
      
      if (settings.muted || settings.bgmVolume <= 0) {
        bgmAudio.pause();
      } else {
        // Play returns a promise which we handle to avoid uncaught console blocks
        const playPromise = bgmAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch((e) => {
            console.log('BGM playback deferred until user interaction.', e);
          });
        }
      }
    } catch (e) {
      console.warn('Failed to control BGM playback', e);
    }
  },

  stopBGM() {
    if (bgmAudio) {
      try {
        bgmAudio.pause();
      } catch (e) {
        console.warn('Failed to stop BGM', e);
      }
    }
  },

  updateBGMVolume(settings: SoundSettings) {
    if (bgmAudio) {
      bgmAudio.volume = settings.muted ? 0 : settings.bgmVolume * 0.2;
      if (settings.muted || settings.bgmVolume <= 0) {
        bgmAudio.pause();
      } else if (bgmAudio.paused) {
        const playPromise = bgmAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch(() => {});
        }
      }
    }
  }
};
