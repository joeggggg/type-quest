# `@app-kit/features`

Reusable, feature-managed React + Vite + Zustand building blocks extracted from **Type Quest** so you can drop them into another product with minimal setup.

## Included Features (Subpath Exports)

| Feature | Import Path | What It Provides |
|---|---|---|
| **Core Registry** | `@app-kit/features` | `defineAppKit`, `AppKitProvider`, `useAppKit`, `useFeatureEnabled`, `createSafeStorage` |
| **Theme + Dark Mode** | `@app-kit/features/theme` | `createThemeStore`, `ThemePicker`, `DarkModeToggle`, `DEFAULT_THEMES`, `applyThemeToDom`, `@app-kit/features/theme/styles.css` |
| **Audio (BGM + SFX)** | `@app-kit/features/audio` | `createAudioManager`, `useAudioAutoplayUnlock`, `SoundControlPopover`, `RetroMiniPlayer` (compact 90's MP3 deck with shuffle/prev/next), `pickRandomTrackId`, `getNextTrackId`, `getPrevTrackId` |
| **Avatar + Mixer** | `@app-kit/features/avatar` | `AvatarBubble`, `AvatarPickerModal`, `AvatarMixer`, `resolveAvatar`, `isAvatarUnlocked`, `buildDiceBearUrl` |
| **Profiles & Storage** | `@app-kit/features/profiles` | `validateProfileInput`, `generateProfileId`, `StorageNoticeBanner`, `createSafeStorage` |
| **i18n** | `@app-kit/features/i18n` | `createTranslator`, `COMMON_STRINGS`, `LanguageToggle` |
| **Parental Gate** | `@app-kit/features/parental-gate` | `AdultGateModal`, `ConfirmModal`, `ConsentToggle`, `PrivacyInfoModal` |
| **Analytics (GA4)** | `@app-kit/features/analytics` | `createAnalytics`, `useScreenTracking` |
| **UI Primitives** | `@app-kit/features/ui` | `Button`, `Card`, `ProgressBar`, `StarRating`, `CoinCounter`, `BottomNav` |

## Applying to Another Product

1. **Add the package** (from a shared monorepo, local `file:../packages/app-kit`, or private registry):
   ```json
   {
     "dependencies": {
       "@app-kit/features": "0.1.0"
     }
   }
   ```
2. **Import the theme CSS tokens** in your main CSS file (with Tailwind v4, include `@source` so utility classes inside the package are scanned):
   ```css
   @import "tailwindcss";
   @source "../../packages/app-kit/src";
   @import "@app-kit/features/theme/styles.css";
   ```
3. **Define your product's enabled features** in one config file (e.g. `src/config/appKit.ts`):
   ```ts
   import { defineAppKit } from '@app-kit/features';
   import { createThemeStore, DEFAULT_THEMES } from '@app-kit/features/theme';
   import { createAudioManager } from '@app-kit/features/audio';

   export const appKit = defineAppKit({
     appId: 'my-other-app',
     appName: 'My Other App',
     features: {
       theme: true,
       darkMode: true,
       audio: true,
       avatar: true,
       profiles: true,
       i18n: true,
       parentalGate: false, // disable any feature you don't need
       analytics: true,
     },
   });

   export const useThemeStore = createThemeStore({
     themeStorageKey: appKit.storageKey('theme'),
     colorModeStorageKey: appKit.storageKey('color-mode'),
     defaultTheme: 'lavender',
     defaultColorMode: 'system',
     themes: DEFAULT_THEMES,
   });

   export const AudioManager = createAudioManager({
     tracks: [
       { id: 'ambient', label: 'Ambient', url: '/music/ambient.mp3' },
     ],
     defaultTrack: 'ambient',
   });
   ```
4. **Wrap your app** with `<AppKitProvider kit={appKit}>` and use `useFeatureEnabled('darkMode')` (etc.) to render feature controls conditionally.
