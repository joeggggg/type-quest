import React, { useState } from 'react';
import { useProfileStore } from '../store/profileStore';
import { useGameStore } from '../store/gameStore';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AvatarBubble } from '../components/AvatarBubble';
import { AVATARS } from '../content/avatars';
import { DifficultyTier, Locale } from '../types';

export const ProfileScreen: React.FC = () => {
  const { setScreen } = useGameStore();
  const {
    profiles,
    activeProfileId,
    createProfile,
    selectProfile,
    deleteProfile,
    clearAllData,
    getActiveProfile,
  } = useProfileStore();

  const activeProfile = getActiveProfile();
  const lang = activeProfile ? activeProfile.preferredLanguage : 'en';

  // State for creating a new profile
  const [isCreating, setIsCreating] = useState(profiles.length === 0);
  const [name, setName] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState('av_fox');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('words');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Deletion/Clear state
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [profileToDelete, setProfileToDelete] = useState<string | null>(null);
  
  // Adult challenge gate
  const [showAdultGate, setShowAdultGate] = useState(false);
  const [gateAction, setGateAction] = useState<'clear' | 'delete'>('clear');
  const [gateInput, setGateInput] = useState('');
  const [gateError, setGateError] = useState(false);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const res = createProfile(name, selectedAvatarId, lang, difficulty);
    if (res.success) {
      setName('');
      setIsCreating(false);
      setScreen('worldmap'); // Land directly on world map
    } else {
      setErrorMessage(res.error || 'error');
    }
  };

  const handleSelect = (id: string) => {
    selectProfile(id);
    setScreen('worldmap');
  };

  const triggerProfileDelete = (id: string) => {
    setGateAction('delete');
    setProfileToDelete(id);
    setShowAdultGate(true);
    setGateInput('');
    setGateError(false);
  };

  const triggerClearAll = () => {
    setGateAction('clear');
    setShowAdultGate(true);
    setGateInput('');
    setGateError(false);
  };

  const handleAdultGateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateInput === '2026') {
      setShowAdultGate(false);
      if (gateAction === 'clear') {
        setShowClearConfirm(true);
      } else if (gateAction === 'delete' && profileToDelete) {
        deleteProfile(profileToDelete);
        setProfileToDelete(null);
        if (profiles.length - 1 === 0) {
          setIsCreating(true);
        }
      }
    } else {
      setGateError(true);
      setGateInput('');
    }
  };

  const executeClearAll = () => {
    clearAllData();
    setShowClearConfirm(false);
    setIsCreating(true);
  };

  const difficultyTiers: DifficultyTier[] = ['letters', 'words', 'phrases', 'sentences'];

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 text-center min-h-[calc(100vh-80px)] flex flex-col justify-between">
      
      {/* Dynamic Header */}
      <div className="mb-6">
        <h2 className="text-4xl font-black text-slate-800 dark:text-slate-100">
          {isCreating ? t('createHero', lang) : t('profile', lang)}
        </h2>
      </div>

      {isCreating ? (
        /* HERO CREATION FLOW */
        <form onSubmit={handleCreateSubmit} className="w-full max-w-lg mx-auto bg-[var(--color-bg-card)] p-6 rounded-[28px] border-2 border-[var(--color-border)] shadow-md flex-1 flex flex-col justify-between">
          
          <div className="space-y-6 text-left">
            {/* Nickname field */}
            <div className="flex flex-col gap-2">
              <label htmlFor="name-input" className="text-base font-black text-slate-700 dark:text-slate-300">
                {t('heroName', lang)}
              </label>
              <input
                id="name-input"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrorMessage(null);
                }}
                placeholder={t('heroNamePlaceholder', lang)}
                maxLength={16}
                className="p-3 border-2 border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-[16px] font-bold text-lg focus:outline-none focus:border-[#FF6B4A]"
              />
              {errorMessage && (
                <p className="text-red-500 font-bold text-sm">
                  {t(errorMessage, lang)}
                </p>
              )}
            </div>

            {/* Avatar picker (Default avatars unlocked initially) */}
            <div className="flex flex-col gap-2">
              <span className="text-base font-black text-slate-700 dark:text-slate-300">
                {t('selectAvatar', lang)}
              </span>
              <div className="flex flex-wrap gap-4 py-2">
                {AVATARS.map((avatar) => {
                  const isLocked = !avatar.unlocked; // Only default avatars unlocked for first profile
                  return (
                    <AvatarBubble
                      key={avatar.id}
                      avatar={avatar}
                      selected={selectedAvatarId === avatar.id}
                      locked={isLocked}
                      onClick={() => setSelectedAvatarId(avatar.id)}
                      size="md"
                    />
                  );
                })}
              </div>
            </div>

            {/* Difficulty segmented control */}
            <div className="flex flex-col gap-2">
              <span className="text-base font-black text-slate-700 dark:text-slate-300">
                {t('selectDifficulty', lang)}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-100 dark:bg-slate-800 p-1.5 rounded-[20px] font-bold text-sm">
                {difficultyTiers.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setDifficulty(tier)}
                    className={`py-2 px-3 rounded-[14px] transition-all capitalize ${
                      difficulty === tier
                        ? 'bg-[#FF6B4A] text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-700/50'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex gap-4 mt-8">
            {profiles.length > 0 && (
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)} className="flex-1">
                Cancel
              </Button>
            )}
            <Button type="submit" variant="primary" className="flex-1">
              {t('saveHero', lang)}
            </Button>
          </div>
        </form>
      ) : (
        /* PROFILES SELECTION GRID */
        <div className="flex-1 flex flex-col justify-between max-w-2xl mx-auto w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
            {/* Profiles Cards */}
            {profiles.map((profile) => {
              const avatar = AVATARS.find((a) => a.id === profile.avatarId)!;
              const isActive = activeProfileId === profile.id;
              
              return (
                <Card
                  key={profile.id}
                  interactive
                  selected={isActive}
                  onClick={() => handleSelect(profile.id)}
                  className="flex items-center gap-4 text-left p-4 relative"
                >
                  <AvatarBubble avatar={avatar} size="md" locked={false} />
                  <div className="flex-1">
                    <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">{profile.name}</h3>
                    <p className="text-sm font-bold text-[#FF6B4A]">
                      {t('level', lang)} {profile.level} ({profile.xp} XP)
                    </p>
                  </div>
                  
                  {/* Delete Profile button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation(); // Avoid triggering selection
                      triggerProfileDelete(profile.id);
                    }}
                    className="p-1 hover:text-red-500 text-slate-350 transition-colors"
                    aria-label="Delete Profile"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </Card>
              );
            })}

            {/* "+ New Hero" creation card (Max 5 profiles) */}
            {profiles.length < 5 && (
              <Card
                interactive
                onClick={() => setIsCreating(true)}
                className="flex items-center justify-center border-dashed border-2 hover:border-[#FF6B4A] hover:bg-orange-50/5 p-4 min-h-[96px] text-slate-500 hover:text-[#FF6B4A]"
              >
                <div className="flex items-center gap-2 font-black">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>{t('newHero', lang)}</span>
                </div>
              </Card>
            )}
          </div>

          {/* System Settings (Clear all progress) */}
          <div className="mt-8 border-t-2 border-[var(--color-border)] pt-6 flex flex-col sm:flex-row gap-4 items-center justify-between">
            <span className="text-sm font-bold text-slate-400 dark:text-slate-600">
              Type Quest v1.0
            </span>
            <Button variant="danger" size="md" onClick={triggerClearAll}>
              {t('clearData', lang)}
            </Button>
          </div>
        </div>
      )}

      {/* Parental Challenge Gate Modal */}
      {showAdultGate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100 mb-4">{t('adultTitle', lang)}</h3>
            <p className="text-slate-600 dark:text-slate-400 font-bold mb-4">{t('adultChallenge', lang)}</p>
            <form onSubmit={handleAdultGateSubmit} className="flex gap-2 mb-4">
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

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-red-200">
            <h3 className="text-2xl font-black text-red-500 mb-4">{t('clearConfirmTitle', lang)}</h3>
            <p className="text-slate-600 dark:text-slate-400 font-bold mb-6">{t('clearConfirmDesc', lang)}</p>
            <div className="flex gap-4">
              <Button variant="ghost" onClick={() => setShowClearConfirm(false)} className="flex-1">
                {t('cancel', lang)}
              </Button>
              <Button variant="danger" onClick={executeClearAll} className="flex-1">
                {t('clearEverything', lang)}
              </Button>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};
export default ProfileScreen;
