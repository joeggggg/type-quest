import React, { useState } from 'react';
import { useProfileStore } from '../store/profileStore';
import { useGameStore } from '../store/gameStore';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { AvatarBubble } from '../components/AvatarBubble';
import { AVATARS, resolveAvatar } from '../content/avatars';
import type { DifficultyTier } from '../types';
import { xpToNextLevel } from '../engine/progression';
import { ProgressBar } from '../components/ProgressBar';
import { PracticeHeatmap } from '../components/PracticeHeatmap';

const skinTones = [
  { label: 'Light', value: 'f2d3b1' },
  { label: 'Tan', value: 'ecad80' },
  { label: 'Warm Brown', value: '9e5622' },
  { label: 'Dark Brown', value: '763900' },
];

const hairStyles = [
  { label: 'Curly Bangs', value: 'long01' },
  { label: 'Straight Pigtails', value: 'long12' },
  { label: 'Curly Long', value: 'long15' },
  { label: 'Wavy Bob', value: 'long19' },
  { label: 'Spiky Short', value: 'short01' },
  { label: 'Clean Cut', value: 'short06' },
  { label: 'Bangs Short', value: 'short08' },
  { label: 'Messy Crop', value: 'short12' },
  { label: 'None/Bald', value: 'none' },
];

const hairColors = [
  { label: 'Black', value: '0e0e0e' },
  { label: 'Brown', value: '6a4e35' },
  { label: 'Blonde', value: 'e5d7a3' },
  { label: 'Red', value: 'ab2a18' },
  { label: 'Purple', value: '592454' },
  { label: 'Blue', value: '85c2c6' },
];

const eyeStyles = [
  { label: 'Happy', value: 'variant01' },
  { label: 'Smile', value: 'variant02' },
  { label: 'Open', value: 'variant04' },
  { label: 'Stars', value: 'variant08' },
  { label: 'Glasses', value: 'variant14' },
  { label: 'Wink', value: 'variant22' },
  { label: 'Curious', value: 'variant25' },
  { label: 'Cry', value: 'variant26' },
];

const eyebrowStyles = [
  { label: 'Default', value: 'variant01' },
  { label: 'Angry', value: 'variant02' },
  { label: 'Worried', value: 'variant06' },
  { label: 'Flat', value: 'variant07' },
  { label: 'Raised', value: 'variant10' },
];

const mouthStyles = [
  { label: 'Smile', value: 'variant01' },
  { label: 'Grin', value: 'variant02' },
  { label: 'Open Laugh', value: 'variant07' },
  { label: 'Tongue Out', value: 'variant12' },
  { label: 'Neutral', value: 'variant18' },
  { label: 'Doubt', value: 'variant20' },
  { label: 'Ooh', value: 'variant26' },
  { label: 'Frown', value: 'variant29' },
];

