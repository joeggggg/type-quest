import React, { useEffect, useRef, useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { PromptText } from '../components/PromptText';
import { ProgressBar } from '../components/ProgressBar';
import { CoinCounter } from '../components/CoinCounter';
import type { HiddenInputRef } from '../components/HiddenInput';
import { HiddenInput } from '../components/HiddenInput';
import { WORLDS } from '../content/worlds';
import { KeyboardMinimap } from '../components/KeyboardMinimap';

export const GameplayScreen: React.FC = () => {
  const {
    activeRound,
    tickTimer,
    pauseRound,
    resumeRound,
    quitRound,
    handleInputUpdate,
  } = useGameStore();

  const { getActiveProfile } = useProfileStore();

  const activeProfile = getActiveProfile()!;
  const lang = activeProfile.preferredLanguage;

  const inputRef = useRef<HiddenInputRef>(null);
  const [localInputValue, setLocalInputValue] = useState('');
  const [flyingEmojis, setFlyingEmojis] = useState<{ id: string; emoji: string; left: number; delay: number }[]>([]);

  const handleStartClick = () => {
    if (!activeRound) return;
    useGameStore.setState({
      activeRound: {
        ...activeRound,
        status: 'active',
        correctKeystrokeTimestamps: [Date.now()], // Set baseline start
      },
    });
  };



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
      const timer = setTimeout(() => {
        setLocalInputValue('');
        focusInput();
      }, 0);
      return () => clearTimeout(timer);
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

  const roundStreak = activeRound?.currentStreak || 0;
  const roundStatus = activeRound?.status || 'briefing';

  // Flying emojis streak celebration trigger
  useEffect(() => {
    if (roundStatus === 'active' && roundStreak > 0 && roundStreak % 10 === 0) {
      let count = 2;
      if (roundStreak >= 50) count = 12;
      else if (roundStreak >= 40) count = 8;
      else if (roundStreak >= 30) count = 6;
      else if (roundStreak >= 20) count = 4;

      const emojiList = ['😱', '🙀', '🤪', '🥳', '🚀', '🦄', '🦖', '🎈', '👾', '🤠', '🌈', '⚡', '💥', '🌟', '🧁', '🍩', '🍕', '🎉'];
      const newEmojis = Array.from({ length: count }).map((_, i) => ({
        id: `${Date.now()}_${roundStreak}_${i}_${Math.random()}`,
        emoji: emojiList[Math.floor(Math.random() * emojiList.length)],
        left: Math.floor(Math.random() * 80) + 10, // 10% to 90%
        delay: Math.random() * 0.4, // 0s to 0.4s stagger
      }));

      const stateTimer = setTimeout(() => {
        setFlyingEmojis((prev) => [...prev, ...newEmojis]);
      }, 0);

      // Cleanup
      const timer = setTimeout(() => {
        setFlyingEmojis((prev) => prev.filter((e) => !newEmojis.find((ne) => ne.id === e.id)));
      }, 3500);

      return () => {
        clearTimeout(stateTimer);
        clearTimeout(timer);
      };
    }
  }, [roundStreak, roundStatus]);


  if (!activeRound) {
    return null;
  }

  const { mission, promptIndex, cells, remainingSec, currentStreak, status } = activeRound;
  const world = WORLDS.find((w) => w.id === mission.level.worldId)!;
  const isTimeCritical = remainingSec / mission.level.timeLimitSec < 0.25;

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

  const renderScrollingBackground = () => {
    let sky = 'linear-gradient(to bottom, #FFF5F2 0%, #FFEBE5 100%)';
    let slowUrl = '';
    let mediumUrl = '';
    let fastUrl = '';
    
    switch (world.id) {
      case 'space':
        sky = 'radial-gradient(circle at top, #1c103f 0%, #080314 100%)';
        slowUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='512'%3E%3Ccircle cx='40' cy='60' r='2' fill='%23fff' opacity='0.8'/%3E%3Ccircle cx='180' cy='140' r='1.5' fill='%23fff' opacity='0.5'/%3E%3Ccircle cx='320' cy='280' r='2' fill='%23fff' opacity='0.9'/%3E%3Ccircle cx='460' cy='110' r='1.5' fill='%23fff' opacity='0.4'/%3E%3Ccircle cx='90' cy='380' r='2.5' fill='%23ffd23f' opacity='0.8'/%3E%3Ccircle cx='240' cy='430' r='1.5' fill='%23fff' opacity='0.7'/%3E%3Ccircle cx='400' cy='320' r='1' fill='%23fff' opacity='0.4'/%3E%3C/svg%3E\")";
        mediumUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='512'%3E%3Ccircle cx='100' cy='200' r='24' fill='%238b5cf6' opacity='0.15'/%3E%3Ccircle cx='380' cy='80' r='16' fill='%23ff8fb1' opacity='0.15'/%3E%3Cpath d='M360 80h40' stroke='%23ff8fb1' stroke-width='2' opacity='0.3'/%3E%3C/svg%3E\")";
        fastUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='128'%3E%3Cpath d='M0 64h512M0 96h512M64 64v64M192 64v64M320 64v64M448 64v64' stroke='%234ac3ff' stroke-width='1' opacity='0.15'/%3E%3C/svg%3E\")";
        break;
      case 'jungle':
        sky = 'linear-gradient(to bottom, #dff9fb 0%, #c7ecee 100%)';
        slowUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Cpath d='M100 120h80a30 30 0 0 0 0-60h-80a30 30 0 0 0 0 60zM300 80h60a20 20 0 0 0 0-40h-60a20 20 0 0 0 0 40z' fill='%23ffffff' opacity='0.6'/%3E%3C/svg%3E\")";
        mediumUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Cpath d='M0 256v-80l40-50 40 50 20-30 40 50 40-70 60 90h272v10h-512z' fill='%231b4d3e' opacity='0.25'/%3E%3C/svg%3E\")";
        fastUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='64'%3E%3Crect width='512' height='10' fill='%232ecc71'/%3E%3Crect y='10' width='512' height='54' fill='%238e44ad' opacity='0.1'/%3E%3Cpath d='M0 10v54M64 10v54M128 10v54M192 10v54M256 10v54M320 10v54M384 10v54M448 10v54' stroke='%2327ae60' stroke-width='2'/%3E%3C/svg%3E\")";
        break;
      case 'ocean':
        sky = 'linear-gradient(to bottom, #0ea5e9 0%, #075985 100%)';
        slowUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='512'%3E%3Cpath d='M0 100 Q 128 150 256 100 T 512 100M0 300 Q 128 250 256 300 T 512 300' fill='none' stroke='%23ffffff' stroke-width='3' opacity='0.1'/%3E%3C/svg%3E\")";
        mediumUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Cpath d='M50 256v-60c0-10 10-20 20-10s20 20 20 10M200 256v-90c0-15 15-30 30-15s30 30 30 15M400 256v-70c0-12 12-24 24-12s24 24 24 12' fill='none' stroke='%2367e8f9' stroke-width='8' stroke-linecap='round' opacity='0.25'/%3E%3C/svg%3E\")";
        fastUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Ccircle cx='80' cy='180' r='6' fill='%23ffffff' opacity='0.3'/%3E%3Ccircle cx='85' cy='220' r='4' fill='%23ffffff' opacity='0.3'/%3E%3Ccircle cx='250' cy='120' r='8' fill='%23ffffff' opacity='0.2'/%3E%3Ccircle cx='400' cy='200' r='5' fill='%23ffffff' opacity='0.3'/%3E%3C/svg%3E\")";
        break;
      case 'castle':
        sky = 'radial-gradient(circle at top, #3b0764 0%, #0f051d 100%)';
        slowUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Cpath d='M50 256V120h40v-30h10v30h40v136M300 256V80h60v-40h20v40h60v176' fill='%235b21b6' opacity='0.2'/%3E%3C/svg%3E\")";
        mediumUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='128'%3E%3Cpath d='M0 32h512M0 64h512M0 96h512M64 0v32M192 0v32M320 0v32M448 0v32M128 32v32M256 32v32M384 32v32M512 32v32M64 64v32M192 64v32M320 64v32M448 64v32M128 96v32M256 96v32M384 96v32M512 96v32' stroke='%238b5cf6' stroke-width='2' opacity='0.15'/%3E%3C/svg%3E\")";
        fastUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Crect x='120' y='140' width='6' height='6' fill='%23f97316' opacity='0.3'/%3E%3Crect x='280' y='80' width='8' height='8' fill='%23ef4444' opacity='0.25'/%3E%3Crect x='420' y='180' width='6' height='6' fill='%23facc15' opacity='0.4'/%3E%3C/svg%3E\")";
        break;
      case 'dino':
        sky = 'linear-gradient(to bottom, #ff7e5f 0%, #feb47b 100%)';
        slowUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Cpath d='M100 256l100-140h40l100 140zM350 256l60-80h20l60 80z' fill='%237c2d12' opacity='0.25'/%3E%3C/svg%3E\")";
        mediumUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='256'%3E%3Cpath d='M0 256c80-20 120-80 120-80s-10 80-120 80zM300 256c50-30 80-100 80-100s-5 100-80 100z' fill='%23065f46' opacity='0.2'/%3E%3C/svg%3E\")";
        fastUrl = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='64'%3E%3Crect width='512' height='20' fill='%2378350f'/%3E%3Crect y='20' width='512' height='44' fill='%23f97316' opacity='0.25'/%3E%3Cpath d='M0 20h512M128 20v44M384 20v44' stroke='%23ea580c' stroke-width='2'/%3E%3C/svg%3E\")";
        break;
    }

    return (
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none" style={{ background: sky }}>
        {/* Layer 1 - Slow Background */}
        {slowUrl && (
          <div 
            className="absolute inset-0 animate-scroll-slow opacity-50" 
            style={{ backgroundImage: slowUrl, backgroundRepeat: 'repeat-x', backgroundSize: 'auto 100%' }}
          />
        )}
        {/* Layer 2 - Medium Midground */}
        {mediumUrl && (
          <div 
            className="absolute bottom-16 left-0 right-0 h-64 animate-scroll-medium opacity-60" 
            style={{ backgroundImage: mediumUrl, backgroundRepeat: 'repeat-x', backgroundSize: '512px 100%' }}
          />
        )}
        {/* Layer 3 - Fast Foreground/Ground */}
        {fastUrl && (
          <div 
            className="absolute bottom-0 left-0 right-0 h-16 animate-scroll-fast" 
            style={{ backgroundImage: fastUrl, backgroundRepeat: 'repeat-x', backgroundSize: '512px 100%' }}
          />
        )}
      </div>
    );
  };


  return (
    <div 
      className="fixed inset-0 z-40 overflow-hidden flex flex-col justify-between p-6 select-none transition-all duration-300"
      onClick={focusInput} // Clicking anywhere refocuses the hidden input field
    >
      {/* Infinite scrolling retro background */}
      {renderScrollingBackground()}
      
      {/* Hidden Textarea Interceptor */}
      <HiddenInput
        ref={inputRef}
        value={localInputValue}
        onChange={handleInputChange}
        disabled={status !== 'active'}
      />

      {/* 1. BRIEFING STATE OVERLAY */}
      {status === 'briefing' && (
        <div className="flex-1 flex flex-col justify-center items-center max-w-md mx-auto text-center space-y-6 z-10">
          <Card className="p-6 bg-slate-900/60 backdrop-blur-md border-white/20 text-white space-y-4 shadow-2xl">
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
        <div className="flex-1 flex flex-col justify-between max-w-4xl mx-auto w-full z-10">
          
          {/* XP-style Time Bar */}
          <div className="w-full bg-slate-900/50 backdrop-blur-sm rounded-full h-8 border border-white/15 overflow-hidden relative mb-6 shadow-inner flex items-center">
            <div 
              className={`h-full transition-all duration-1000 ease-linear rounded-full ${
                isTimeCritical 
                  ? 'bg-rose-500 animate-pulse shadow-[0_0_12px_#f43f5e]' 
                  : remainingSec / mission.level.timeLimitSec < 0.5 
                    ? 'bg-amber-400' 
                    : 'bg-emerald-400'
              }`}
              style={{ width: `${(remainingSec / mission.level.timeLimitSec) * 100}%` }}
            />
            {/* Timer text overlay centered */}
            <div className="absolute inset-0 flex items-center justify-center font-black text-sm text-white drop-shadow-[0_1.5px_2px_rgba(0,0,0,0.8)] tracking-widest font-mono">
              TIME REMAINING: {remainingSec}s
            </div>
          </div>

          {/* Top HUD (Progress, Streak, Coins) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center mb-6">
            
            {/* Streak Tracker */}
            <Card className="flex items-center gap-3 p-3 bg-white/10 border-white/10 text-white">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#FFD23F" strokeWidth="2.5">
                <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
              </svg>
              <div className="text-left">
                <span className="text-xs font-bold block text-white/55">STREAK</span>
                <span className="text-xl font-black">{currentStreak}</span>
              </div>
            </Card>

            {/* Score */}
            <Card className="flex items-center justify-between p-3 bg-white/10 border-white/10 text-white">
              <div className="text-left">
                <span className="text-xs font-bold block text-white/55">SCORE</span>
                <CoinCounter value={currentStreak * 10} iconSize={20} className="text-lg" />
              </div>
            </Card>

            {/* Progress Bar */}
            <Card className="flex flex-col justify-center p-3 bg-white/10 border-white/10 text-white">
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
                Target: {mission.level.title}
              </span>
            </div>

            {/* Main Character Cell Input Canvas */}
            <div className="w-full max-w-2xl bg-white/5 p-2 rounded-[28px] border border-white/15">
              <PromptText cells={cells} cursor={activeRound.cursor} isError={cells.some(c => c.state === 'incorrect')} />
            </div>

            {/* Floating Keyboard Minimap (Bottom-Right Overlay) */}
            <div className="fixed bottom-24 right-6 z-50 pointer-events-auto hidden md:block">
              <KeyboardMinimap activeChar={cells[activeRound.cursor]?.char || ''} />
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
          <Card className="w-full max-w-sm bg-white border-2 border-[var(--color-brand)]/20">
            <div className="space-y-6 text-center">
              <h3 className="text-3xl font-black text-slate-800">Game Paused</h3>
              
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="var(--color-brand)" strokeWidth="2.5" className="mx-auto">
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

      {/* Flying Emojis Overlay */}
      <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
        {flyingEmojis.map((e) => (
          <div
            key={e.id}
            className="absolute bottom-0 text-5xl select-none leading-none animate-float-emoji"
            style={{
              left: `${e.left}%`,
              animationDelay: `${e.delay}s`,
            }}
          >
            {e.emoji}
          </div>
        ))}
      </div>

    </div>
  );
};
export default GameplayScreen;
