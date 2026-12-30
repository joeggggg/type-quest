import { create } from 'zustand';
import {
  createSafeStorage,
  generateProfileId,
  validateProfileInput,
} from '@app-kit/features/profiles';
import type { ConsentStatus } from '@app-kit/features/profiles';
import type {
  UserProfile,
  RoundSession,
  Locale,
  DifficultyTier,
  SoundSettings,
} from '../types';
import { appKit } from '../config/appKit';
import { applyRoundToProfile } from '../engine/result';
import { AVATARS } from '../content/avatars';
import { AudioManager } from '../utils/audio';
import { initializeGA, trackEvent } from '../utils/analytics';

interface PersistedProfileData extends Record<string, unknown> {
  profiles: UserProfile[];
  activeProfileId: string | null;
  history: RoundSession[];
  analyticsConsent: ConsentStatus;
}

const DEFAULT_SOUND_SETTINGS: SoundSettings = {
  sfxVolume: 1,
  bgmVolume: 1,
  muted: false,
  bgmEnabled: true,
  bgmTheme: 'nintendo',
  textEffectsEnabled: true,
  selectedEffect: 'sparkle',
};

const storage = createSafeStorage<PersistedProfileData>({
  key: appKit.storageKey('v1'),
  schemaVersion: 1,
  fallback: {
    profiles: [],
    activeProfileId: null,
    history: [],
    analyticsConsent: 'undecided',
  },
});

interface ProfileState {
  profiles: UserProfile[];
  activeProfileId: string | null;
  history: RoundSession[];
  analyticsConsent: ConsentStatus;

  // Actions
  createProfile: (
    name: string,
    avatarId: string,
    lang: Locale,
    difficulty: DifficultyTier
  ) => { success: boolean; error?: string };
  selectProfile: (id: string) => void;
  deleteProfile: (id: string) => void;
  addRoundSession: (session: RoundSession) => void;
  clearAllData: () => void;
  getActiveProfile: () => UserProfile | null;
  updateSoundSettings: (settings: Partial<SoundSettings>) => void;
  setAnalyticsConsent: (consent: 'granted' | 'denied') => void;
  updateProfileAvatar: (avatarId: string) => void;
  updateProfileLanguage: (lang: Locale) => void;
}

