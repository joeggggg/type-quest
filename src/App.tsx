import React, { useCallback, useEffect, useMemo } from 'react';
import { AppKitProvider, useFeatureEnabled } from '@app-kit/features';
import { RetroMiniPlayer, useAudioAutoplayUnlock } from '@app-kit/features/audio';
import type { AudioSettings } from '@app-kit/features/audio';
import { useScreenTracking } from '@app-kit/features/analytics';
import { BottomNav } from '@app-kit/features/ui';
import type { BottomNavItem } from '@app-kit/features/ui';
import { appAnalytics, appAudioManager, appKit, BGM_TRACKS, useThemeStore } from './config/appKit';
import { useGameStore } from './store/gameStore';
import { useProfileStore } from './store/profileStore';
import type { GameScreen, SoundSettings } from './types';
import { t } from './content/locales';
import { toAudioSettings } from './utils/audio';
import { HomeScreen } from './screens/HomeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { WorldMapScreen } from './screens/WorldMapScreen';
import { GameplayScreen } from './screens/GameplayScreen';
import { ResultScreen } from './screens/ResultScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { AchievementsScreen } from './screens/AchievementsScreen';

const DEFAULT_SOUND: SoundSettings = {
  sfxVolume: 1,
  bgmVolume: 1,
  muted: false,
  bgmEnabled: true,
  bgmTheme: 'nintendo',
  textEffectsEnabled: true,
  selectedEffect: 'sparkle',
};

const AppShell: React.FC = () => {
  const { screen, setScreen } = useGameStore();
  const { getActiveProfile, profiles, updateSoundSettings } = useProfileStore();
  const syncFromSystem = useThemeStore((s) => s.syncFromSystem);

  const audioEnabled = useFeatureEnabled('audio');
  const analyticsEnabled = useFeatureEnabled('analytics');

  const activeProfile = getActiveProfile();
  const lang = activeProfile ? activeProfile.preferredLanguage : 'en';

  const audioSettings = useMemo(
    () => toAudioSettings(activeProfile?.soundSettings || DEFAULT_SOUND),
    [activeProfile?.soundSettings]
  );

  const handleAudioPatch = useCallback(
    (patch: Partial<AudioSettings>) => {
      updateSoundSettings({
        ...(patch.bgmEnabled !== undefined ? { bgmEnabled: patch.bgmEnabled } : {}),
        ...(patch.muted !== undefined ? { muted: patch.muted } : {}),
        ...(patch.bgmVolume !== undefined ? { bgmVolume: patch.bgmVolume } : {}),
        ...(patch.sfxVolume !== undefined ? { sfxVolume: patch.sfxVolume } : {}),
        ...(patch.shuffle !== undefined ? { shuffle: patch.shuffle } : {}),
        ...(patch.bgmTrack !== undefined
          ? { bgmTheme: patch.bgmTrack as SoundSettings['bgmTheme'] }
          : {}),
      });
    },
    [updateSoundSettings]
  );

  const handleAutoAdvanceTrack = useCallback(
    (nextTrackId: string) => {
      updateSoundSettings({ bgmTheme: nextTrackId as SoundSettings['bgmTheme'] });
    },
    [updateSoundSettings]
  );

  useAudioAutoplayUnlock(appAudioManager, audioSettings, audioEnabled, handleAutoAdvanceTrack);

  useEffect(() => {
    syncFromSystem();
    if (analyticsEnabled) {
      appAnalytics.initialize();
    }
    return () => appAudioManager.stopBGM();
  }, [syncFromSystem, analyticsEnabled]);

  const activeScreen = profiles.length === 0 ? 'profile' : screen;
  useScreenTracking(appAnalytics, activeScreen, analyticsEnabled);

  const renderActiveScreen = () => {
    if (profiles.length === 0) {
      return <ProfileScreen />;
    }

    switch (screen) {
      case 'home':
        return <HomeScreen />;
      case 'profile':
        return <ProfileScreen />;
      case 'worldmap':
        return <WorldMapScreen />;
      case 'gameplay':
        return <GameplayScreen />;
      case 'result':
        return <ResultScreen />;
      case 'history':
        return <HistoryScreen />;
      case 'achievements':
        return <AchievementsScreen />;
      default:
        return <HomeScreen />;
    }
  };

  const navItems: BottomNavItem<GameScreen>[] = useMemo(
    () => [
      {
        id: 'home',
        label: t('home', lang),
        icon: (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
            <polyline points="9 22 9 12 15 12 15 22" />
          </svg>
        ),
      },
      {
        id: 'worldmap',
        label: t('play', lang),
        icon: (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polygon points="10 8 16 12 10 16 10 8" />
          </svg>
        ),
      },
      {
        id: 'history',
        label: t('progress', lang),
        icon: (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
          </svg>
        ),
      },
      {
        id: 'achievements',
        label: t('rewards', lang),
        icon: (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="8" r="7" />
            <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
          </svg>
        ),
      },
      {
        id: 'profile',
        label: t('profile', lang),
        icon: (
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
            <circle cx="12" cy="7" r="4" />
          </svg>
        ),
      },
    ],
    [lang]
  );

  const showNav = activeProfile !== null && screen !== 'gameplay' && screen !== 'result';

  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-bg-app)] text-[var(--color-text-primary)]">
      <main className="flex-1 pb-24">{renderActiveScreen()}</main>

      {/* Compact 90's Retro Mini MP3 Player — accessible everywhere including active gameplay */}
      {audioEnabled && activeProfile !== null && (
        <div
          className={`fixed right-4 ${
            showNav ? 'bottom-24 z-[45]' : 'bottom-4 z-[52]'
          }`}
        >
          <RetroMiniPlayer
            settings={audioSettings}
            tracks={BGM_TRACKS}
            onChange={handleAudioPatch}
            brandLabel="TQ-MP3"
            preserveFocus
            labels={
              lang === 'vi'
                ? {
                    prev: 'Bài trước',
                    play: 'Phát nhạc',
                    pause: 'Tạm dừng nhạc',
                    next: 'Bài tiếp theo',
                    shuffle: 'Phát ngẫu nhiên',
                    shuffleNow: 'NGẪU NHIÊN',
                    playlist: 'Danh sách nhạc',
                    mute: 'Tắt tiếng',
                    unmute: 'Bật tiếng',
                    minimize: 'Thu nhỏ máy phát',
                    expand: 'Mở máy phát nhạc',
                  }
                : undefined
            }
          />
        </div>
      )}

      {showNav && <BottomNav items={navItems} activeId={screen} onSelect={setScreen} />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppKitProvider kit={appKit}>
      <AppShell />
    </AppKitProvider>
  );
};

export default App;
