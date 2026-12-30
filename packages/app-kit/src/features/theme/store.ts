import { create } from 'zustand';
import { readRawStorage, writeRawStorage } from '../../core/storage';
import { DEFAULT_THEMES } from './palettes';
import type { ColorMode, ResolvedColorMode, ThemeState, ThemeStoreConfig } from './types';

export function getSystemColorMode(): ResolvedColorMode {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light';
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function resolveColorMode(mode: ColorMode): ResolvedColorMode {
  if (mode === 'system') {
    return getSystemColorMode();
  }
  return mode;
}

export function applyThemeToDom(themeId: string, colorMode: ColorMode): ResolvedColorMode {
  const resolved = resolveColorMode(colorMode);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-theme', themeId);
    document.documentElement.setAttribute('data-color-mode', resolved);
    if (resolved === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }
  return resolved;
}

const VALID_MODES: ColorMode[] = ['light', 'dark', 'system'];

export function createThemeStore(config: ThemeStoreConfig = {}) {
  const {
    themeStorageKey = 'app:theme',
    colorModeStorageKey = 'app:color-mode',
    defaultTheme = 'peach',
    defaultColorMode = 'light',
    themes = DEFAULT_THEMES,
  } = config;

  const storedTheme = readRawStorage(themeStorageKey);
  const initialTheme = storedTheme && themes.some((t) => t.id === storedTheme)
    ? storedTheme
    : defaultTheme;

  const storedMode = readRawStorage(colorModeStorageKey) as ColorMode | null;
  const initialColorMode: ColorMode = storedMode && VALID_MODES.includes(storedMode)
    ? storedMode
    : defaultColorMode;

  const initialResolved = applyThemeToDom(initialTheme, initialColorMode);

  const useThemeStore = create<ThemeState>((set, get) => ({
    theme: initialTheme,
    colorMode: initialColorMode,
    resolvedColorMode: initialResolved,
    themes,

    setTheme(themeId) {
      writeRawStorage(themeStorageKey, themeId);
      const resolved = applyThemeToDom(themeId, get().colorMode);
      set({ theme: themeId, resolvedColorMode: resolved });
    },

    setColorMode(mode) {
      writeRawStorage(colorModeStorageKey, mode);
      const resolved = applyThemeToDom(get().theme, mode);
      set({ colorMode: mode, resolvedColorMode: resolved });
    },

    cycleColorMode() {
      const current = get().colorMode;
      const next: ColorMode = current === 'light' ? 'dark' : current === 'dark' ? 'system' : 'light';
      get().setColorMode(next);
    },

    toggleDarkMode() {
      const next: ColorMode = get().resolvedColorMode === 'dark' ? 'light' : 'dark';
      get().setColorMode(next);
    },

    syncFromSystem() {
      const { theme, colorMode } = get();
      const resolved = applyThemeToDom(theme, colorMode);
      set({ resolvedColorMode: resolved });
    },
  }));

  // Listen for OS color scheme changes when in 'system' mode
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const listener = () => {
      if (useThemeStore.getState().colorMode === 'system') {
        useThemeStore.getState().syncFromSystem();
      }
    };
    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', listener);
    }
  }

  return useThemeStore;
}
