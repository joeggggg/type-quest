export interface AudioTrack {
  id: string;
  label: string;
  url: string;
}

export interface AudioSettings {
  sfxVolume: number; // 0..1
  bgmVolume: number; // 0..1
  muted: boolean;
  bgmEnabled: boolean;
  bgmTrack: string;
  shuffle?: boolean;
}

export interface AudioManagerConfig {
  tracks: AudioTrack[];
  defaultTrack?: string;
  /** Multiplier applied to bgmVolume when setting HTMLAudioElement.volume (default 0.2) */
  bgmGainScale?: number;
}

export interface AudioManagerApi {
  readonly tracks: AudioTrack[];
  readonly defaultTrack: string;
  playTone: (
    frequency: number,
    durationSec: number,
    type?: OscillatorType,
    volume?: number,
    pitchDropSec?: number
  ) => void;
  playCorrect: (settings: AudioSettings) => void;
  playIncorrect: (settings: AudioSettings) => void;
  playCombo: (settings: AudioSettings) => void;
  playSuccess: (settings: AudioSettings) => void;
  playFail: (settings: AudioSettings) => void;
  applySoundSettings: (settings: AudioSettings) => void;
  startBGM: (settings: AudioSettings) => void;
  stopBGM: () => void;
  updateBGMVolume: (settings: AudioSettings) => void;
  /** Register a listener called when a track finishes in shuffle mode and auto-advances */
  setOnTrackEnded: (listener: ((nextTrackId: string) => void) | null) => void;
}
