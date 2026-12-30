import React, { useEffect, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { t } from '../content/locales';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { StarRating } from '../components/StarRating';
import { CoinCounter } from '../components/CoinCounter';
import { WORLDS } from '../content/worlds';
import { nextLevel } from '../engine/progression';

export const ResultScreen: React.FC = () => {
  const { activeRound, startRound, setScreen } = useGameStore();
  const { getActiveProfile, history } = useProfileStore();

  const activeProfile = getActiveProfile()!;
  const lang = activeProfile.preferredLanguage;

  const [showLevelUp, setShowLevelUp] = useState(false);

  // Find the latest recorded round session in history for this profile
  const session = [...history]
    .reverse()
    .find((s) => s.profileId === activeProfile.id && s.levelId === activeRound?.mission.level.id);

  useEffect(() => {
    if (session && session.outcome === 'success') {
      // Compare previous level (stored before round completion) to check for level-up
      const prevXp = activeProfile.xp - session.score.total;
      const prevLevel = Math.max(Math.floor((1 + Math.sqrt(1 + (8 * prevXp) / 100)) / 2), 1);
      
      if (activeProfile.level > prevLevel) {
        setShowLevelUp(true);
      }
    }
  }, [session, activeProfile.level]);

  if (!activeRound || !session) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)]">
        <Button onClick={() => setScreen('worldmap')}>Return to World Map</Button>
      </div>
    );
  }

  const { mission } = activeRound;
  const isSuccess = session.outcome === 'success';
  const world = WORLDS.find((w) => w.id === mission.level.worldId)!;
  const nextL = nextLevel(world, mission.level.id);

  const handleNextClick = () => {
    if (nextL) {
      startRound(nextL, lang);
    } else {
      setScreen('worldmap');
    }
  };

  const handleRetryClick = () => {
    startRound(mission.level, lang);
  };

  const formatTime = (ms: number) => {
    const totalSec = Math.round(ms / 1000);
    const m = Math.floor(totalSec / 60);
    const s = totalSec % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
  };

  return (
    <div className="max-w-xl mx-auto px-6 py-8 min-h-[calc(100vh-80px)] flex flex-col justify-between text-center">
      
      {/* 1. LEVEL UP CELEBRATION MODAL */}
      {showLevelUp && (
        <div className="fixed inset-0 bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 z-55">
          <Card className="w-full max-w-sm border-4 border-[#FFD23F] animate-bounce-slow">
            <div className="space-y-6 text-center">
              <h2 className="text-4xl font-black text-[#FFD23F] tracking-wide">
                {t('levelUp', lang)}
              </h2>
              
              {/* Level up logo */}
              <span className="text-7xl block">🎉</span>
              
              <p className="text-lg font-bold text-[var(--color-text-primary)]">
                {t('nowLevel', lang).replace('{n}', activeProfile.level.toString())}
              </p>

              <Button variant="primary" onClick={() => setShowLevelUp(false)} className="w-full">
                {t('gotIt', lang)}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* Main Results Container */}
      <div className="space-y-6 flex-1 flex flex-col justify-center">
        
        {/* Outcome banner */}
        <div className="space-y-2">
          <span className="text-6xl block">
            {isSuccess ? '🏆' : '💪'}
          </span>
          <h2 className={`text-3xl font-black ${isSuccess ? 'text-[#3DDC84]' : 'text-[#FF8FB1]'}`}>
            {isSuccess ? t('victory', lang) : t('fail', lang)}
          </h2>
          <p className="text-xs font-black text-slate-400 uppercase tracking-wider">
            {lang === 'vi' ? mission.level.titleVi : mission.level.title}
          </p>
        </div>

        {/* Stars */}
        <div className="flex justify-center">
          <StarRating value={session.stars} size={48} />
        </div>

        {/* Score Tally Board */}
        <Card className="bg-[var(--color-bg-subtle)] p-5 rounded-[24px]">
          <h3 className="text-sm font-black text-[var(--color-text-muted)] uppercase tracking-wider mb-4 border-b border-[var(--color-border)] pb-2">
            Score Breakdown
          </h3>
          
          <div className="space-y-2.5 font-bold text-sm text-[var(--color-text-secondary)]">
            <div className="flex justify-between">
              <span>{t('baseScore', lang)}</span>
              <span>{session.score.base}</span>
            </div>
            {session.score.accuracyBonus > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>{t('accuracyBonus', lang)}</span>
                <span>+{session.score.accuracyBonus}</span>
              </div>
            )}
            {session.score.speedBonus > 0 && (
              <div className="flex justify-between text-sky-500">
                <span>{t('speedBonus', lang)}</span>
                <span>+{session.score.speedBonus}</span>
              </div>
            )}
            {session.score.streakBonus > 0 && (
              <div className="flex justify-between text-orange-500">
                <span>{t('streakBonus', lang)}</span>
                <span>+{session.score.streakBonus}</span>
              </div>
            )}
            {session.score.timeBonus > 0 && (
              <div className="flex justify-between text-yellow-500">
                <span>{t('timeBonus', lang)}</span>
                <span>+{session.score.timeBonus}</span>
              </div>
            )}
            
            <div className="border-t-2 border-[var(--color-border)] pt-3 flex justify-between items-center text-lg font-black text-[var(--color-text-primary)]">
              <span>{t('totalScore', lang)}</span>
              <CoinCounter value={session.score.total} iconSize={22} className="text-xl" />
            </div>
          </div>
        </Card>

        {/* Performance Metrics chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Card className="p-3 bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]">
            <span className="text-xs font-black block text-[var(--color-text-muted)] uppercase tracking-wide">Accuracy</span>
            <span className="text-lg font-black">{Math.round(session.metrics.accuracy)}%</span>
          </Card>
          <Card className="p-3 bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]">
            <span className="text-xs font-black block text-[var(--color-text-muted)] uppercase tracking-wide">Power</span>
            <span className="text-lg font-black">{session.metrics.typingPower} WPM</span>
          </Card>
          <Card className="p-3 bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]">
            <span className="text-xs font-black block text-[var(--color-text-muted)] uppercase tracking-wide">Duration</span>
            <span className="text-lg font-black">{formatTime(session.metrics.completionTimeMs)}</span>
          </Card>
          <Card className="p-3 bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]">
            <span className="text-xs font-black block text-[var(--color-text-muted)] uppercase tracking-wide">Mistypes</span>
            <span className="text-lg font-black">{session.keystrokes.incorrect}</span>
          </Card>
        </div>

        {/* Badges Earned Trigger list */}
        {session.badgesEarned.length > 0 && (
          <div className="space-y-2 border-t pt-4">
            <span className="text-xs font-black text-slate-400 uppercase tracking-wider">Huy hiệu đạt được</span>
            <div className="flex flex-wrap gap-2 justify-center">
              {session.badgesEarned.map((badgeId) => (
                <span
                  key={badgeId}
                  className="px-3 py-1 bg-amber-100 text-amber-700 font-bold text-xs uppercase tracking-wide rounded-full border border-amber-200"
                >
                  🏅 {t(`earnedBadge`, lang).replace('{name}', badgeId)}
                </span>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* Next actions */}
      <div className="flex flex-col sm:flex-row gap-4 mt-6">
        <Button variant="ghost" onClick={() => setScreen('worldmap')} className="flex-1">
          {t('worldMap', lang)}
        </Button>
        <Button variant="ghost" onClick={handleRetryClick} className="flex-1">
          {t('playAgain', lang)}
        </Button>
        {isSuccess && (
          <Button onClick={handleNextClick} className="flex-1">
            {nextL ? t('nextMission', lang) : t('worldMap', lang)}
          </Button>
        )}
      </div>

    </div>
  );
};
export default ResultScreen;