export const useProfileStore = create<ProfileState>((set, get) => {
  const persisted = storage.load();

  const persistCurrent = (override?: Partial<PersistedProfileData>) => {
    const state = get();
    storage.save({
      profiles: override?.profiles ?? state.profiles,
      activeProfileId:
        override?.activeProfileId !== undefined ? override.activeProfileId : state.activeProfileId,
      history: override?.history ?? state.history,
      analyticsConsent: override?.analyticsConsent ?? state.analyticsConsent,
    });
  };

  return {
    profiles: persisted.profiles,
    activeProfileId: persisted.activeProfileId,
    history: persisted.history,
    analyticsConsent: persisted.analyticsConsent,

    createProfile: (name, avatarId, lang, difficulty) => {
      const currentProfiles = get().profiles;
      const validation = validateProfileInput(name, currentProfiles.length, {
        maxNameLength: 16,
        maxProfiles: 5,
      });

      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      const trimmedName = name.trim();
      const newProfile: UserProfile = {
        id: generateProfileId('prof'),
        name: trimmedName,
        avatarId,
        level: 1,
        xp: 0,
        totalScore: 0,
        preferredLanguage: lang,
        preferredDifficulty: difficulty,
        unlockedWorldIds: ['space'],
        unlockedAvatarIds: AVATARS.filter((a) => a.unlocked).map((a) => a.id),
        earnedBadgeIds: [],
        bestScores: {},
        starsByLevel: {},
        createdAt: new Date().toISOString(),
        soundSettings: { ...DEFAULT_SOUND_SETTINGS },
      };

      const updatedProfiles = [...currentProfiles, newProfile];

      set({
        profiles: updatedProfiles,
        activeProfileId: newProfile.id,
      });
      persistCurrent({ profiles: updatedProfiles, activeProfileId: newProfile.id });

      trackEvent('profile_create', {
        avatar_id: avatarId,
        difficulty,
        lang,
        name_length: trimmedName.length,
      });

      return { success: true };
    },

    selectProfile: (id) => {
      set({ activeProfileId: id });
      persistCurrent({ activeProfileId: id });

      const selected = get().profiles.find((p) => p.id === id);
      if (selected) {
        trackEvent('profile_select', {
          avatar_id: selected.avatarId,
          level: selected.level,
          difficulty: selected.preferredDifficulty,
        });
      }
    },

    deleteProfile: (id) => {
      const updatedProfiles = get().profiles.filter((p) => p.id !== id);
      const activeId =
        get().activeProfileId === id ? updatedProfiles[0]?.id || null : get().activeProfileId;
      const updatedHistory = get().history.filter((h) => h.profileId !== id);

      set({
        profiles: updatedProfiles,
        activeProfileId: activeId,
        history: updatedHistory,
      });
      persistCurrent({
        profiles: updatedProfiles,
        activeProfileId: activeId,
        history: updatedHistory,
      });

      trackEvent('profile_delete', {
        remaining_profiles: updatedProfiles.length,
      });
    },

    addRoundSession: (session) => {
      const updatedHistory = [...get().history, session].slice(-200);
      const updatedProfiles = get().profiles.map((profile) =>
        profile.id === session.profileId ? applyRoundToProfile(profile, session) : profile
      );

      set({
        profiles: updatedProfiles,
        history: updatedHistory,
      });
      persistCurrent({ profiles: updatedProfiles, history: updatedHistory });
    },

    clearAllData: () => {
      trackEvent('clear_all_data');
      set({
        profiles: [],
        activeProfileId: null,
        history: [],
        analyticsConsent: 'undecided',
      });
      storage.clear();
    },

    getActiveProfile: () => {
      const { profiles, activeProfileId } = get();
      if (!activeProfileId) return null;
      return profiles.find((p) => p.id === activeProfileId) || null;
    },

    updateSoundSettings: (settings) => {
      const activeId = get().activeProfileId;
      if (!activeId) return;

      const updatedProfiles = get().profiles.map((profile) => {
        if (profile.id === activeId) {
          const currentSettings = profile.soundSettings || DEFAULT_SOUND_SETTINGS;
          const newSettings = { ...currentSettings, ...settings };
          AudioManager.applySoundSettings(newSettings);
          return { ...profile, soundSettings: newSettings };
        }
        return profile;
      });

      set({ profiles: updatedProfiles });
      persistCurrent({ profiles: updatedProfiles });

      const active = updatedProfiles.find((p) => p.id === activeId);
      if (active?.soundSettings) {
        trackEvent('sound_settings_changed', {
          bgm_enabled: active.soundSettings.bgmEnabled,
          bgm_theme: active.soundSettings.bgmTheme,
          sfx_muted: active.soundSettings.muted,
        });
      }
    },

    setAnalyticsConsent: (consent) => {
      set({ analyticsConsent: consent });
      persistCurrent({ analyticsConsent: consent });
      if (consent === 'granted') {
        initializeGA();
      }
      trackEvent('analytics_consent_updated', {
        status: consent,
      });
    },

    updateProfileAvatar: (avatarId: string) => {
      const activeId = get().activeProfileId;
      if (!activeId) return;

      const updatedProfiles = get().profiles.map((profile) =>
        profile.id === activeId ? { ...profile, avatarId } : profile
      );

      set({ profiles: updatedProfiles });
      persistCurrent({ profiles: updatedProfiles });

      trackEvent('profile_avatar_updated', {
        avatar_id: avatarId,
      });
    },

    updateProfileLanguage: (lang: Locale) => {
      const activeId = get().activeProfileId;
      if (!activeId) return;

      const updatedProfiles = get().profiles.map((profile) =>
        profile.id === activeId ? { ...profile, preferredLanguage: lang } : profile
      );

      set({ profiles: updatedProfiles });
      persistCurrent({ profiles: updatedProfiles });
    },
  };
});
