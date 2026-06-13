import React, { useState, useEffect } from 'react';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { t } from '../content/locales';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { AvatarBubble } from '../components/AvatarBubble';
import { AVATARS } from '../content/avatars';

export const HomeScreen: React.FC = () => {
  const { setScreen, startRound } = useGameStore();
  const { getActiveProfile, selectProfile, profiles } = useProfileStore();
  
  const activeProfile = getActiveProfile();
  
  // Local state for settings panel
  const [lang, setLang] = useState<'en' | 'vi'>('en');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showAdultGate, setShowAdultGate] = useState(false);
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);
  const [showGrownupsInfo, setShowGrownupsInfo] = useState(false);
  const [showStorageAck, setShowStorageAck] = useState(false);

  // Sync state with active profile preferences
  useEffect(() => {
    if (activeProfile) {
      setLang(activeProfile.preferredLanguage);
    }
  }, [activeProfile]);

  // Read language and theme from HTML nodes on boot
  useEffect(() => {
    const isFirstRun = !localStorage.getItem('type-quest:first-run-ack');
    if (isFirstRun) {
      setShowStorageAck(true);
    }
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    setTheme(currentTheme as 'light' | 'dark');
  }, []);

  const handleLanguageToggle = (selectedLang: 'en' | 'vi') => {
    setLang(selectedLang);
    // If active profile exists, save choice
    if (activeProfile) {
      activeProfile.preferredLanguage = selectedLang;
    }
  };

  const handleThemeToggle = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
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

  const activeAvatar = activeProfile ? AVATARS.find(a => a.id === activeProfile.avatarId) : null;

  return (
    <div className="flex flex-col items-center justify-between min-h-[calc(100vh-80px)] max-w-4xl mx-auto px-6 py-8">
      
      {/* Settings Row */}
      <div className="w-full flex justify-between items-center gap-4">
        {/* Language selector */}
        <div className="flex bg-slate-200 dark:bg-slate-800 p-1 rounded-full text-sm font-bold">
          <button
            onClick={() => handleLanguageToggle('en')}
            className={`px-3 py-1.5 rounded-full transition-all ${
              lang === 'en' ? 'bg-[#FF6B4A] text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            EN
          </button>
          <button
            onClick={() => handleLanguageToggle('vi')}
            className={`px-3 py-1.5 rounded-full transition-all ${
              lang === 'vi' ? 'bg-[#FF6B4A] text-white' : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            VI
          </button>
        </div>

        {/* Theme toggle */}
        <button
          onClick={handleThemeToggle}
          className="p-3 bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-full font-bold transition-all"
          aria-label={t('theme', lang)}
        >
          {theme === 'light' ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          )}
        </button>
      </div>

      {/* Main Branding Section */}
      <div className="flex flex-col items-center text-center my-6">
        <h1 className="text-6xl font-black text-[#FF6B4A] tracking-wider mb-2 drop-shadow-[0_4px_10px_rgba(255,107,74,0.25)]">
          Type Quest
        </h1>
        <p className="text-xl font-bold text-slate-500 dark:text-slate-400">
          {t('tagline', lang)}
        </p>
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
        <Card className="flex items-center gap-4 w-full max-w-sm p-4 bg-slate-50/50 mb-6">
          <AvatarBubble avatar={activeAvatar} size="md" />
          <div className="flex-1 text-left">
            <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">{activeProfile.name}</h3>
            <p className="text-sm font-bold text-[#FF6B4A]">
              {t('level', lang)} {activeProfile.level} ({activeProfile.xp} XP)
            </p>
          </div>
          <button
            onClick={() => setScreen('profile')}
            className="text-xs font-black text-slate-400 hover:text-[#FF6B4A] transition-colors uppercase tracking-wider"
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
          <Button size="sm" variant="secondary" onClick={dismissStorageAck}>
            {t('gotIt', lang)}
          </Button>
        </div>
      )}

      {/* Grownups Challenge Modal */}
      {showAdultGate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-4">{t('adultTitle', lang)}</h3>
            <p className="text-slate-600 dark:text-slate-400 font-bold mb-4">{t('adultChallenge', lang)}</p>
            <form onSubmit={handleGateSubmit} className="flex gap-2 mb-4">
              <input
                type="number"
                value={gateInput}
                onChange={(e) => setGateInput(e.target.value)}
                placeholder="YYYY"
                maxLength={4}
                className="flex-1 p-3 border-2 border-slate-300 dark:border-slate-700 rounded-[12px] text-center font-bold text-lg focus:outline-none focus:border-[#FF6B4A]"
                autoFocus
              />
              <Button type="submit">{t('gotIt', lang)}</Button>
            </form>
            {gateError && <p className="text-red-500 font-bold text-sm mb-4">{t('adultFail', lang)}</p>}
            <button
              onClick={() => setShowAdultGate(false)}
              className="text-sm font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 w-full text-center"
            >
              Cancel
            </button>
          </Card>
        </div>
      )}

      {/* Grown-ups Information Modal */}
      {showGrownupsInfo && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-lg bg-white dark:bg-slate-900 max-h-[85vh] overflow-y-auto">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-4">{t('forGrownups', lang)}</h3>
            <div className="text-left text-sm font-bold text-slate-600 dark:text-slate-400 space-y-4 mb-6">
              <p>Type Quest helps kids (6–12) learn typing through story missions.</p>
              <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-[16px] space-y-2">
                <p>⚡ <strong>What we store:</strong> nickname ("hero name"), chosen avatar, and gameplay progress (scores, stars, badges, practice history).</p>
                <p>📂 <strong>Where it is stored:</strong> only in this browser, on this device (local storage). It is never uploaded, never shared, and never used for advertising.</p>
                <p>🚫 <strong>What we DO NOT do:</strong> no accounts, no sign-in, no email, no birthdate, no location, no photos, no third-party tracking, no ads, no chat, no external links.</p>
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
