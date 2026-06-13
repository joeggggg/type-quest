import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { PromptText } from '../components/PromptText';
import { ProgressBar } from '../components/ProgressBar';
import { CoinCounter } from '../components/CoinCounter';
import { HiddenInput, HiddenInputRef } from '../components/HiddenInput';
import { WORLDS } from '../content/worlds';

export const GameplayScreen: React.FC = () => {
  const {
    activeRound,
    tickTimer,
    pauseRound,
    resumeRound,
    quitRound,
    handleInputUpdate,
    setScreen,
  } = useGameStore();

  const { getActiveProfile } = useProfileStore();

  const activeProfile = getActiveProfile()!;
  const lang = activeProfile.preferredLanguage;

  const inputRef = useRef<HiddenInputRef>(null);
  const [localInputValue, setLocalInputValue] = useState('');

  // Auto-focus helper
  const focusInput = () => {
    if (activeRound?.status === 'active' && inputRef.current) {
      inputRef.current.focus();
    }
  };

  // Timer countdown loop
  useEffect(() => {
    if (!activeRound || activeRound.status !== 'active') return;

    const interval = setInterval(() => {
      tickTimer();
    }, 1000);

    return () => clearInterval(interval);
  }, [activeRound?.status, tickTimer]);

  // Sync input value when prompt changes
  useEffect(() => {
    if (activeRound) {
      setLocalInputValue('');
      focusInput();
    }
  }, [activeRound?.promptIndex]);

  // Set focus automatically when entering active state
  useEffect(() => {
    if (activeRound?.status === 'active') {
      // Small timeout to allow render completion
      setTimeout(focusInput, 50);
    }
  }, [activeRound?.status]);

  // Key event listeners for Briefing screen Spacebar start
  useEffect(() => {
    const handleGlobalKeys = (e: KeyboardEvent) => {
      if (!activeRound) return;

      if (activeRound.status === 'briefing' && e.code === 'Space') {
        e.preventDefault();
        handleStartClick();
      }
    };

    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, [activeRound?.status]);

  if (!activeRound) {
    return null;
  }

  const { mission, promptIndex, cells, remainingSec, tally, currentStreak, bestStreak, status } = activeRound;
  const currentPrompt = mission.prompts[promptIndex];
  const world = WORLDS.find((w) => w.id === mission.level.worldId)!;
  const isTimeCritical = remainingSec / mission.level.timeLimitSec < 0.25;

  const handleStartClick = () => {
    // Transition to active state
    useGameStore.setState({
      activeRound: {
        ...activeRound,
        status: 'active',
        correctKeystrokeTimestamps: [Date.now()], // Set baseline start
      },
    });
  };

  const handleInputChange = (newValue: string, prevValue: string) => {
    setLocalInputValue(newValue);
    
    // Check if input represents rapid paste (block multiple keys added instantly, VAL-08)
    const isPaste = newValue.length - prevValue.length > 2;
    if (isPaste) {
      // Reset input back to previous value
      setLocalInputValue(prevValue);
      return;
    }

    // Call game store update with relaxed validation parameter set to true
    handleInputUpdate(newValue, prevValue, true);
  };

  const getThemedStyleOverlay = () => {
    switch (world.id) {
      case 'space': return 'world-overlay-space';
      case 'jungle': return 'world-overlay-jungle';
      case 'ocean': return 'world-overlay-ocean';
      case 'castle': return 'world-overlay-castle';
      case 'dino': return 'world-overlay-dino';
      default: return 'bg-slate-50';
    }
  };

  return (
    <div 
      className={`fixed inset-0 z-40 overflow-y-auto flex flex-col justify-between p-6 select-none transition-all duration-300 ${getThemedStyleOverlay()}`}
      onClick={focusInput} // Clicking anywhere refocuses the hidden input field
    >
      
      {/* Hidden Textarea Interceptor */}
      <HiddenInput
        ref={inputRef}
        value={localInputValue}
        onChange={handleInputChange}
        disabled={status !== 'active'}
      />

      {/* 1. BRIEFING STATE OVERLAY */}
      {status === 'briefing' && (
        <div className="flex-1 flex flex-col justify-center items-center max-w-md mx-auto text-center space-y-6">
          <Card className="p-6 bg-white/10 dark:bg-black/20 backdrop-blur-md border-white/20 text-white space-y-4 shadow-2xl">
            <span className="text-sm font-black text-[#FFD23F] uppercase tracking-wider">
              Ready for adventure?
            </span>
            <h2 className="text-3xl font-black">{lang === 'vi' ? mission.level.titleVi : mission.level.title}</h2>
            
            {/* Mission Thematic Story icon */}
            <span className="text-6xl block animate-bounce-slow">
              {world.template === 'space-rescue' ? '🚀' :
               world.template === 'jungle-run' ? '🌳' :
               world.template === 'ocean-quest' ? '🌊' :
               world.template === 'castle-quest' ? '🏰' : '🦖'}
            </span>

            <p className="text-base font-bold italic leading-relaxed">
              "{mission.storySetup}"
            </p>
            <p className="text-sm font-bold text-slate-350">
              {mission.objective}
            </p>

            <div className="pt-4 flex flex-col gap-3">
              <Button size="lg" variant="primary" onClick={handleStartClick}>
                {t('resume', lang)}
              </Button>
              <span className="text-xs font-bold text-slate-400">
                ({t('startText', lang)})
              </span>
            </div>
          </Card>
        </div>
      )}

      {/* 2. PLAYING / PAUSED INTERACTIVE INTERFACE */}
      {status !== 'briefing' && (
        <div className="flex-1 flex flex-col justify-between max-w-4xl mx-auto w-full">
          
          {/* Top HUD (Timers, Progress, Streak, Coins) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 items-center mb-6">
            
            {/* Timer */}
            <Card className="flex items-center gap-3 p-3 bg-white/10 dark:bg-black/10 border-white/10 text-white">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={isTimeCritical ? '#FF8FB1' : '#FFFFFF'} strokeWidth="2.5" className={isTimeCritical ? 'animate-pulse' : ''}>
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <div className="text-left font-mono">
                <span className="text-xs font-bold block text-white/55">TIME</span>
                <span className={`text-xl font-black ${isTimeCritical ? 'text-[#FF8FB1]' : ''}`}>
                  {remainingSec}s
                </span>
              </div>
            </Card>

            {/* Streak Tracker */}
            <Card className="flex items-center gap-3 p-3 bg-white/10 dark:bg-black/10 border-white/10 text-white">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFD23F" strokeWidth="2.5">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
              </svg>
              <div className="text-left">
                <span className="text-xs font-bold block text-white/55">STREAK</span>
                <span className="text-xl font-black">{currentStreak}</span>
              </div>
            </Card>

            {/* Score */}
            <Card className="flex items-center justify-between p-3 bg-white/10 dark:bg-black/10 border-white/10 text-white sm:col-span-1">
              <div className="text-left">
                <span className="text-xs font-bold block text-white/55">SCORE</span>
                <CoinCounter value={currentStreak * 10} iconSize={20} className="text-lg" />
              </div>
            </Card>

            {/* Progress Bar */}
            <Card className="flex flex-col justify-center p-3 bg-white/10 dark:bg-black/10 border-white/10 text-white">
              <div className="flex justify-between items-center text-xs font-bold text-white/55 mb-1">
                <span>PROGRESS</span>
                <span>{promptIndex} / {mission.level.targetPrompts}</span>
              </div>
              <ProgressBar value={promptIndex} max={mission.level.targetPrompts} color="bg-[#3DDC84]" height="sm" />
            </Card>

          </div>

          {/* Gameplay Prompt Canvas (Middle) */}
          <div className="flex-1 flex flex-col justify-center items-center my-6 space-y-6">
            
            {/* Story/Briefing Header */}
            <div className="text-center text-white space-y-2 mb-2 max-w-xl">
              <p className="text-lg font-bold italic leading-relaxed">
                "{mission.storySetup}"
              </p>
              <span className="inline-block px-3 py-1 bg-white/15 rounded-full text-xs font-black uppercase tracking-wide">
                Target: {getLevelTitle(mission.level)}
              </span>
            </div>

            {/* Main Character Cell Input Canvas */}
            <div className="w-full max-w-2xl bg-white/5 dark:bg-black/10 p-2 rounded-[28px] border border-white/15">
              <PromptText cells={cells} cursor={activeRound.cursor} isError={cells.some(c => c.state === 'incorrect')} />
            </div>

            {/* Mobile soft keyboard focus trigger helper */}
            <div className="text-xs font-bold text-white/45 flex items-center gap-1.5 cursor-pointer bg-white/5 px-4 py-2 rounded-full hover:bg-white/10 transition-colors">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <rect x="2" y="4" width="20" height="16" rx="2" ry="2" />
                <path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M18 12h.01M7 16h10M10 12h4" />
              </svg>
              <span>Focus Typing Canvas</span>
            </div>

          </div>

          {/* Bottom Actions (Pause/Mute controls) */}
          <div className="flex justify-between items-center mt-6 border-t border-white/10 pt-4">
            <Button variant="ghost" className="border-white/20 text-white hover:bg-white/10" onClick={pauseRound}>
              {t('pause', lang)}
            </Button>
            
            {/* Streak flame indicator */}
            {currentStreak >= 5 && (
              <span className="flex items-center gap-1.5 px-3 py-1 bg-orange-500 text-white font-black text-xs uppercase tracking-wide rounded-full shadow-[0_2px_10px_rgba(249,115,22,0.3)] animate-pulse">
                🔥 {t('combo', lang)} (+{Math.min(currentStreak * 10, 200)} pts)
              </span>
            )}
          </div>

        </div>
      )}

      {/* 3. PAUSED OVERLAY */}
      {status === 'paused' && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-4 z-55">
          <Card className="w-full max-w-sm bg-white dark:bg-slate-900 border-2 border-[#FF6B4A]/20">
            <div className="space-y-6 text-center">
              <h3 className="text-3xl font-black text-slate-800 dark:text-slate-100">Game Paused</h3>
              
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#FF6B4A" strokeWidth="2.5" className="mx-auto">
                <circle cx="12" cy="12" r="10" />
                <line x1="10" y1="15" x2="10" y2="9" />
                <line x1="14" y1="15" x2="14" y2="9" />
              </svg>

              <div className="flex flex-col gap-3 pt-2">
                <Button variant="primary" onClick={resumeRound}>
                  {t('resume', lang)}
                </Button>
                <Button variant="ghost" onClick={quitRound}>
                  {t('quit', lang)}
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}

    </div>
  );
};
export default GameplayScreen;
