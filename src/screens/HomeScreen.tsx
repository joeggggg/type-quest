import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { t } from '../content/locales';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { AvatarBubble } from '../components/AvatarBubble';
import { AVATARS, resolveAvatar } from '../content/avatars';
import { Logo } from '../components/Logo';
import type { AppTheme } from '../types';

export const HomeScreen: React.FC = () => {
  const { setScreen } = useGameStore();
  const { getActiveProfile, profiles, updateSoundSettings, analyticsConsent, setAnalyticsConsent } = useProfileStore();
  
  const activeProfile = getActiveProfile();
  
  // Local state for settings panel
  const [lang, setLang] = useState<'en' | 'vi'>('en');
  const [theme, setTheme] = useState<AppTheme>('peach');
  const [showAdultGate, setShowAdultGate] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [showGrownupsInfo, setShowGrownupsInfo] = useState(false);
  const [showStorageAck, setShowStorageAck] = useState(false);
  const [showSoundPanel, setShowSoundPanel] = useState(false);


  // Sync state with active profile preferences
  useEffect(() => {
    if (activeProfile) {
      setLang(activeProfile.preferredLanguage);
    }
  }, [activeProfile]);

  const soundSettings = activeProfile?.soundSettings || {
    sfxVolume: 1,
    bgmVolume: 1,
    muted: false,
    bgmEnabled: true,
    bgmTheme: 'nintendo' as const,
    textEffectsEnabled: true,
    selectedEffect: 'sparkle' as const,
  };

  const handleToggleMusic = () => {
    updateSoundSettings({ bgmEnabled: !soundSettings.bgmEnabled });
  };

  const handleToggleSfx = () => {
    updateSoundSettings({ muted: !soundSettings.muted });
  };

  const handleBgmThemeChange = (nextTheme: 'lofi' | 'nintendo' | 'sunny' | 'cozy') => {
    updateSoundSettings({ bgmTheme: nextTheme });
  };

  const handleToggleTextEffects = () => {
    updateSoundSettings({ textEffectsEnabled: !soundSettings.textEffectsEnabled });
  };

  const handleEffectTypeChange = (nextEffect: 'ash' | 'sparkle' | 'fragment') => {
    updateSoundSettings({ selectedEffect: nextEffect });
  };


  // Read language and theme from HTML nodes on boot
  useEffect(() => {
    const isFirstRun = !localStorage.getItem('type-quest:first-run-ack');
    if (isFirstRun) {
      setShowStorageAck(true);
    }
    const currentTheme = (localStorage.getItem('type-quest:theme') || 'peach') as AppTheme;
    setTheme(currentTheme);
    document.documentElement.setAttribute('data-theme', currentTheme);
  }, []);

  const handleLanguageToggle = (selectedLang: 'en' | 'vi') => {
    setLang(selectedLang);
    // If active profile exists, save choice
    if (activeProfile) {
      activeProfile.preferredLanguage = selectedLang;
    }
  };

  const handleThemeChange = (nextTheme: AppTheme) => {
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('type-quest:theme', nextTheme);
  };

  const handlePlayClick = () => {
    if (profiles.length === 0) {
      setScreen('profile'); // Forces hero creation first
    } else {
      setScreen('worldmap');
    }
  };

  const handleGrownupsClick = () => {
    setShowAdultGate(true);
    setGateInput('');
    setGateError(false);
  };

  const handleGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateInput === '2026') {
      setShowAdultGate(false);
      setShowGrownupsInfo(true);
    } else {
      setGateError(true);
      setGateInput('');
    }
  };

  const dismissStorageAck = () => {
    localStorage.setItem('type-quest:first-run-ack', 'true');
    setShowStorageAck(false);
  };

  const activeAvatar = activeProfile ? resolveAvatar(activeProfile.avatarId) : null;

  return (
    <div className="flex flex-col items-center justify-between min-h-[calc(100vh-80px)] max-w-4xl mx-auto px-6 py-8">
      
      {/* Settings Row */}
      <div className="w-full flex justify-between items-center gap-4">
        {/* Left: Language & Sound controls */}
        <div className="flex items-center gap-2">
          {/* Language selector */}
          <div className="flex bg-slate-200 p-1 rounded-full text-sm font-bold shadow-sm">
            <button
              onClick={() => handleLanguageToggle('en')}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                lang === 'en' ? 'bg-[var(--color-brand)] text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              EN
            </button>
            <button
              onClick={() => handleLanguageToggle('vi')}
              className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                lang === 'vi' ? 'bg-[var(--color-brand)] text-white shadow-sm' : 'text-slate-600'
              }`}
            >
              VI
            </button>
          </div>

          {/* Sound / Music controller widget */}
          {activeProfile && (
            <div className="relative">
              <button
                onClick={() => setShowSoundPanel(!showSoundPanel)}
                className={`p-2 bg-slate-200 hover:bg-slate-300 rounded-full cursor-pointer transition-all flex items-center justify-center text-sm shadow-sm ${
                  showSoundPanel ? 'ring-2 ring-slate-400' : ''
                }`}
                title={lang === 'vi' ? 'Cài đặt âm thanh' : 'Sound Settings'}
                aria-label="Toggle sound panel"
              >
                {soundSettings.bgmEnabled && !soundSettings.muted ? '🔊' : '🔇'}
              </button>

              {/* Sound panel popover card */}
              {showSoundPanel && (
                <div className="absolute top-11 left-0 z-50 mt-1 w-56 bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-4 space-y-3.5 text-left animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                      {lang === 'vi' ? '🎵 Nhạc nền' : '🎵 Music'}
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleMusic}
                      className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                        soundSettings.bgmEnabled ? 'bg-[var(--color-brand)] text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {soundSettings.bgmEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {/* BGM Theme Grid */}
                  {soundSettings.bgmEnabled && (
                    <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        {lang === 'vi' ? 'Thể loại nhạc' : 'Music Style'}
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {([
                          { id: 'nintendo', label: '👾 Retro' },
                          { id: 'lofi', label: '🎧 Lofi' },
                          { id: 'sunny', label: '☀️ Sunny' },
                          { id: 'cozy', label: '🏡 Cozy' },
                        ] as const).map((track) => (
                          <button
                            key={track.id}
                            type="button"
                            onClick={() => handleBgmThemeChange(track.id)}
                            className={`py-1.5 px-1 rounded-xl border text-[10px] font-black transition-all text-center cursor-pointer ${
                              soundSettings.bgmTheme === track.id
                                ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {track.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                      {lang === 'vi' ? '🔊 Hiệu ứng' : '🔊 Sounds'}
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleSfx}
                      className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                        !soundSettings.muted ? 'bg-[var(--color-brand)] text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {!soundSettings.muted ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 pt-2.5">
                    <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                      {lang === 'vi' ? '✨ Hoạt ảnh' : '✨ Animations'}
                    </span>
                    <button
                      type="button"
                      onClick={handleToggleTextEffects}
                      className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                        soundSettings.textEffectsEnabled ? 'bg-[var(--color-brand)] text-white' : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {soundSettings.textEffectsEnabled ? 'ON' : 'OFF'}
                    </button>
                  </div>

                  {soundSettings.textEffectsEnabled && (
                    <div className="space-y-1.5 border-t border-slate-100 pt-2.5">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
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
                            onClick={() => handleEffectTypeChange(eff.id)}
                            className={`py-1 rounded-lg border text-[9px] font-black transition-all text-center cursor-pointer ${
                              soundSettings.selectedEffect === eff.id
                                ? 'bg-slate-800 text-white border-slate-800 shadow-sm'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {eff.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Playful Theme Selector dots */}
        <div className="flex items-center gap-2 bg-slate-200 p-1.5 rounded-full shadow-inner shadow-slate-300">
          {[
            { id: 'peach', label: 'Peach', color: 'bg-[#FF6B4A]' },
            { id: 'meadow', label: 'Meadow', color: 'bg-[#FFB800]' },
            { id: 'bubblegum', label: 'Pink', color: 'bg-[#FF5E8C]' },
            { id: 'mint', label: 'Mint', color: 'bg-[#27C274]' },
            { id: 'lavender', label: 'Lavender', color: 'bg-[#8B5CF6]' },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => handleThemeChange(item.id as AppTheme)}
              title={item.label}
              className={`w-6 h-6 rounded-full cursor-pointer transition-all ${item.color} hover:scale-110 ${
                theme === item.id 
                  ? 'ring-2 ring-slate-700 ring-offset-1 scale-110 shadow-sm' 
                  : 'opacity-70 hover:opacity-100'
              }`}
              aria-label={`Switch theme to ${item.label}`}
            />
          ))}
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
          {/* Spaceship */}
          <path d="M110 35l25 45H85z" fill="#FF8FB1" stroke="#F2779C" strokeWidth="3" />
          <rect x="95" y="80" width="30" height="60" rx="6" fill="#4AC3FF" stroke="#2FB6F2" strokeWidth="3" />
          <circle cx="110" cy="100" r="6" fill="#FFFFFF" />
          <path d="M90 120l-15 25h15z" fill="#FF6B4A" />
          <path d="M130 120l15 25h-15z" fill="#FF6B4A" />
          {/* Flame */}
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
        <Card className="flex items-center gap-4 w-full max-w-sm p-4 bg-slate-50/50 mb-6 border-[var(--color-border)]">
          <AvatarBubble avatar={activeAvatar} size="md" />
          <div className="flex-1 text-left">
            <h3 className="text-lg font-black text-slate-800">{activeProfile.name}</h3>
            <p className="text-sm font-bold text-[var(--color-brand)]">
              {t('level', lang)} {activeProfile.level} ({activeProfile.xp} XP)
            </p>
          </div>
          <button
            onClick={() => setScreen('profile')}
            className="text-xs font-black text-slate-400 hover:text-[var(--color-brand)] transition-colors uppercase tracking-wider"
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

      {/* Storage Acknowledgement Banner */}
      {showStorageAck && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-indigo-600 text-white z-50 text-center font-bold flex flex-col sm:flex-row items-center justify-center gap-3">
          <span>{t('storageAcknowledge', lang)}</span>
          <Button variant="secondary" onClick={dismissStorageAck}>
            {t('gotIt', lang)}
          </Button>
        </div>
      )}

      {/* Grownups Challenge Modal */}
      {showAdultGate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-white border-[var(--color-border)]">
            <h3 className="text-2xl font-black text-slate-800 mb-4">{t('adultTitle', lang)}</h3>
            <p className="text-slate-600 font-bold mb-4">{t('adultChallenge', lang)}</p>
            <form onSubmit={handleGateSubmit} className="flex gap-2 mb-4">
              <input
                type="number"
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="YYYY"
                maxLength={4}
                className="flex-1 p-3 border-2 border-slate-300 rounded-[12px] text-center font-bold text-lg focus:outline-none focus:border-[var(--color-brand)]"
                autoFocus
              />
              <Button type="submit">{t('gotIt', lang)}</Button>
            </form>
            {gateError && <p className="text-red-500 font-bold text-sm mb-4">{t('adultFail', lang)}</p>}
            <button
              onClick={() => setShowAdultGate(false)}
              className="text-sm font-bold text-slate-400 hover:text-slate-600 w-full text-center"
            >
              Cancel
            </button>
          </Card>
        </div>
      )}

      {/* Grown-ups Information Modal */}
      {showGrownupsInfo && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-lg bg-white border-[var(--color-border)] max-h-[85vh] overflow-y-auto">
            <h3 className="text-2xl font-black text-slate-800 mb-4">{t('forGrownups', lang)}</h3>
            <div className="text-left text-sm font-bold text-slate-600 space-y-4 mb-6">
              <p>Type Quest helps kids (6–12) learn typing through story missions.</p>
              <div className="bg-slate-50 p-4 rounded-[16px] space-y-2 border border-slate-100">
                <p>⚡ <strong>What we store:</strong> nickname ("hero name"), chosen avatar, and gameplay progress (scores, stars, badges, practice history).</p>
                <p>📂 <strong>Where it is stored:</strong> only in this browser, on this device (local storage). It is never uploaded, never shared, and never used for advertising.</p>
                <p>🚫 <strong>What we DO NOT do:</strong> no accounts, no sign-in, no email, no birthdate, no location, no photos, no third-party tracking, no ads, no chat, no external links.</p>
              </div>

              {/* Anonymous Analytics Opt-In Toggle */}
              <div className="bg-indigo-50/50 p-4 rounded-[16px] border border-indigo-100 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-black text-indigo-900">
                    {lang === 'vi' ? '📊 Giúp cải thiện TypeQuest?' : '📊 Help improve TypeQuest?'}
                  </span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={analyticsConsent === 'granted'}
                      onChange={(e) => setAnalyticsConsent(e.target.checked ? 'granted' : 'denied')}
                    />
                    <div className="w-11 h-6 bg-slate-350 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:width-5 after:w-5 after:transition-all peer-checked:bg-indigo-650"></div>
                  </label>
                </div>
                <p className="text-xs font-bold text-indigo-700/80 leading-relaxed">
                  {lang === 'vi' 
                    ? 'Với sự cho phép của bạn, chúng tôi sẽ thu thập số liệu thống kê ẩn danh, không định danh để trò chơi trở nên tốt hơn. Không lưu tên, không theo dõi cá nhân, không quảng cáo.' 
                    : 'With your permission, we collect anonymous, non-identifying gameplay stats to make the game better. No names, no tracking, no ads — ever.'}
                </p>
              </div>

              {/* Licenses & Attributions */}
              <div className="bg-slate-50 p-4 rounded-[16px] space-y-2 border border-slate-100 text-xs">
                <p className="font-black text-slate-800 uppercase tracking-wider">
                  ⚖️ {lang === 'vi' ? 'Giấy phép & Bản quyền' : 'Licenses & Attributions'}
                </p>
                <p>
                  <strong>Avatars:</strong> The avatar style <a href="https://www.dicebear.com/styles/adventurer-neutral/" target="_blank" rel="noopener noreferrer" className="text-indigo-650 underline">Adventurer Neutral</a> is a remix of "Adventurer Neutral" by <a href="https://www.instagram.com/lischi_art/" target="_blank" rel="noopener noreferrer" className="text-indigo-650 underline">Lisa Wischofsky</a>, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="text-indigo-650 underline">CC BY 4.0</a>.
                </p>
                <p>
                  <strong>Music:</strong> Background music tracks provided by local assets under standard audio loop usage permissions.
                </p>
              </div>

              <p>🔧 <strong>Your controls:</strong> you can clear all saved progress anytime via Profile → "Clear My Data."</p>
            </div>
            <Button className="w-full" onClick={() => setShowGrownupsInfo(false)}>Close Panel</Button>
          </Card>
        </div>
      )}
      
    </div>
  );
};
export default HomeScreen;
