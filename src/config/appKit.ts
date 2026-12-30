import { defineAppKit } from '@app-kit/features';
import { createThemeStore, DEFAULT_THEMES } from '@app-kit/features/theme';
import { createAudioManager } from '@app-kit/features/audio';
import type { AudioTrack } from '@app-kit/features/audio';
import { createAnalytics } from '@app-kit/features/analytics';
import type { AnalyticsConsent } from '@app-kit/features/analytics';
import type { LocaleOption } from '@app-kit/features/i18n';
import type { Locale } from '../types';

/**
 * Central feature management configuration for Type Quest.
 * Toggle any platform feature on/off here or reuse this pattern in another product.
 */
export const appKit = defineAppKit({
  appId: 'type-quest',
  appName: 'Type Quest',
  features: {
    theme: true,
    darkMode: true,
    audio: true,
    avatar: true,
    profiles: true,
    i18n: true,
    parentalGate: true,
    analytics: true,
  },
});

export const LOCALE_OPTIONS: LocaleOption<Locale>[] = [
  { code: 'en', label: 'EN' },
  { code: 'vi', label: 'VI' },
];

export const ADULT_GATE_ANSWER = '2026';

export const BGM_TRACKS: AudioTrack[] = [
  { id: 'nintendo', label: '👾 Retro', url: '/assets/Cartridge_Afternoon.mp3' },
  { id: 'lofi', label: '🎧 Lofi', url: '/assets/Seven_Minutes_Past_Sunset.mp3' },
  { id: 'sunny', label: '☀️ Sunny', url: '/assets/Sunny_Side_Quest.mp3' },
  { id: 'cozy', label: '🏡 Cozy', url: encodeURI('/assets/Nắng_Nghiêng_Trên_Phím.mp3') },
];

export const useThemeStore = createThemeStore({
  themeStorageKey: appKit.storageKey('theme'),
  colorModeStorageKey: appKit.storageKey('color-mode'),
  defaultTheme: 'peach',
  defaultColorMode: 'light',
  themes: DEFAULT_THEMES,
});

export const appAudioManager = createAudioManager({
  tracks: BGM_TRACKS,
  defaultTrack: 'nintendo',
});

function readAnalyticsConsent(): AnalyticsConsent {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return 'undecided';
  }
  try {
    const raw = localStorage.getItem(appKit.storageKey('v1'));
    if (raw) {
      const parsed = JSON.parse(raw) as { analyticsConsent?: AnalyticsConsent };
      if (parsed && typeof parsed === 'object' && parsed.analyticsConsent) {
        return parsed.analyticsConsent;
      }
    }
  } catch {
    // ignore
  }
  return 'undecided';
}

export const appAnalytics = createAnalytics({
  measurementId: import.meta.env.VITE_GA_MEASUREMENT_ID || 'G-FEN7WMYT66',
  apiSecret: () => import.meta.env.VITE_GA_API_KEY || '',
  clientIdStorageKey: 'typequest_ga_client_id',
  getConsent: readAnalyticsConsent,
  enabled: appKit.isEnabled('analytics'),
});
