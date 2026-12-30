import { describe, it, expect, beforeEach } from 'vitest';
import { defineAppKit, createSafeStorage } from '../index';
import { createThemeStore, DEFAULT_THEMES } from '../features/theme';
import { buildDiceBearUrl, isAvatarUnlocked, resolveAvatar } from '../features/avatar';
import type { AvatarItem } from '../features/avatar';
import { validateProfileInput } from '../features/profiles';
import { COMMON_STRINGS, createTranslator } from '../features/i18n';

function createMemoryStorage() {
  const store: Record<string, string> = {};
  return {
    getItem(key: string) {
      return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
    },
    setItem(key: string, value: string) {
      store[key] = String(value);
    },
    removeItem(key: string) {
      delete store[key];
    },
    clear() {
      for (const k of Object.keys(store)) delete store[k];
    },
  };
}

describe('@app-kit/features', () => {
  let mockStorage: ReturnType<typeof createMemoryStorage>;
  let attrs: Record<string, string>;
  let classes: Set<string>;

  beforeEach(() => {
    mockStorage = createMemoryStorage();
    attrs = {};
    classes = new Set();

    globalThis.localStorage = mockStorage as unknown as Storage;
    globalThis.window = {
      matchMedia: () => ({
        matches: false,
        addEventListener: () => {},
      }),
    } as unknown as Window & typeof globalThis;
    globalThis.document = {
      documentElement: {
        setAttribute(k: string, v: string) {
          attrs[k] = v;
        },
        classList: {
          add(c: string) {
            classes.add(c);
          },
          remove(c: string) {
            classes.delete(c);
          },
        },
      },
    } as unknown as Document;
  });

  describe('Core feature registry', () => {
    it('defaults all features to enabled and allows selective opt-out', () => {
      const kit = defineAppKit({
        appId: 'my-product',
        appName: 'My Product',
        features: {
          darkMode: true,
          parentalGate: false,
          audio: { enabled: false },
        },
      });

      expect(kit.isEnabled('darkMode')).toBe(true);
      expect(kit.isEnabled('theme')).toBe(true);
      expect(kit.isEnabled('parentalGate')).toBe(false);
      expect(kit.isEnabled('audio')).toBe(false);
      expect(kit.storageKey('theme')).toBe('my-product:theme');
    });

    it('persists and loads versioned data via createSafeStorage', () => {
      const storage = createSafeStorage<{ count: number }>({
        key: 'test:v1',
        schemaVersion: 1,
        fallback: { count: 0 },
      });

      expect(storage.load()).toEqual({ count: 0 });
      storage.save({ count: 42 });
      expect(storage.load().count).toBe(42);
      storage.clear();
      expect(storage.load()).toEqual({ count: 0 });
    });
  });

  describe('Theme & Dark Mode', () => {
    it('switches palette and toggles light/dark/system mode and updates DOM attributes', () => {
      const useTheme = createThemeStore({
        themeStorageKey: 'demo:theme',
        colorModeStorageKey: 'demo:mode',
        defaultTheme: 'peach',
        defaultColorMode: 'light',
        themes: DEFAULT_THEMES,
      });

      expect(attrs['data-theme']).toBe('peach');
      expect(attrs['data-color-mode']).toBe('light');
      expect(classes.has('dark')).toBe(false);

      useTheme.getState().toggleDarkMode();
      expect(useTheme.getState().resolvedColorMode).toBe('dark');
      expect(attrs['data-color-mode']).toBe('dark');
      expect(classes.has('dark')).toBe(true);
      expect(mockStorage.getItem('demo:mode')).toBe('dark');

      useTheme.getState().setTheme('lavender');
      expect(useTheme.getState().theme).toBe('lavender');
      expect(attrs['data-theme']).toBe('lavender');
      expect(mockStorage.getItem('demo:theme')).toBe('lavender');

      useTheme.getState().setColorMode('system');
      expect(useTheme.getState().colorMode).toBe('system');
      expect(useTheme.getState().resolvedColorMode).toBe('light');
      expect(classes.has('dark')).toBe(false);
    });
  });

  describe('Avatar & DiceBear Mixer', () => {
    const presets: AvatarItem[] = [
      { id: 'a1', name: 'Starter', icon: '/a1.svg', color: '#fff', unlocked: true },
      { id: 'a2', name: 'Pro', icon: '/a2.svg', color: '#000', unlocked: false, levelRequired: 5 },
    ];

    it('resolves preset, custom URL, and unlock levels', () => {
      expect(resolveAvatar('a1', presets).name).toBe('Starter');
      expect(resolveAvatar('https://api.dicebear.com/9.x/adventurer/svg?seed=hero', presets).icon).toContain(
        'dicebear.com'
      );
      expect(isAvatarUnlocked('a2', 3, presets)).toBe(false);
      expect(isAvatarUnlocked('a2', 5, presets)).toBe(true);
    });

    it('builds valid DiceBear URLs for custom mixes', () => {
      const url = buildDiceBearUrl({
        skin: 'f2d3b1',
        hair: 'none',
        hairColor: '0e0e0e',
        eyes: 'variant01',
        eyebrows: 'variant01',
        mouth: 'variant02',
        glasses: 'variant01',
      });

      expect(url).toContain('hairProbability=0');
      expect(url).toContain('glasses=variant01&glassesProbability=100');
    });
  });

  describe('Profiles & i18n', () => {
    it('validates profile name length and max profile cap', () => {
      expect(validateProfileInput('   ', 0)).toEqual({ valid: false, error: 'nameRequired' });
      expect(validateProfileInput('12345678901234567', 0)).toEqual({
        valid: false,
        error: 'nameTooLong',
      });
      expect(validateProfileInput('Alex', 5, { maxProfiles: 5 })).toEqual({
        valid: false,
        error: 'maxProfiles',
      });
      expect(validateProfileInput('Alex', 2)).toEqual({ valid: true });
    });

    it('interpolates parameters and merges common + app translations', () => {
      const t = createTranslator<'en' | 'vi'>(
        [
          COMMON_STRINGS,
          {
            greeting: { en: 'Hello {name}, level {lvl}!', vi: 'Chào {name}, cấp {lvl}!' },
          },
        ],
        'en'
      );

      expect(t('dark', 'vi')).toBe('Tối');
      expect(t('greeting', 'en', { name: 'Leo', lvl: 3 })).toBe('Hello Leo, level 3!');
      expect(t('greeting', 'vi', { name: 'Leo', lvl: 3 })).toBe('Chào Leo, cấp 3!');
    });
  });
});
