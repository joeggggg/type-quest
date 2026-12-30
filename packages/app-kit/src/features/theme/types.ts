export type BuiltInThemeId = 'peach' | 'meadow' | 'bubblegum' | 'mint' | 'lavender';

export type ColorMode = 'light' | 'dark' | 'system';

export type ResolvedColorMode = 'light' | 'dark';

export interface ThemePaletteOption {
  id: string;
  label: string;
  swatchColor: string;
}

export interface ThemeStoreConfig {
  /** Storage key for selected palette, e.g. "type-quest:theme" */
  themeStorageKey?: string;
  /** Storage key for color mode, e.g. "type-quest:color-mode" */
  colorModeStorageKey?: string;
  defaultTheme?: string;
  defaultColorMode?: ColorMode;
  themes?: ThemePaletteOption[];
}

export interface ThemeState {
  theme: string;
  colorMode: ColorMode;
  resolvedColorMode: ResolvedColorMode;
  themes: ThemePaletteOption[];
  setTheme: (themeId: string) => void;
  setColorMode: (mode: ColorMode) => void;
  cycleColorMode: () => void;
  toggleDarkMode: () => void;
  syncFromSystem: () => void;
}
