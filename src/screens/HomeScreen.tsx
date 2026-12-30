import React, { useState } from 'react';
import { useFeatureEnabled } from '@app-kit/features';
import { DarkModeToggle, ThemePicker } from '@app-kit/features/theme';
import { SoundControlPopover } from '@app-kit/features/audio';
import { LanguageToggle } from '@app-kit/features/i18n';
import { StorageNoticeBanner } from '@app-kit/features/profiles';
import {
  AdultGateModal,
  ConsentToggle,
  PrivacyInfoModal,
} from '@app-kit/features/parental-gate';
import {
  ADULT_GATE_ANSWER,
  appKit,
  BGM_TRACKS,
  LOCALE_OPTIONS,
  useThemeStore,
} from '../config/appKit';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { t } from '../content/locales';
import { toAudioSettings } from '../utils/audio';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { AvatarBubble } from '../components/AvatarBubble';
import { resolveAvatar } from '../content/avatars';
import { Logo } from '../components/Logo';
import type { Locale, SoundSettings } from '../types';

export const HomeScreen: React.FC = () => {
  const { setScreen } = useGameStore();
  const {
    getActiveProfile,
    profiles,
    updateSoundSettings,
    updateProfileLanguage,
    analyticsConsent,
    setAnalyticsConsent,
  } = useProfileStore();

  const { theme, themes, setTheme, colorMode, resolvedColorMode, toggleDarkMode } = useThemeStore();

  const i18nEnabled = useFeatureEnabled('i18n');
  const audioEnabled = useFeatureEnabled('audio');
  const themeEnabled = useFeatureEnabled('theme');
  const darkModeEnabled = useFeatureEnabled('darkMode');
  const parentalGateEnabled = useFeatureEnabled('parentalGate');
  const analyticsEnabled = useFeatureEnabled('analytics');

  const activeProfile = getActiveProfile();
  const [fallbackLang, setFallbackLang] = useState<Locale>('en');
  const lang: Locale = activeProfile ? activeProfile.preferredLanguage : fallbackLang;

  const [showAdultGate, setShowAdultGate] = useState(false);
  const [showGrownupsInfo, setShowGrownupsInfo] = useState(false);

  const soundSettings: SoundSettings = activeProfile?.soundSettings || {
    sfxVolume: 1,
    bgmVolume: 1,
    muted: false,
    bgmEnabled: true,
    bgmTheme: 'nintendo',
    textEffectsEnabled: true,
    selectedEffect: 'sparkle',
  };

  const handleLanguageChange = (selectedLang: Locale) => {
    setFallbackLang(selectedLang);
    if (activeProfile) {
      updateProfileLanguage(selectedLang);
    }
  };

  const handlePlayClick = () => {
    if (profiles.length === 0) {
      setScreen('profile');
    } else {
      setScreen('worldmap');
    }
  };

  const handleGrownupsClick = () => {
    if (parentalGateEnabled) {
      setShowAdultGate(true);
    } else {
      setShowGrownupsInfo(true);
    }
  };

  const activeAvatar = activeProfile ? resolveAvatar(activeProfile.avatarId) : null;

  return (
    <div className="flex flex-col items-center justify-between min-h-[calc(100vh-80px)] max-w-4xl mx-auto px-6 py-8">
      {/* Settings Row */}
      <div className="w-full flex flex-wrap justify-between items-center gap-3">
        {/* Left: Language & Sound controls */}
        <div className="flex items-center gap-2">
          {i18nEnabled && (
            <LanguageToggle
              locales={LOCALE_OPTIONS}
              activeLocale={lang}
              onChange={handleLanguageChange}
            />
          )}

          {audioEnabled && activeProfile && (
            <SoundControlPopover
              settings={toAudioSettings(soundSettings)}
              tracks={BGM_TRACKS}
              onChange={(patch) => {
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
              }}
              labels={{
                buttonTitle: lang === 'vi' ? 'Cài đặt âm thanh' : 'Sound Settings',
                music: lang === 'vi' ? '🎵 Nhạc nền' : '🎵 Music',
                musicStyle: lang === 'vi' ? 'Thể loại nhạc' : 'Music Style',
                musicVolume: lang === 'vi' ? 'Âm lượng nhạc' : 'Music Volume',
                sounds: lang === 'vi' ? '🔊 Hiệu ứng' : '🔊 Sounds',
                sfxVolume: lang === 'vi' ? 'Âm lượng hiệu ứng' : 'SFX Volume',
              }}
              extraContent={
                <>
                  <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2.5">
                    <span className="text-xs font-black uppercase tracking-wider">
                      {lang === 'vi' ? '✨ Hoạt ảnh' : '✨ Animations'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSoundSettings({
                          textEffectsEnabled: !soundSettings.textEffectsEnabled,
                        })
                      }
                      className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                        soundSettings.textEffectsEnabled
                          ? 'bg-[var(--color-brand)] text-white'
                          : 'bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)]'
                      }`}
                    >
                      {soundSettings.textEffectsEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {soundSettings.textEffectsEnabled && (
                    <div className="space-y-1.5 border-t border-[var(--color-border)] pt-2.5">
                      <span className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest">
                        {lang === 'vi' ? 'Kiểu hoạt ảnh' : 'Animation Style'}
                      </span>
                      <div className="grid grid-cols-3 gap-1">
                        {([
                          { id: 'sparkle', label: 'Sparkle' },
                          { id: 'ash', label: 'Ash' },
                          { id: 'fragment', label: 'Frag' },
                        ] as const).map((eff) => (
                          <button
                            key={eff.id}
                            type="button"
                            onClick={() => updateSoundSettings({ selectedEffect: eff.id })}
                            className={`py-1 rounded-lg border text-[9px] font-black transition-all text-center cursor-pointer ${
                              soundSettings.selectedEffect === eff.id
                                ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)] shadow-sm'
                                : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:opacity-90'
                            }`}
                          >
                            {eff.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              }
            />
          )}
        </div>

        {/* Right: Dark Mode Toggle + Playful Theme Selector */}
        <div className="flex items-center gap-2">
          {darkModeEnabled && (
            <DarkModeToggle
              colorMode={colorMode}
              resolvedColorMode={resolvedColorMode}
              onToggle={toggleDarkMode}
              labels={{
                light: t('light', lang),
                dark: t('dark', lang),
                system: t('system', lang),
              }}
            />
          )}
          {themeEnabled && (
            <ThemePicker themes={themes} selectedTheme={theme} onSelectTheme={setTheme} />
          )}
        </div>
      </div>

      {/* Main Branding Section */}
      <div className="flex flex-col items-center text-center my-6">
        <Logo size="xl" />
      </div>

      {/* Vector Hero Art */}
      <div className="w-64 h-64 flex items-center justify-center my-4 animate-bounce-slow">
        <svg width="220" height="220" viewBox="0 0 220 220" fill="none">
          <circle cx="110" cy="110" r="90" fill="url(#hero-circle-grad)" />
          <path d="M110 35l25 45H85z" fill="#FF8FB1" stroke="#F2779C" strokeWidth="3" />
          <rect x="95" y="80" width="30" height="60" rx="6" fill="#4AC3FF" stroke="#2FB6F2" strokeWidth="3" />
          <circle cx="110" cy="100" r="6" fill="#FFFFFF" />
          <path d="M90 120l-15 25h15z" fill="#FF6B4A" />
          <path d="M130 120l15 25h-15z" fill="#FF6B4A" />
          <path d="M105 145c0 8 5 15 5 15s5-7 5-15z" fill="#FFD23F" />
          <defs>
            <linearGradient id="hero-circle-grad" x1="110" y1="20" x2="110" y2="200" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.05" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Profile summary card if active profile exists */}
      {activeProfile && activeAvatar && (
        <Card className="flex items-center gap-4 w-full max-w-sm p-4 mb-6">
          <AvatarBubble avatar={activeAvatar} size="md" />
          <div className="flex-1 text-left">
            <h3 className="text-lg font-black text-[var(--color-text-primary)]">
              {activeProfile.name}
            </h3>
            <p className="text-sm font-bold text-[var(--color-brand)]">
              {t('level', lang)} {activeProfile.level} ({activeProfile.xp} XP)
            </p>
          </div>
          <button
            type="button"
            onClick={() => setScreen('profile')}
            className="text-xs font-black text-[var(--color-text-muted)] hover:text-[var(--color-brand)] transition-colors uppercase tracking-wider cursor-pointer"
          >
            {t('changeHero', lang)}
          </button>
        </Card>
      )}

      {/* Actions */}
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Button size="xl" onClick={handlePlayClick} variant="primary" className="text-2xl py-5 rounded-[24px]">
          {t('startAdventure', lang)}
        </Button>
        <Button variant="ghost" size="md" onClick={handleGrownupsClick}>
          {t('forGrownups', lang)}
        </Button>
      </div>

      {/* First-run local storage notice */}
      <StorageNoticeBanner
        storageKey={appKit.storageKey('first-run-ack')}
        message={t('storageAcknowledge', lang)}
        actionLabel={t('gotIt', lang)}
      />

      {/* Parental Challenge Modal */}
      <AdultGateModal
        open={showAdultGate}
        expectedAnswer={ADULT_GATE_ANSWER}
        labels={{
          title: t('adultTitle', lang),
          challenge: t('adultChallenge', lang),
          submit: t('gotIt', lang),
          error: t('adultFail', lang),
          cancel: t('cancel', lang),
        }}
        onSuccess={() => {
          setShowAdultGate(false);
          setShowGrownupsInfo(true);
        }}
        onCancel={() => setShowAdultGate(false)}
      />

      {/* Grown-ups Information Modal */}
      <PrivacyInfoModal
        open={showGrownupsInfo}
        title={t('forGrownups', lang)}
        closeLabel={lang === 'vi' ? 'Đóng' : 'Close Panel'}
        onClose={() => setShowGrownupsInfo(false)}
      >
        <p>Type Quest helps kids (6–12) learn typing through story missions.</p>
        <div className="bg-[var(--color-bg-subtle)] p-4 rounded-[16px] space-y-2 border border-[var(--color-border)]">
          <p>
            ⚡ <strong>What we store:</strong> nickname (&quot;hero name&quot;), chosen avatar, and gameplay progress (scores, stars, badges, practice history).
          </p>
          <p>
            📂 <strong>Where it is stored:</strong> only in this browser, on this device (local storage). It is never uploaded, never shared, and never used for advertising.
          </p>
          <p>
            🚫 <strong>What we DO NOT do:</strong> no accounts, no sign-in, no email, no birthdate, no location, no photos, no third-party tracking, no ads, no chat, no external links.
          </p>
        </div>

        {analyticsEnabled && (
          <ConsentToggle
            title={lang === 'vi' ? '📊 Giúp cải thiện TypeQuest?' : '📊 Help improve TypeQuest?'}
            description={
              lang === 'vi'
                ? 'Với sự cho phép của bạn, chúng tôi sẽ thu thập số liệu thống kê ẩn danh, không định danh để trò chơi trở nên tốt hơn. Không lưu tên, không theo dõi cá nhân, không quảng cáo.'
                : 'With your permission, we collect anonymous, non-identifying gameplay stats to make the game better. No names, no tracking, no ads — ever.'
            }
            checked={analyticsConsent === 'granted'}
            onChange={(checked) => setAnalyticsConsent(checked ? 'granted' : 'denied')}
          />
        )}

        <div className="bg-[var(--color-bg-subtle)] p-4 rounded-[16px] space-y-2 border border-[var(--color-border)] text-xs">
          <p className="font-black text-[var(--color-text-primary)] uppercase tracking-wider">
            ⚖️ {lang === 'vi' ? 'Giấy phép & Bản quyền' : 'Licenses & Attributions'}
          </p>
          <p>
            <strong>Avatars:</strong> The avatar style{' '}
            <a
              href="https://www.dicebear.com/styles/adventurer-neutral/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-brand)] underline"
            >
              Adventurer Neutral
            </a>{' '}
            is a remix of &quot;Adventurer Neutral&quot; by{' '}
            <a
              href="https://www.instagram.com/lischi_art/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-brand)] underline"
            >
              Lisa Wischofsky
            </a>
            , licensed under{' '}
            <a
              href="https://creativecommons.org/licenses/by/4.0/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[var(--color-brand)] underline"
            >
              CC BY 4.0
            </a>
            .
          </p>
          <p>
            <strong>Music:</strong> Background music tracks provided by local assets under standard audio loop usage permissions.
          </p>
        </div>

        <p>
          🔧 <strong>Your controls:</strong> you can clear all saved progress anytime via Profile → &quot;Clear My Data.&quot;
        </p>
      </PrivacyInfoModal>
    </div>
  );
};

export default HomeScreen;
