import React, { useState } from 'react';
import { useFeatureEnabled } from '@app-kit/features';
import { AvatarPickerModal } from '@app-kit/features/avatar';
import { AdultGateModal, ConfirmModal } from '@app-kit/features/parental-gate';
import { ADULT_GATE_ANSWER } from '../config/appKit';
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

  const avatarEnabled = useFeatureEnabled('avatar');
  const parentalGateEnabled = useFeatureEnabled('parentalGate');

  const activeProfile = getActiveProfile();
  const lang = activeProfile ? activeProfile.preferredLanguage : 'en';

  const [isCreating, setIsCreating] = useState(profiles.length === 0);
  const [showSelector, setShowSelector] = useState(false);
  const [name, setName] = useState('');
  const [selectedAvatarId, setSelectedAvatarId] = useState('av_adventurer_01');
  const [difficulty, setDifficulty] = useState<DifficultyTier>('words');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [profileToDelete, setProfileToDelete] = useState<string | null>(null);
  const [showAdultGate, setShowAdultGate] = useState(false);
  const [gateAction, setGateAction] = useState<'clear' | 'delete'>('clear');
  const [showAvatarSelect, setShowAvatarSelect] = useState(false);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const res = createProfile(name, selectedAvatarId, lang, difficulty);
    if (res.success) {
      setName('');
      setIsCreating(false);
      setScreen('worldmap');
    } else {
      setErrorMessage(res.error || 'error');
    }
  };

  const handleSelect = (id: string) => {
    selectProfile(id);
    setShowSelector(false);
  };

  const executePendingGateAction = (action: 'clear' | 'delete', targetId: string | null) => {
    if (action === 'clear') {
      setShowClearConfirm(true);
    } else if (action === 'delete' && targetId) {
      deleteProfile(targetId);
      setProfileToDelete(null);
      if (profiles.length - 1 === 0) {
        setIsCreating(true);
      }
    }
  };

  const triggerProfileDelete = (id: string) => {
    setGateAction('delete');
    setProfileToDelete(id);
    if (parentalGateEnabled) {
      setShowAdultGate(true);
    } else {
      executePendingGateAction('delete', id);
    }
  };

  const triggerClearAll = () => {
    setGateAction('clear');
    if (parentalGateEnabled) {
      setShowAdultGate(true);
    } else {
      setShowClearConfirm(true);
    }
  };

  const executeClearAll = () => {
    clearAllData();
    setShowClearConfirm(false);
    setIsCreating(true);
  };

  const difficultyTiers: DifficultyTier[] = ['letters', 'words', 'phrases', 'sentences'];

  const avatarAttribution =
    lang === 'vi'
      ? 'Hình đại diện: Adventurer Neutral bởi Lisa Wischofsky, CC BY 4.0 qua DiceBear.'
      : 'Avatars: Adventurer Neutral by Lisa Wischofsky, CC BY 4.0 via DiceBear.';

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 text-center min-h-[calc(100vh-80px)] flex flex-col justify-between">
      {/* Dynamic Header */}
      <div className="mb-6">
        <h2 className="text-4xl font-black text-[var(--color-text-primary)]">
          {isCreating
            ? t('createHero', lang)
            : showSelector
              ? lang === 'vi'
                ? 'Chọn Anh Hùng'
                : 'Choose Hero'
              : lang === 'vi'
                ? 'Thông Tin Anh Hùng'
                : 'Hero Dashboard'}
        </h2>
      </div>

      {isCreating ? (
        /* HERO CREATION FLOW */
        <form
          onSubmit={handleCreateSubmit}
          className="w-full max-w-lg mx-auto bg-[var(--color-bg-card)] p-6 rounded-[28px] border-2 border-[var(--color-border)] shadow-md flex-1 flex flex-col justify-between"
        >
          <div className="space-y-6 text-left">
            <div className="flex flex-col gap-2">
              <label htmlFor="name-input" className="text-base font-black text-[var(--color-text-primary)]">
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
                className="p-3 border-2 border-[var(--color-border)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] rounded-[16px] font-bold text-lg focus:outline-none focus:border-[var(--color-brand)]"
              />
              {errorMessage && (
                <p className="text-red-500 font-bold text-sm">{t(errorMessage, lang)}</p>
              )}
            </div>

            {avatarEnabled && (
              <div className="flex flex-col gap-2">
                <span className="text-base font-black text-[var(--color-text-primary)]">
                  {t('selectAvatar', lang)}
                </span>
                <div className="flex flex-wrap gap-4 py-2">
                  {AVATARS.map((avatar) => (
                    <AvatarBubble
                      key={avatar.id}
                      avatar={avatar}
                      selected={selectedAvatarId === avatar.id}
                      locked={!avatar.unlocked}
                      onClick={() => setSelectedAvatarId(avatar.id)}
                      size="md"
                    />
                  ))}
                </div>
                <p className="text-[10px] font-bold text-[var(--color-text-muted)] mt-1">
                  {avatarAttribution}
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <span className="text-base font-black text-[var(--color-text-primary)]">
                {t('selectDifficulty', lang)}
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-[var(--color-bg-subtle)] p-1.5 rounded-[20px] font-bold text-sm">
                {difficultyTiers.map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => setDifficulty(tier)}
                    className={`py-2 px-3 rounded-[14px] transition-all capitalize cursor-pointer ${
                      difficulty === tier
                        ? 'bg-[var(--color-brand)] text-white shadow-sm'
                        : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-muted)]'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-4 mt-8">
            {profiles.length > 0 && (
              <Button type="button" variant="ghost" onClick={() => setIsCreating(false)} className="flex-1">
                {t('cancel', lang)}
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
            {profiles.map((profile) => {
              const avatar = resolveAvatar(profile.avatarId);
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
                    <h3 className="text-lg font-black text-[var(--color-text-primary)]">
                      {profile.name}
                    </h3>
                    <p className="text-sm font-bold text-[var(--color-brand)]">
                      {t('level', lang)} {profile.level} ({profile.xp} XP)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerProfileDelete(profile.id);
                    }}
                    className="p-1 hover:text-red-500 text-[var(--color-text-muted)] transition-colors cursor-pointer"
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

            {profiles.length < 5 && (
              <Card
                interactive
                onClick={() => setIsCreating(true)}
                className="flex items-center justify-center border-dashed border-2 hover:border-[var(--color-brand)] hover:bg-[var(--color-highlight-bg)]/25 p-4 min-h-[96px] text-[var(--color-text-secondary)] hover:text-[var(--color-brand)]"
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
        activeProfile &&
        (() => {
          const avatar = resolveAvatar(activeProfile.avatarId);
          const progress = xpToNextLevel(activeProfile.xp);
          const profileHistory = history.filter((s) => s.profileId === activeProfile.id);

          return (
            <div className="flex-1 flex flex-col gap-6 max-w-2xl mx-auto w-full text-left">
              <Card className="p-6 flex flex-col sm:flex-row items-center gap-6">
                <div
                  className="relative group cursor-pointer hover:scale-105 active:scale-95 transition-all duration-200"
                  onClick={() => avatarEnabled && setShowAvatarSelect(true)}
                  title={lang === 'vi' ? 'Đổi hình đại diện' : 'Change Avatar'}
                >
                  <AvatarBubble avatar={avatar} size="lg" locked={false} />
                  {avatarEnabled && (
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded-full flex items-center justify-center text-white text-xs font-black">
                      {lang === 'vi' ? 'ĐỔI' : 'EDIT'}
                    </div>
                  )}
                </div>
                <div className="flex-1 text-center sm:text-left space-y-2 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h3 className="text-3xl font-black text-[var(--color-text-primary)]">
                      {activeProfile.name}
                    </h3>
                    <span className="inline-block px-3 py-1 bg-[var(--color-highlight-bg)] text-[var(--color-highlight-text)] rounded-full text-xs font-black uppercase tracking-wider self-center sm:self-auto">
                      {activeProfile.preferredDifficulty} Mode
                    </span>
                  </div>

                  <div className="pt-2">
                    <div className="flex justify-between items-center text-xs font-black text-[var(--color-text-muted)] mb-1">
                      <span>LEVEL {activeProfile.level}</span>
                      <span>{progress.needed} XP TO NEXT LEVEL</span>
                    </div>
                    <ProgressBar
                      value={progress.current}
                      max={progress.current + progress.needed}
                      showLabel={false}
                    />
                    <span className="text-xs font-bold text-[var(--color-text-muted)] mt-1 block">
                      Total Experience: {activeProfile.xp} XP
                    </span>
                  </div>
                </div>
              </Card>

              <div className="grid grid-cols-2 gap-4">
                <Card className="p-4 text-center">
                  <span className="text-xs font-black text-[var(--color-text-muted)] uppercase tracking-wider block">
                    Total Score
                  </span>
                  <span className="text-2xl font-black text-yellow-500 block mt-1">
                    {activeProfile.totalScore.toLocaleString()}
                  </span>
                </Card>
                <Card className="p-4 text-center">
                  <span className="text-xs font-black text-[var(--color-text-muted)] uppercase tracking-wider block">
                    Badges Earned
                  </span>
                  <span className="text-2xl font-black text-[var(--color-brand)] block mt-1">
                    {activeProfile.earnedBadgeIds.length}
                  </span>
                </Card>
              </div>

              <Card className="p-5 space-y-4">
                <h4 className="text-lg font-black text-[var(--color-text-primary)]">
                  {lang === 'vi' ? 'Lịch Sử Luyện Tập' : 'Practice Calendar'}
                </h4>
                <PracticeHeatmap history={profileHistory} lang={lang} />
              </Card>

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
      )}

      {/* Parental Challenge Gate Modal */}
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
          executePendingGateAction(gateAction, profileToDelete);
        }}
        onCancel={() => setShowAdultGate(false)}
      />

      {/* Clear All Confirmation Modal */}
      <ConfirmModal
        open={showClearConfirm}
        title={t('clearConfirmTitle', lang)}
        description={t('clearConfirmDesc', lang)}
        confirmLabel={t('clearEverything', lang)}
        cancelLabel={t('cancel', lang)}
        destructive
        onConfirm={executeClearAll}
        onCancel={() => setShowClearConfirm(false)}
      />

      {/* Avatar Change + Mixer Modal */}
      {activeProfile && (
        <AvatarPickerModal
          open={showAvatarSelect}
          presets={AVATARS}
          selectedAvatarId={activeProfile.avatarId}
          unlockedAvatarIds={activeProfile.unlockedAvatarIds}
          allowMixer
          onSelect={(avatarIdOrUrl) => updateProfileAvatar(avatarIdOrUrl)}
          onClose={() => setShowAvatarSelect(false)}
          labels={{
            title: lang === 'vi' ? 'Đổi Hình Đại Diện' : 'Change Avatar',
            standardTab: lang === 'vi' ? 'Mặc định' : 'Standard',
            mixerTab: lang === 'vi' ? 'Tự thiết kế (Mixer)' : 'Avatar Mixer',
            subtitle:
              lang === 'vi'
                ? 'Chọn một hình đại diện đã mở khóa cho anh hùng của bạn!'
                : 'Select an unlocked avatar for your hero!',
            saveCustom: lang === 'vi' ? 'Lưu Thiết Kế' : 'Save Custom Mix',
            close: lang === 'vi' ? 'Đóng' : 'Close',
            attribution: avatarAttribution,
          }}
        />
      )}
    </div>
  );
};

export default ProfileScreen;