const glassesStyles = [
  { label: 'None', value: 'none' },
  { label: 'Round', value: 'variant01' },
  { label: 'Aviator', value: 'variant02' },
  { label: 'Square', value: 'variant05' },
];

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
    history,
    updateProfileAvatar,
  } = useProfileStore();

  const activeProfile = getActiveProfile();
  const lang = activeProfile ? activeProfile.preferredLanguage : 'en';

  // State for creating a new profile
  const [isCreating, setIsCreating] = useState(profiles.length === 0);
  const [showSelector, setShowSelector] = useState(false);
  const [name, setName] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState('av_adventurer_01');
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
  const [showAvatarSelect, setShowAvatarSelect] = useState(false);
  const [activeTab, setActiveTab] = useState<'standard' | 'mixer'>('standard');
  const [mixerSkin, setMixerSkin] = useState('f2d3b1');
  const [mixerHair, setMixerHair] = useState('short01');
  const [mixerHairColor, setMixerHairColor] = useState('0e0e0e');
  const [mixerEyes, setMixerEyes] = useState('variant01');
  const [mixerEyebrows, setMixerEyebrows] = useState('variant01');
  const [mixerMouth, setMixerMouth] = useState('variant01');
  const [mixerGlasses, setMixerGlasses] = useState('none');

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
    setShowSelector(false);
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
        <h2 className="text-4xl font-black text-slate-800">
          {isCreating 
            ? t('createHero', lang) 
            : showSelector 
              ? (lang === 'vi' ? 'Chọn Anh Hùng' : 'Choose Hero') 
              : (lang === 'vi' ? 'Thông Tin Anh Hùng' : 'Hero Dashboard')}
        </h2>
      </div>

      {isCreating ? (
        /* HERO CREATION FLOW */
        <form onSubmit={handleCreateSubmit} className="w-full max-w-lg mx-auto bg-[var(--color-bg-card)] p-6 rounded-[28px] border-2 border-[var(--color-border)] shadow-md flex-1 flex flex-col justify-between">
          
          <div className="space-y-6 text-left">
            {/* Nickname field */}
            <div className="flex flex-col gap-2">
              <label htmlFor="name-input" className="text-base font-black text-slate-700">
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
                className="p-3 border-2 border-slate-200 bg-slate-50 rounded-[16px] font-bold text-lg focus:outline-none focus:border-[var(--color-brand)]"
              />
              {errorMessage && (
                <p className="text-red-500 font-bold text-sm">
                  {t(errorMessage, lang)}
                </p>
              )}
            </div>

            {/* Avatar picker (Default avatars unlocked initially) */}
            <div className="flex flex-col gap-2">
              <span className="text-base font-black text-slate-700">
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
              <p className="text-[10px] font-bold text-slate-400 mt-1">
                {lang === 'vi' 
                  ? 'Hình đại diện: Adventurer Neutral bởi Lisa Wischofsky, CC BY 4.0 qua DiceBear.' 
                  : 'Avatars: Adventurer Neutral by Lisa Wischofsky, CC BY 4.0 via DiceBear.'}
              </p>
            </div>

            {/* Difficulty segmented control */}
            <div className="flex flex-col gap-2">
              <span className="text-base font-black text-slate-700">
                {t('selectDifficulty', lang)}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-150 p-1.5 rounded-[20px] font-bold text-sm">
                {difficultyTiers.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setDifficulty(tier)}
                    className={`py-2 px-3 rounded-[14px] transition-all capitalize ${
                      difficulty === tier
                        ? 'bg-[var(--color-brand)] text-white shadow-sm'
                        : 'text-slate-600 hover:bg-slate-200/50'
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
      ) : showSelector ? (
        /* PROFILES SELECTION GRID */
        <div className="flex-1 flex flex-col justify-between max-w-2xl mx-auto w-full">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-4">
            {/* Profiles Cards */}
            {profiles.map((profile) => {
              const avatar = resolveAvatar(profile.avatarId);
              const isActive = activeProfileId === profile.id;
              
              return (
                <Card
                  key={profile.id}
                  interactive
                  selected={isActive}
                  onClick={() => handleSelect(profile.id)}
                  className="flex items-center gap-4 text-left p-4 relative border-[var(--color-border)] bg-[var(--color-bg-card)]"
                >
                  <AvatarBubble avatar={avatar} size="md" locked={false} />
                  <div className="flex-1">
                    <h3 className="text-lg font-black text-slate-800">{profile.name}</h3>
                    <p className="text-sm font-bold text-[var(--color-brand)]">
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
                className="flex items-center justify-center border-dashed border-2 border-[var(--color-border)] hover:border-[var(--color-brand)] hover:bg-[var(--color-highlight-bg)]/25 p-4 min-h-[96px] text-slate-500 hover:text-[var(--color-brand)]"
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

          <div className="flex gap-4 mt-6">
            <Button variant="ghost" onClick={() => setShowSelector(false)} className="flex-1">
              {lang === 'vi' ? 'Quay Lại' : 'Back to Dashboard'}
            </Button>
          </div>
        </div>
      ) : (
        /* HERO DETAILED DASHBOARD VIEW */
        activeProfile && (
          (() => {
            const avatar = resolveAvatar(activeProfile.avatarId);
            const progress = xpToNextLevel(activeProfile.xp);
            // Filter history logs for the active profile
            const profileHistory = history.filter((s) => s.profileId === activeProfile.id);

            return (
              <div className="flex-1 flex flex-col gap-6 max-w-2xl mx-auto w-full text-left">
                {/* Main Hero Header Card */}
                <Card className="p-6 flex flex-col sm:flex-row items-center gap-6 border-[var(--color-border)] bg-[var(--color-bg-card)]">
                  <div 
                    className="relative group cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200" 
                    onClick={() => setShowAvatarSelect(true)} 
                    title={lang === 'vi' ? 'Đổi hình đại diện' : 'Change Avatar'}
                  >
                    <AvatarBubble avatar={avatar} size="lg" locked={false} />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full flex items-center justify-center text-white text-xs font-black">
                      {lang === 'vi' ? 'ĐỔI' : 'EDIT'}
                    </div>
                  </div>
                  <div className="flex-1 text-center sm:text-left space-y-2 w-full">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <h3 className="text-3xl font-black text-slate-800">{activeProfile.name}</h3>
                      <span className="inline-block px-3 py-1 bg-[var(--color-highlight-bg)] text-[var(--color-highlight-text)] rounded-full text-xs font-black uppercase tracking-wider self-center sm:self-auto">
                        {activeProfile.preferredDifficulty} Mode
                      </span>
                    </div>
                    
                    {/* Level progression bar */}
                    <div className="pt-2">
                      <div className="flex justify-between items-center text-xs font-black text-slate-400 mb-1">
                        <span>LEVEL {activeProfile.level}</span>
                        <span>{progress.needed} XP TO NEXT LEVEL</span>
                      </div>
                      <ProgressBar value={progress.current} max={progress.current + progress.needed} showLabel={false} />
                      <span className="text-xs font-bold text-slate-400 mt-1 block">Total Experience: {activeProfile.xp} XP</span>
                    </div>
                  </div>
                </Card>

                {/* Quick Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <Card className="p-4 text-center border-[var(--color-border)]">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Total Score</span>
                    <span className="text-2xl font-black text-yellow-500 block mt-1">{activeProfile.totalScore.toLocaleString()}</span>
                  </Card>
                  <Card className="p-4 text-center border-[var(--color-border)]">
                    <span className="text-xs font-black text-slate-400 uppercase tracking-wider block">Badges Earned</span>
                    <span className="text-2xl font-black text-[var(--color-brand)] block mt-1">{activeProfile.earnedBadgeIds.length}</span>
                  </Card>
                </div>

                {/* Practice Heatmap Calendar */}
                <Card className="p-5 border-[var(--color-border)] space-y-4">
                  <h4 className="text-lg font-black text-slate-800">
                    {lang === 'vi' ? 'Lịch Sử Luyện Tập' : 'Practice Calendar'}
                  </h4>
                  <PracticeHeatmap history={profileHistory} lang={lang} />
                </Card>

                {/* Switch Hero & Clear Data Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-between border-t-2 border-[var(--color-border)] pt-6">
                  <Button variant="ghost" onClick={() => setShowSelector(true)} className="w-full sm:w-auto">
                    {lang === 'vi' ? 'Đổi Anh Hùng' : 'Switch Hero'}
                  </Button>
                  <Button variant="danger" onClick={triggerClearAll} className="w-full sm:w-auto">
                    {t('clearData', lang)}
                  </Button>
                </div>
              </div>
            );
          })()
        )
      )}

      {/* Parental Challenge Gate Modal */}
      {showAdultGate && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-white border-[var(--color-border)]">
            <h3 className="text-2xl font-black text-slate-800 mb-4">{t('adultTitle', lang)}</h3>
            <p className="text-slate-600 font-bold mb-4">{t('adultChallenge', lang)}</p>
            <form onSubmit={handleAdultGateSubmit} className="flex gap-2 mb-4">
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

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-white border-red-200">
            <h3 className="text-2xl font-black text-red-500 mb-4">{t('clearConfirmTitle', lang)}</h3>
            <p className="text-slate-600 font-bold mb-6">{t('clearConfirmDesc', lang)}</p>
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

      {/* Avatar Change Modal */}
      {showAvatarSelect && activeProfile && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md bg-white border-[var(--color-border)] p-6 text-center space-y-4">
            <h3 className="text-2xl font-black text-slate-800">
              {lang === 'vi' ? 'Đổi Hình Đại Diện' : 'Change Avatar'}
            </h3>

            {/* Tab selection headers */}
            <div className="flex border-b border-slate-200 font-black text-sm">
              <button
                type="button"
                className={`flex-1 pb-3 text-center transition-all cursor-pointer ${
                  activeTab === 'standard'
                    ? 'border-b-4 border-[var(--color-brand)] text-[var(--color-brand)]'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                onClick={() => setActiveTab('standard')}
              >
                {lang === 'vi' ? 'Mặc định' : 'Standard'}
              </button>
              <button
                type="button"
                className={`flex-1 pb-3 text-center transition-all cursor-pointer ${
                  activeTab === 'mixer'
                    ? 'border-b-4 border-[var(--color-brand)] text-[var(--color-brand)]'
                    : 'text-slate-500 hover:text-slate-800'
                }`}
                onClick={() => setActiveTab('mixer')}
              >
                {lang === 'vi' ? 'Tự thiết kế (Mixer)' : 'Avatar Mixer'}
              </button>
            </div>

            {activeTab === 'standard' ? (
              <>
                <p className="text-slate-500 font-bold text-xs">
                  {lang === 'vi' 
                    ? 'Chọn một hình đại diện đã mở khóa cho anh hùng của bạn!' 
                    : 'Select an unlocked avatar for your hero!'}
                </p>
                <div className="flex flex-wrap justify-center gap-4 py-4 max-h-[35vh] overflow-y-auto">
                  {AVATARS.map((av) => {
                    const isUnlocked = av.unlocked || activeProfile.unlockedAvatarIds.includes(av.id);
                    return (
                      <div key={av.id} className="flex flex-col items-center gap-1">
                        <AvatarBubble
                          avatar={av}
                          selected={activeProfile.avatarId === av.id}
                          locked={!isUnlocked}
                          onClick={() => {
                            if (isUnlocked) {
                              updateProfileAvatar(av.id);
                            }
                          }}
                          size="md"
                        />
                        {!isUnlocked && av.levelRequired && (
                          <span className="text-[10px] font-black text-red-500 bg-red-50 px-1.5 py-0.5 rounded-full uppercase">
                            LV {av.levelRequired}
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <div className="flex flex-col sm:flex-row gap-6 py-2 items-center">
                {/* Live Preview Column */}
                <div className="flex flex-col items-center gap-3 w-full sm:w-1/3">
                  <div className="w-28 h-28 rounded-full border-[3px] border-[var(--color-brand)] flex items-center justify-center bg-white shadow-md">
                    <img
                      src={`https://api.dicebear.com/9.x/adventurer/svg?seed=custom&skinColor=${mixerSkin}&eyes=${mixerEyes}&eyebrows=${mixerEyebrows}&mouth=${mixerMouth}${
                        mixerHair === 'none' ? '&hairProbability=0' : `&hair=${mixerHair}&hairColor=${mixerHairColor}`
                      }${mixerGlasses === 'none' ? '' : `&glasses=${mixerGlasses}&glassesProbability=100`}`}
                      alt="Avatar Preview"
                      className="w-20 h-20 object-contain select-none pointer-events-none"
                    />
                  </div>
                  <span className="text-[10px] font-black text-[var(--color-brand)] tracking-widest">LIVE PREVIEW</span>
                  <Button
                    type="button"
                    variant="primary"
                    className="w-full mt-2 font-black py-2 text-xs rounded-xl"
                    onClick={() => {
                      const hairParam = mixerHair === 'none' ? '&hairProbability=0' : `&hair=${mixerHair}&hairColor=${mixerHairColor}`;
                      const glassesParam = mixerGlasses === 'none' ? '' : `&glasses=${mixerGlasses}&glassesProbability=100`;
                      const finalUrl = `https://api.dicebear.com/9.x/adventurer/svg?seed=custom&skinColor=${mixerSkin}&eyes=${mixerEyes}&eyebrows=${mixerEyebrows}&mouth=${mixerMouth}${hairParam}${glassesParam}`;
                      updateProfileAvatar(finalUrl);
                      setShowAvatarSelect(false);
                    }}
                  >
                    {lang === 'vi' ? 'Lưu Thiết Kế' : 'Save Custom Mix'}
                  </Button>
                </div>

                {/* Controls Column */}
                <div className="flex-1 w-full text-left space-y-3.5 max-h-[40vh] overflow-y-auto pr-1">
                  {/* Skin tone */}
                  <div className="space-y-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Skin Tone</span>
                    <div className="grid grid-cols-4 gap-1.5">
                      {skinTones.map((tone) => (
                        <button
                          key={tone.value}
                          type="button"
                          onClick={() => setMixerSkin(tone.value)}
                          className={`w-full py-1 text-center font-bold text-[9px] rounded-lg border-2 transition-all cursor-pointer ${
                            mixerSkin === tone.value
                              ? 'border-[var(--color-brand)] bg-[var(--color-highlight-bg)]/25 text-[var(--color-brand)] font-black'
                              : 'border-slate-200 text-slate-650 hover:bg-slate-50'
                          }`}
                        >
                          {tone.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Eyes style */}
                  <div className="flex flex-col gap-0.5">
                    <label htmlFor="eyes-select" className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Eyes Expression</label>
                    <select
                      id="eyes-select"
                      value={mixerEyes}
                      onChange={(e) => setMixerEyes(e.target.value)}
                      className="w-full p-2 border-2 border-slate-200 rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-slate-50"
                    >
                      {eyeStyles.map((eye) => (
                        <option key={eye.value} value={eye.value}>{eye.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Eyebrows style */}
                  <div className="flex flex-col gap-0.5">
                    <label htmlFor="eyebrows-select" className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Eyebrows</label>
                    <select
                      id="eyebrows-select"
                      value={mixerEyebrows}
                      onChange={(e) => setMixerEyebrows(e.target.value)}
                      className="w-full p-2 border-2 border-slate-200 rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-slate-50"
                    >
                      {eyebrowStyles.map((eb) => (
                        <option key={eb.value} value={eb.value}>{eb.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Mouth style */}
                  <div className="flex flex-col gap-0.5">
                    <label htmlFor="mouth-select" className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Mouth / Smile</label>
                    <select
                      id="mouth-select"
                      value={mixerMouth}
                      onChange={(e) => setMixerMouth(e.target.value)}
                      className="w-full p-2 border-2 border-slate-200 rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-slate-50"
                    >
                      {mouthStyles.map((m) => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Hair style */}
                  <div className="flex flex-col gap-0.5">
                    <label htmlFor="hair-select" className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Hair Style</label>
                    <select
                      id="hair-select"
                      value={mixerHair}
                      onChange={(e) => setMixerHair(e.target.value)}
                      className="w-full p-2 border-2 border-slate-200 rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-slate-50"
                    >
                      {hairStyles.map((hair) => (
                        <option key={hair.value} value={hair.value}>{hair.label}</option>
                      ))}
                    </select>
                  </div>

                  {/* Hair color */}
                  {mixerHair !== 'none' && (
                    <div className="space-y-1">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Hair Color</span>
                      <div className="grid grid-cols-3 gap-1">
                        {hairColors.map((color) => (
                          <button
                            key={color.value}
                            type="button"
                            onClick={() => setMixerHairColor(color.value)}
                            className={`w-full py-1 text-center font-bold text-[9px] rounded-lg border-2 transition-all cursor-pointer ${
                              mixerHairColor === color.value
                                ? 'border-[var(--color-brand)] bg-[var(--color-highlight-bg)]/25 text-[var(--color-brand)] font-black'
                                : 'border-slate-200 text-slate-650 hover:bg-slate-50'
                            }`}
                          >
                            {color.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Glasses */}
                  <div className="flex flex-col gap-0.5">
                    <label htmlFor="glasses-select" className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Glasses / Specs</label>
                    <select
                      id="glasses-select"
                      value={mixerGlasses}
                      onChange={(e) => setMixerGlasses(e.target.value)}
                      className="w-full p-2 border-2 border-slate-200 rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-slate-50"
                    >
                      {glassesStyles.map((gl) => (
                        <option key={gl.value} value={gl.value}>{gl.label}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            )}

            <p className="text-[10px] font-bold text-slate-400">
              {lang === 'vi' 
                ? 'Hình đại diện: Adventurer Neutral bởi Lisa Wischofsky, CC BY 4.0 qua DiceBear.' 
                : 'Avatars: Adventurer Neutral by Lisa Wischofsky, CC BY 4.0 via DiceBear.'}
            </p>
            <Button className="w-full" onClick={() => setShowAvatarSelect(false)}>
              {lang === 'vi' ? 'Đóng' : 'Close'}
            </Button>
          </Card>
        </div>
      )}

    </div>
  );
};
export default ProfileScreen;
