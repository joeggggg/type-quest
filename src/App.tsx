import React, { useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import { useProfileStore } from './store/profileStore';
import type { SoundSettings } from './types';
import { t } from './content/locales';
import { HomeScreen } from './screens/HomeScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { WorldMapScreen } from './screens/WorldMapScreen';
import { GameplayScreen } from './screens/GameplayScreen';
import { ResultScreen } from './screens/ResultScreen';
import { HistoryScreen } from './screens/HistoryScreen';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { AudioManager } from './utils/audio';
import { initializeGA, trackEvent } from './utils/analytics';

export const App: React.FC = () => {
  const { screen, setScreen } = useGameStore();
  const { getActiveProfile, profiles, activeProfileId } = useProfileStore();

  const activeProfile = getActiveProfile();
  const lang = activeProfile ? activeProfile.preferredLanguage : 'en';

  // Synchronize sound settings on profile change and handle autoplay unlock
  useEffect(() => {
    const settings: SoundSettings = activeProfile?.soundSettings || {
      sfxVolume: 1,
      bgmVolume: 1,
      muted: false,
      bgmEnabled: true,
      bgmTheme: 'nintendo' as const,
      textEffectsEnabled: true,
      selectedEffect: 'sparkle' as const,
    };

    // Attempt to apply/play (will fail silently if not interacted yet)
    AudioManager.applySoundSettings(settings);

    const handleInteraction = () => {
      AudioManager.applySoundSettings(settings);
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };

    window.addEventListener('click', handleInteraction);
    window.addEventListener('keydown', handleInteraction);

    return () => {
      window.removeEventListener('click', handleInteraction);
      window.removeEventListener('keydown', handleInteraction);
    };
  }, [activeProfileId]);

  // General app initialization and cleanup
  useEffect(() => {
    // Apply theme on boot
    const storedTheme = localStorage.getItem('type-quest:theme') || 'peach';
    document.documentElement.setAttribute('data-theme', storedTheme);

    // Initialize Google Analytics (will load script if consent has been granted)
    initializeGA();

    return () => AudioManager.stopBGM();
  }, []);

  // Track screen transitions in Google Analytics
  useEffect(() => {
    const activeScreen = profiles.length === 0 ? 'profile' : screen;
    trackEvent('screen_view', {
      screen_name: activeScreen,
      page_title: activeScreen.toUpperCase(),
      page_path: `/${activeScreen}`,
    });
  }, [screen, profiles.length]);

  const renderActiveScreen = () => {
    // Force hero profile creation first if none exists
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

  // Immersive typing round hides bottom navigation
  const showNav = activeProfile !== null && screen !== 'gameplay' && screen !== 'result';

  return (
    <div className="flex flex-col min-h-screen bg-[var(--color-bg-app)] text-[var(--color-text-primary)]">
      
      {/* Main Screen Content Canvas */}
      <main className="flex-1 pb-24">
        {renderActiveScreen()}
      </main>

      {/* Persistent bottom nav bar */}
      {showNav && (
        <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[var(--color-bg-card)] border-t-2 border-[var(--color-border)] shadow-lg flex items-center justify-around px-4 z-40 select-none">
          {/* Home */}
          <button
            onClick={() => setScreen('home')}
            className={`flex flex-col items-center justify-center w-16 h-16 rounded-[16px] font-black text-xs transition-colors gap-1 ${
              screen === 'home' ? 'text-[var(--color-brand)]' : 'text-slate-400 hover:text-[var(--color-brand)]'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
            </svg>
            <span>{t('home', lang)}</span>
          </button>

          {/* Play/WorldMap */}
          <button
            onClick={() => setScreen('worldmap')}
            className={`flex flex-col items-center justify-center w-16 h-16 rounded-[16px] font-black text-xs transition-colors gap-1 ${
              screen === 'worldmap' ? 'text-[var(--color-brand)]' : 'text-slate-400 hover:text-[var(--color-brand)]'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polygon points="10 8 16 12 10 16 10 8" />
            </svg>
            <span>{t('play', lang)}</span>
          </button>

          {/* Progress/History */}
          <button
            onClick={() => setScreen('history')}
            className={`flex flex-col items-center justify-center w-16 h-16 rounded-[16px] font-black text-xs transition-colors gap-1 ${
              screen === 'history' ? 'text-[var(--color-brand)]' : 'text-slate-400 hover:text-[var(--color-brand)]'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            <span>{t('progress', lang)}</span>
          </button>

          {/* Rewards/Achievements */}
          <button
            onClick={() => setScreen('achievements')}
            className={`flex flex-col items-center justify-center w-16 h-16 rounded-[16px] font-black text-xs transition-colors gap-1 ${
              screen === 'achievements' ? 'text-[var(--color-brand)]' : 'text-slate-400 hover:text-[var(--color-brand)]'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="8" r="7" />
              <polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88" />
            </svg>
            <span>{t('rewards', lang)}</span>
          </button>

          {/* Profile settings */}
          <button
            onClick={() => setScreen('profile')}
            className={`flex flex-col items-center justify-center w-16 h-16 rounded-[16px] font-black text-xs transition-colors gap-1 ${
              screen === 'profile' ? 'text-[var(--color-brand)]' : 'text-slate-400 hover:text-[var(--color-brand)]'
            }`}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            <span>{t('profile', lang)}</span>
          </button>
        </nav>
      )}

    </div>
  );
};
export default App;
