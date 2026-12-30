import React, { useState } from 'react';
import { useGameStore } from '../store/gameStore';
import { useProfileStore } from '../store/profileStore';
import { WORLDS } from '../content/worlds';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { ProgressBar } from '../components/ProgressBar';
import { AvatarBubble } from '../components/AvatarBubble';
import { resolveAvatar } from '../content/avatars';
import { ThreeWorldMap } from '../components/ThreeWorldMap';
import type { Level } from '../types';

export const WorldMapScreen: React.FC = () => {
  const { startRound, setScreen } = useGameStore();
  const { getActiveProfile } = useProfileStore();

  const activeProfile = getActiveProfile()!;
  const lang = activeProfile.preferredLanguage;

  const activeAvatar = resolveAvatar(activeProfile.avatarId);

  // Focused level (hovered under car coordinates)
  const [focusedLevel, setFocusedLevel] = useState<Level | null>(null);

  // Selected level for briefing preview modal
  const [previewLevel, setPreviewLevel] = useState<Level | null>(null);

  const handleStartMission = () => {
    if (previewLevel) {
      startRound(previewLevel, lang);
      setPreviewLevel(null);
    }
  };

  // Localized title & description getters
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
      case 'cyber-city':
        return lang === 'vi' ? `Vượt qua tường lửa và khởi động lại lõi AI trung tâm!` : `Type high-tech code strings to override security!`;
      default:
        return '';
    }
  };

  const getLevelVariationLabel = (variation?: string) => {
    switch (variation) {
      case 'time-trial':
        return t('variationTimeTrial', lang);
      case 'boss':
        return t('variationBoss', lang);
      case 'survival':
        return t('variationSurvival', lang);
      default:
        return t('variationStandard', lang);
    }
  };

  // Profile XP threshold helper values
  const currentXp = activeProfile.xp;
  const level = activeProfile.level;
  const currentThreshold = (100 * level * (level - 1)) / 2;
  const nextThreshold = (100 * (level + 1) * level) / 2;
  const progress = currentXp - currentThreshold;
  const needed = nextThreshold - currentThreshold;

  return (
    <div className="fixed inset-0 w-screen h-screen bg-gradient-to-b from-[#d6f0ff] via-[#e8f6ff] to-[#fef3f8] text-slate-800 z-40 overflow-hidden select-none flex flex-col font-sans">
      
      {/* Bright Pastel Glassmorphic Header Bar */}
      <header className="h-16 bg-white/80 backdrop-blur-md border-b border-white/80 shadow-sm px-6 flex items-center justify-between z-20">
        
        {/* Left: Pill-styled Back Button */}
        <div className="flex items-center">
          <Button
            variant="ghost"
            onClick={() => setScreen('home')}
            className="bg-white/70 text-slate-700 border-purple-200 hover:bg-purple-50 hover:text-purple-900 flex items-center gap-2 px-4 py-2 rounded-xl min-h-[38px] text-sm"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"></line>
              <polyline points="12 19 5 12 12 5"></polyline>
            </svg>
            {lang === 'vi' ? 'Quay lại' : 'Back'}
          </Button>
        </div>

        {/* Center: Live Profile Stats & XP Progress */}
        <div className="flex items-center gap-4 bg-white/85 px-4 py-1.5 rounded-2xl border border-purple-100 shadow-xs">
          <AvatarBubble avatar={activeAvatar} size="sm" />
          <div className="text-left leading-tight">
            <h4 className="text-sm font-black text-slate-800">{activeProfile.name}</h4>
            <span className="text-[10px] font-black text-[var(--color-brand)] uppercase tracking-wider block">
              {t('level', lang)} {activeProfile.level}
            </span>
          </div>
          <div className="w-32 hidden sm:block mt-0.5">
            <ProgressBar
              value={progress}
              max={needed}
              color="bg-[var(--color-brand)]"
            />
          </div>
        </div>

        {/* Right: Total Score */}
        <div className="text-right leading-none">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-0.5">Total Score</span>
          <span className="text-base font-black text-slate-800">{activeProfile.totalScore.toLocaleString()} pts</span>
        </div>
      </header>

      {/* Main Full-Height Interactive Map Canvas */}
      <div className="flex-1 w-full h-full relative z-10">
        <ThreeWorldMap
          activeProfile={activeProfile}
          activeAvatar={activeAvatar}
          onFocusLevel={setFocusedLevel}
          onSelectLevel={setPreviewLevel}
        />

        {/* Interactive Floating Context Tooltip / Panel (Bottom Center) */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-full max-w-md px-4 pointer-events-none z-20">
          {focusedLevel ? (
            <div className="bg-white/95 backdrop-blur-md p-5 rounded-3xl border-2 border-[var(--color-brand)] shadow-[0_12px_32px_rgba(124,58,237,0.18)] pointer-events-auto text-left animate-bounce-short">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black text-[var(--color-brand)] uppercase tracking-wider block">
                  {getLevelVariationLabel(focusedLevel.variation)}
                </span>
                <span className="text-[10px] font-black text-purple-700 bg-purple-100 px-2 py-0.5 rounded uppercase tracking-wider">
                  {focusedLevel.tier}
                </span>
              </div>
              <h4 className="text-lg font-black text-slate-800 mt-1">
                M{focusedLevel.index}: {getLevelTitle(focusedLevel)}
              </h4>
              <p className="text-xs text-slate-600 font-bold mt-1.5 leading-relaxed">
                {getMissionObjective(focusedLevel)}
              </p>
              
              {/* Actions & Instructions */}
              <div className="mt-4 flex items-center justify-between gap-4">
                <Button
                  variant="ghost"
                  onClick={() => setPreviewLevel(focusedLevel)}
                  className="text-xs px-4 py-2 border-purple-200 text-slate-700 hover:bg-purple-50 hover:text-purple-900"
                >
                  Show Story
                </Button>
                <div className="text-right">
                  <span className="text-[10px] font-black text-slate-500 uppercase block tracking-wider mb-1">
                    {lang === 'vi' ? 'Nhấn PHÍM CÁCH hoặc TAB' : 'Press SPACE or TAB'}
                  </span>
                  <Button onClick={() => startRound(focusedLevel, lang)} className="text-xs px-6 py-2">
                    {lang === 'vi' ? 'Chơi ngay' : 'Play Now'}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white/90 backdrop-blur-md px-6 py-3 rounded-2xl border border-white shadow-lg text-center pointer-events-none">
              <p className="text-xs font-bold text-slate-700 flex items-center justify-center gap-2">
                <span>🚙</span>
                <span>
                  {lang === 'vi' 
                    ? 'Dùng các phím Mũi tên hoặc WASD để lái xe. Dừng ở trạm và nhấn SPACE/TAB để chơi!' 
                    : 'Use Arrow Keys or WASD to Drive. Stop at a checkpoint and press SPACE or TAB to play!'}
                </span>
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Briefing Preview Modal Overlay */}
      {previewLevel && (
        <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
          <Card className="w-full max-w-lg bg-slate-900 border-2 border-[var(--color-brand)]/40 p-6 text-white text-left">
            <div className="space-y-4">
              
              {/* Localized Briefing Header */}
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center">
                <div>
                  <span className="text-xs font-black text-[var(--color-brand)] uppercase tracking-wider block mb-0.5">
                    {getLevelVariationLabel(previewLevel.variation)} · {WORLDS.find(w => w.id === previewLevel.worldId)!.name}
                  </span>
                  <h3 className="text-2xl font-black text-white">
                    Mission {previewLevel.index}: {getLevelTitle(previewLevel)}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-full bg-slate-800 text-xs font-black text-slate-400 uppercase tracking-wider">
                  {previewLevel.tier}
                </span>
              </div>

              {/* Story illustration panel */}
              {(() => {
                const world = WORLDS.find(w => w.id === previewLevel.worldId)!;
                return (
                  <div className={`p-4 rounded-[20px] text-center font-bold text-lg leading-relaxed ${
                    world.id === 'space' ? 'world-overlay-space' :
                    world.id === 'jungle' ? 'world-overlay-jungle' :
                    world.id === 'ocean' ? 'world-overlay-ocean' :
                    world.id === 'castle' ? 'world-overlay-castle' :
                    world.id === 'dino' ? 'world-overlay-dino' :
                    'world-overlay-space' // cyber city backup
                  }`}>
                    {/* Visual thematic emoji */}
                    <span className="text-4xl block mb-2 animate-bounce-slow">
                      {world.template === 'space-rescue' ? '👽' :
                       world.template === 'jungle-run' ? '🐒' :
                       world.template === 'ocean-quest' ? '🐢' :
                       world.template === 'castle-quest' ? '🐉' :
                       world.template === 'dino-dash' ? '🌋' : '💻'}
                    </span>
                    <p className="text-base font-bold italic text-slate-100">
                      "{getMissionObjective(previewLevel)}"
                    </p>
                  </div>
                );
              })()}

              {/* Mission Objective info */}
              <div className="space-y-1.5 font-bold text-sm text-slate-350">
                <p>⭐ <strong>Target:</strong> Type {previewLevel.targetPrompts} correct templates.</p>
                <p>⏱️ <strong>Time Limit:</strong> {previewLevel.timeLimitSec} seconds.</p>
                <p>🎉 <strong>Reward:</strong> +{previewLevel.xpReward} XP upon success.</p>
              </div>

              {/* CTAs */}
              <div className="flex gap-4 pt-2">
                <Button variant="ghost" onClick={() => setPreviewLevel(null)} className="flex-1 bg-transparent border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white">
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
