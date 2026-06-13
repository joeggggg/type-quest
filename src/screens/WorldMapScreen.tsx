import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { WORLDS } from '../content/worlds';
import { isLevelUnlocked, isWorldUnlocked } from '../engine/progression';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StarRating } from '../components/StarRating';
import { ProgressBar } from '../components/ProgressBar';
import { AvatarBubble } from '../components/AvatarBubble';
import { AVATARS } from '../content/avatars';
import { Level, StoryWorld } from '../types';

export const WorldMapScreen: React.FC = () => {
  const { setScreen, startRound, selectWorld, selectedWorldId } = useGameStore();
  const { getActiveProfile } = useProfileStore();

  const activeProfile = getActiveProfile()!;
  const lang = activeProfile.preferredLanguage;

  const activeAvatar = AVATARS.find((a) => a.id === activeProfile.avatarId)!;

  // Selected level for briefing preview modal
  const [previewLevel, setPreviewLevel] = useState<Level | null>(null);

  // Active expanded world
  const currentWorldId = selectedWorldId || 'space';
  const currentWorld = WORLDS.find((w) => w.id === currentWorldId)!;

  const handleWorldSelect = (worldId: string) => {
    selectWorld(worldId);
  };

  const handleLevelClick = (level: Level, world: StoryWorld) => {
    const unlocked = isLevelUnlocked(activeProfile, level, world);
    if (unlocked) {
      setPreviewLevel(level);
    }
  };

  const handleStartMission = () => {
    if (previewLevel) {
      startRound(previewLevel, lang);
      setPreviewLevel(null);
    }
  };

  // Localized title & description getters
  const getWorldName = (w: StoryWorld) => (lang === 'vi' ? w.nameVi : w.name);
  const getWorldBlurb = (w: StoryWorld) => (lang === 'vi' ? w.blurbVi : w.blurb);
  const getLevelTitle = (l: Level) => (lang === 'vi' ? l.titleVi : l.title);

  // Get localized mission copy triggers
  const getMissionObjective = (level: Level) => {
    const temp = WORLDS.find(w => w.id === level.worldId)!.template;
    switch (temp) {
      case 'space-rescue':
        return lang === 'vi' ? `Lái phi thuyền giải cứu thú cưng trong ${level.timeLimitSec} giây!` : `Type correctly before the oxygen runs out!`;
      case 'jungle-run':
        return lang === 'vi' ? `Nhảy qua vách đá và xây xong cầu gỗ!` : `Type correctly to leap platforms and repair the bridge!`;
      case 'ocean-quest':
        return lang === 'vi' ? `Dọn dẹp san hô bị ô nhiễm!` : `Type correctly to clean the reef and save turtles!`;
      case 'castle-quest':
        return lang === 'vi' ? `Dỗ dành bé rồng ngủ ngon!` : `Type magic runes to unlock doors and soothe the baby dragon!`;
      case 'dino-dash':
        return lang === 'vi' ? `Đưa ổ trứng khủng long lánh nạn!` : `Type fast to outrun the hot volcanic lava flow!`;
      default:
        return '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-6 min-h-[calc(100vh-80px)] flex flex-col justify-between">
      
      {/* Top Header Panel (XP and Level) */}
      <Card className="flex flex-col sm:flex-row items-center gap-4 bg-slate-50/50 p-4 border-2 border-slate-100 mb-6">
        <div className="flex items-center gap-3">
          <AvatarBubble avatar={activeAvatar} size="sm" />
          <div className="text-left">
            <h3 className="text-lg font-black text-slate-800 dark:text-slate-100">{activeProfile.name}</h3>
            <span className="text-xs font-bold text-[#FF6B4A] uppercase tracking-wider">
              {t('level', lang)} {activeProfile.level}
            </span>
          </div>
        </div>
        
        {/* XP Progress bar */}
        <div className="flex-1 w-full max-w-md">
          {/* Level progress percentages */}
          {(() => {
            const currentXp = activeProfile.xp;
            const level = activeProfile.level;
            const currentThreshold = (100 * level * (level - 1)) / 2;
            const nextThreshold = (100 * (level + 1) * level) / 2;
            const progress = currentXp - currentThreshold;
            const needed = nextThreshold - currentThreshold;
            
            return (
              <ProgressBar
                value={progress}
                max={needed}
                showLabel
                color="bg-[#FF6B4A]"
              />
            );
          })()}
        </div>

        {/* Total Score display */}
        <div className="flex flex-col items-end text-right">
          <span className="text-xs font-bold text-slate-400 dark:text-slate-600 uppercase tracking-wider">Total Score</span>
          <span className="text-lg font-black text-slate-700 dark:text-slate-200">{activeProfile.totalScore.toLocaleString()} pts</span>
        </div>
      </Card>

      {/* Main Grid: Worlds Selector and levels list */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        
        {/* Left side: List of Worlds */}
        <div className="md:col-span-1 flex flex-col gap-3">
          <h3 className="text-xl font-black text-slate-800 dark:text-slate-200 text-left mb-1">
            {t('worlds', lang)}
          </h3>
          {WORLDS.map((world) => {
            const unlocked = isWorldUnlocked(activeProfile, world);
            const isActive = currentWorldId === world.id;
            const name = getWorldName(world);

            return (
              <Card
                key={world.id}
                interactive={unlocked}
                selected={isActive}
                locked={!unlocked}
                onClick={() => unlocked && handleWorldSelect(world.id)}
                className={`text-left p-4 relative overflow-hidden transition-all duration-200 ${
                  isActive ? 'bg-orange-50/5 dark:bg-orange-950/5 border-[#FF6B4A]' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-base font-black text-slate-800 dark:text-slate-200">{name}</h4>
                    <p className="text-xs text-slate-400 dark:text-slate-600 font-bold mt-0.5">
                      {unlocked ? `Level ${world.levels[0].tier} +` : `Unlocks at Lvl ${world.unlockAtLevel}`}
                    </p>
                  </div>
                  {!unlocked && (
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="text-slate-400">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Right side: Expanded World details and Levels */}
        <div className="md:col-span-2 flex flex-col gap-4">
          <div className="text-left mb-2">
            <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">
              {getWorldName(currentWorld)}
            </h3>
            <p className="text-sm font-bold text-slate-500 dark:text-slate-400 mt-1">
              {getWorldBlurb(currentWorld)}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {currentWorld.levels.map((level) => {
              const unlocked = isLevelUnlocked(activeProfile, level, currentWorld);
              const stars = activeProfile.starsByLevel[level.id] || 0;
              const title = getLevelTitle(level);
              
              return (
                <Card
                  key={level.id}
                  interactive={unlocked}
                  locked={!unlocked}
                  onClick={() => handleLevelClick(level, currentWorld)}
                  className={`flex flex-col justify-between text-left p-4 min-h-[120px] ${
                    unlocked 
                      ? 'border-[#FF6B4A]/20 hover:border-[#FF6B4A]' 
                      : 'border-slate-200 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/50'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-wider">
                        Mission {level.index}
                      </span>
                      <h4 className="text-base font-black text-slate-800 dark:text-slate-200">{title}</h4>
                    </div>
                    
                    {/* Locked/Unlocked indicators */}
                    {!unlocked ? (
                      <span className="p-1 bg-slate-200 dark:bg-slate-800 rounded-full">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-slate-400">
                          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                        </svg>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-orange-100 dark:bg-orange-950/40 text-xs font-black text-[#FF6B4A] uppercase tracking-wider">
                        {level.tier}
                      </span>
                    )}
                  </div>

                  {/* Stars earned */}
                  {unlocked && (
                    <div className="mt-2">
                      <StarRating value={stars} size={20} />
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>

      </div>

      {/* Briefing Preview Modal Overlay */}
      {previewLevel && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-lg bg-white dark:bg-slate-900 border-2 border-[#FF6B4A]/30">
            <div className="text-left space-y-4">
              
              {/* Localized Briefing Header */}
              <div className="border-b-2 border-[var(--color-border)] pb-3 flex justify-between items-center">
                <div>
                  <span className="text-xs font-black text-[#FF6B4A] uppercase tracking-wider">
                    {t('play', lang)} · World {currentWorld.name}
                  </span>
                  <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">
                    Mission {previewLevel.index}: {getLevelTitle(previewLevel)}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-black text-slate-600 dark:text-slate-400 uppercase tracking-wider">
                  {previewLevel.tier}
                </span>
              </div>

              {/* Story illustration panel */}
              <div className={`p-4 rounded-[20px] text-center font-bold text-lg leading-relaxed ${
                currentWorld.id === 'space' ? 'world-overlay-space' :
                currentWorld.id === 'jungle' ? 'world-overlay-jungle' :
                currentWorld.id === 'ocean' ? 'world-overlay-ocean' :
                currentWorld.id === 'castle' ? 'world-overlay-castle' :
                'world-overlay-dino'
              }`}>
                {/* Visual thematic emoji */}
                <span className="text-4xl block mb-2 animate-bounce-slow">
                  {currentWorld.template === 'space-rescue' ? '👽' :
                   currentWorld.template === 'jungle-run' ? '🐒' :
                   currentWorld.template === 'ocean-quest' ? '🐢' :
                   currentWorld.template === 'castle-quest' ? '🐉' : '🌋'}
                </span>
                <p className="text-base font-bold italic">
                  "{getMissionObjective(previewLevel)}"
                </p>
              </div>

              {/* Mission Objective info */}
              <div className="space-y-1.5 font-bold text-sm text-slate-600 dark:text-slate-400">
                <p>⭐ <strong>Target:</strong> Type {previewLevel.targetPrompts} correct templates.</p>
                <p>⏱️ <strong>Time Limit:</strong> {previewLevel.timeLimitSec} seconds.</p>
                <p>🎉 <strong>Reward:</strong> +{previewLevel.xpReward} XP upon success.</p>
              </div>

              {/* CTAs */}
              <div className="flex gap-4 pt-2">
                <Button variant="ghost" onClick={() => setPreviewLevel(null)} className="flex-1">
                  Cancel
                </Button>
                <Button onClick={handleStartMission} className="flex-1">
                  {t('startMission', lang)}
                </Button>
              </div>

            </div>
          </Card>
        </div>
      )}

    </div>
  );
};
export default WorldMapScreen;
