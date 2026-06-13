import type { SoundSettings } from '../types';

let audioCtx: AudioContext | null = null;
let bgmAudio: HTMLAudioElement | null = null;

const BGM_THEMES = {
  lofi: '/assets/Seven_Minutes_Past_Sunset.mp3',
  nintendo: '/assets/Cartridge_Afternoon.mp3',
  sunny: '/assets/Sunny_Side_Quest.mp3',
  cozy: encodeURI('/assets/Nắng_Nghiêng_Trên_Phím.mp3'),
};


// Lazily get/initialize the AudioContext to respect browser interaction rules
function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    try {
      const MyWindow = window as unknown as {
        AudioContext?: typeof AudioContext;
        webkitAudioContext?: typeof AudioContext;
      };
      const ContextClass = MyWindow.AudioContext || MyWindow.webkitAudioContext;
      if (ContextClass) {
        audioCtx = new ContextClass();
      }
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
  applySoundSettings(settings: SoundSettings) {
    if (typeof window === 'undefined') return;

    const themeUrl = BGM_THEMES[settings.bgmTheme || 'nintendo'] || BGM_THEMES.nintendo;

    if (!bgmAudio) {
      bgmAudio = new Audio();
      bgmAudio.loop = true;
    }

    const isMuted = settings.muted || !settings.bgmEnabled || settings.bgmVolume <= 0;
    bgmAudio.volume = isMuted ? 0 : settings.bgmVolume * 0.2;

    try {
      const currentSrc = decodeURIComponent(bgmAudio.src);
      const targetSrc = decodeURIComponent(themeUrl);
      
      if (!bgmAudio.src || !currentSrc.endsWith(targetSrc)) {
        const wasPlaying = !bgmAudio.paused;
        bgmAudio.src = themeUrl;
        if (wasPlaying && !isMuted) {
          const playPromise = bgmAudio.play();
          if (playPromise !== undefined) {
            playPromise.catch((e) => {
              console.log('BGM playback deferred until user interaction.', e);
            });
          }
        }
      }

      if (isMuted) {
        if (!bgmAudio.paused) {
          bgmAudio.pause();
        }
      } else if (bgmAudio.paused) {
        const playPromise = bgmAudio.play();
        if (playPromise !== undefined) {
          playPromise.catch((e) => {
            console.log('BGM playback deferred until user interaction.', e);
          });
        }
      }
    } catch (e) {
      console.warn('Failed to apply sound settings for BGM', e);
    }
  },

  startBGM(settings: SoundSettings) {
    this.applySoundSettings(settings);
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
    this.applySoundSettings(settings);
  }
};
