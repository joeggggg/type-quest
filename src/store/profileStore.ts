import { create } from 'zustand';
import type { UserProfile, RoundSession, Locale, DifficultyTier, SoundSettings } from '../types';
import { applyRoundToProfile } from '../engine/result';
import { AVATARS } from '../content/avatars';
import { AudioManager } from '../utils/audio';


const LOCAL_STORAGE_KEY = 'type-quest:v1';
let isStorageAvailable = true;

// Safe localStorage load wrapper with schema validation and fallback (VAL-11)
function loadPersistedState() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && parsed.schemaVersion === 1) {
      return {
        profiles: parsed.profiles || [],
        activeProfileId: parsed.activeProfileId || null,
        history: parsed.history || [],
      };
    }
  } catch (e) {
    console.warn('Type Quest: LocalStorage corrupt or unavailable. Starting fresh.', e);
    isStorageAvailable = false;
  }
  return null;
}

// Safe localStorage save wrapper with in-memory fallback (NFR-Rel1)
function savePersistedState(state: {
  profiles: UserProfile[];
  activeProfileId: string | null;
  history: RoundSession[];
}) {
  if (!isStorageAvailable || typeof window === 'undefined') return;
  try {
    const data = {
      schemaVersion: 1,
      ...state,
    };
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Type Quest: Failed to write to LocalStorage. Switching to in-memory.', e);
    isStorageAvailable = false;
  }
}

interface ProfileState {
  profiles: UserProfile[];
  activeProfileId: string | null;
  history: RoundSession[];
  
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
}

export const useProfileStore = create<ProfileState>((set, get) => {
  // Hydrate store on load
  const persisted = loadPersistedState();
  const initialProfiles = persisted ? persisted.profiles : [];
  const initialActiveId = persisted ? persisted.activeProfileId : null;
  const initialHistory = persisted ? persisted.history : [];

  return {
    profiles: initialProfiles,
    activeProfileId: initialActiveId,
    history: initialHistory,

    createProfile: (name, avatarId, lang, difficulty) => {
      const trimmedName = name.trim();
      
      // Validation rules (VAL-01, VAL-02)
      if (!trimmedName) {
        return { success: false, error: 'nameRequired' };
      }
      if (trimmedName.length > 16) {
        return { success: false, error: 'nameTooLong' };
      }
      
      const currentProfiles = get().profiles;
      if (currentProfiles.length >= 5) {
        return { success: false, error: 'maxProfiles' };
      }

      const newProfile: UserProfile = {
        id: `prof_${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substr(2, 9)}`,
        name: trimmedName,
        avatarId,
        level: 1,
        xp: 0,
        totalScore: 0,
        preferredLanguage: lang,
        preferredDifficulty: difficulty,
        unlockedWorldIds: ['space'], // Space starts unlocked
        unlockedAvatarIds: AVATARS.filter(a => a.unlocked).map(a => a.id),
        earnedBadgeIds: [],
        bestScores: {},
        starsByLevel: {},
        createdAt: new Date().toISOString(),
        soundSettings: {
          sfxVolume: 1,
          bgmVolume: 1,
          muted: false,
          bgmEnabled: true,
          bgmTheme: 'nintendo',
          textEffectsEnabled: true,
          selectedEffect: 'sparkle',
        },
      };

      const updatedProfiles = [...currentProfiles, newProfile];
      
      set({
        profiles: updatedProfiles,
        activeProfileId: newProfile.id,
      });

      savePersistedState({
        profiles: updatedProfiles,
        activeProfileId: newProfile.id,
        history: get().history,
      });

      return { success: true };
    },

    selectProfile: (id) => {
      set({ activeProfileId: id });
      savePersistedState({
        profiles: get().profiles,
        activeProfileId: id,
        history: get().history,
      });
    },

    deleteProfile: (id) => {
      const updatedProfiles = get().profiles.filter((p) => p.id !== id);
      const activeId = get().activeProfileId === id ? (updatedProfiles[0]?.id || null) : get().activeProfileId;
      const updatedHistory = get().history.filter((h) => h.profileId !== id);

      set({
        profiles: updatedProfiles,
        activeProfileId: activeId,
        history: updatedHistory,
      });

      savePersistedState({
        profiles: updatedProfiles,
        activeProfileId: activeId,
        history: updatedHistory,
      });
    },

    addRoundSession: (session) => {
      // 1. Cap history size to 200 items (VAL-12)
      const currentHistory = get().history;
      const updatedHistory = [...currentHistory, session].slice(-200);

      // 2. Apply round results to the active profile
      const updatedProfiles = get().profiles.map((profile) => {
        if (profile.id === session.profileId) {
          return applyRoundToProfile(profile, session);
        }
        return profile;
      });

      set({
        profiles: updatedProfiles,
        history: updatedHistory,
      });

      savePersistedState({
        profiles: updatedProfiles,
        activeProfileId: get().activeProfileId,
        history: updatedHistory,
      });
    },

    clearAllData: () => {
      set({
        profiles: [],
        activeProfileId: null,
        history: [],
      });
      if (typeof window !== 'undefined' && isStorageAvailable) {
        try {
          localStorage.removeItem(LOCAL_STORAGE_KEY);
        } catch (e) {
          console.error('Failed to clear LocalStorage', e);
        }
      }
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
          const currentSettings = profile.soundSettings || {
            sfxVolume: 1,
            bgmVolume: 1,
            muted: false,
            bgmEnabled: true,
            bgmTheme: 'nintendo',
            textEffectsEnabled: true,
            selectedEffect: 'sparkle',
          };
          const newSettings = { ...currentSettings, ...settings };
          
          // Apply new BGM settings to AudioManager
          AudioManager.applySoundSettings(newSettings);

          return {
            ...profile,
            soundSettings: newSettings,
          };
        }
        return profile;
      });

      set({ profiles: updatedProfiles });
      savePersistedState({
        profiles: updatedProfiles,
        activeProfileId: activeId,
        history: get().history,
      });
    },
  };
});
