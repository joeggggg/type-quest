import React from 'react';
import { useProfileStore } from '../store/profileStore';
import { ACHIEVEMENTS } from '../content/achievements';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { ProgressBar } from '../components/ProgressBar';
import { AvatarBubble } from '../components/AvatarBubble';
import { AVATARS } from '../content/avatars';
import { WORLDS } from '../content/worlds';

export const AchievementsScreen: React.FC = () => {
  const { getActiveProfile } = useProfileStore();

  const activeProfile = getActiveProfile()!;
  const lang = activeProfile.preferredLanguage;

  const earnedCount = activeProfile.earnedBadgeIds.length;
  const totalCount = ACHIEVEMENTS.length;

  const renderBadgeIcon = (iconName: string, color: string, isEarned: boolean) => {
    const size = 36;
    const strokeColor = isEarned ? color : '#94A3B8';
    
    switch (iconName) {
      case 'Trophy': // First Rescue
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
            <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
            <path d="M4 22h16" />
            <path d="M10 14.66V17c0 .55-.45 1-1 1H4v2h16v-2h-5c-.55 0-1-.45-1-1v-2.34" />
            <path d="M12 2a7 7 0 0 1 7 7c0 2.57-1.46 4.79-3.57 5.86a2 2 0 0 1-1.43 0L12 14l-2 1a2 2 0 0 1-1.43 0C6.46 13.79 5 11.57 5 9a7 7 0 0 1 7-7z" />
          </svg>
        );
      case 'Flame': // Streak Cadet
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
          </svg>
        );
      case 'Zap': // Combo Master
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
          </svg>
        );
      case 'Gauge': // Typing Cadet
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 12a9 9 0 0 1 15-6.7L12 12Z" />
            <path d="M19 12a9 9 0 0 1-9 9" />
            <circle cx="12" cy="12" r="1" />
          </svg>
        );
      case 'Rocket': // Speed Demon
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4.5 16.5c-1.5 1.25-2.5 3.5-2.5 3.5s2.25-1 3.5-2.5" />
            <path d="M12 12l9-9-9 9Z" />
            <path d="M12 12v9l4-4-4-5Z" />
            <path d="M12 12H3l4 4 5-4Z" />
          </svg>
        );
      case 'Target': // Perfect Aim
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <circle cx="12" cy="12" r="6" />
            <circle cx="12" cy="12" r="2" />
          </svg>
        );
      case 'Star': // Star Collector
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        );
      case 'Globe': // Space Conqueror
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
        );
      default:
        return (
          <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={strokeColor} strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
          </svg>
        );
    }
  };

  const getRarityColor = (rarity: 'bronze' | 'silver' | 'gold') => {
    switch (rarity) {
      case 'gold': return '#FFD23F'; // Gold color
      case 'silver': return '#94A3B8'; // Slate/Silver
      case 'bronze':
      default:
        return '#CD7F32'; // Bronze warm brown
    }
  };

  const getAchievementName = (a: any) => (lang === 'vi' ? a.nameVi : a.name);
  const getAchievementDesc = (a: any) => (lang === 'vi' ? a.descriptionVi : a.description);

  return (
    <div className="max-w-4xl mx-auto px-6 py-6 space-y-8 min-h-[calc(100vh-80px)] text-left">
      
      {/* 1. Header with Badges progress */}
      <Card className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50 p-5 border-2 border-slate-100">
        <div>
          <h3 className="text-2xl font-black text-slate-800 dark:text-slate-100">
            {t('badgesGridTitle', lang)}
          </h3>
          <p className="text-sm font-bold text-slate-400 dark:text-slate-600 mt-1">
            {t('badgesProgress', lang)
              .replace('{earned}', earnedCount.toString())
              .replace('{total}', totalCount.toString())}
          </p>
        </div>
        
        {/* Progress bar */}
        <div className="w-full max-w-xs">
          <ProgressBar value={earnedCount} max={totalCount} color="bg-[#FF6B4A]" height="sm" />
        </div>
      </Card>

      {/* 2. Badge Grid layout */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {ACHIEVEMENTS.map((ach) => {
          const isEarned = activeProfile.earnedBadgeIds.includes(ach.id);
          const rarityColor = getRarityColor(ach.rarity);
          const name = getAchievementName(ach);
          const desc = getAchievementDesc(ach);

          return (
            <Card
              key={ach.id}
              className={`flex flex-col items-center text-center p-4 min-h-[180px] justify-between relative ${
                isEarned 
                  ? 'border-amber-200 bg-amber-50/5 dark:bg-amber-950/5' 
                  : 'bg-slate-100/50 dark:bg-slate-900/50 border-dashed opacity-65'
              }`}
            >
              {/* Badge Rarity ribbon dot */}
              <div 
                className="absolute top-3 right-3 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 shadow-sm"
                style={{ backgroundColor: rarityColor }}
                title={`${ach.rarity} tier`}
              />

              {/* Badge Icon */}
              <div className={`p-3 rounded-full ${isEarned ? 'bg-amber-100/60 dark:bg-amber-950/20' : 'bg-slate-200 dark:bg-slate-800 text-slate-400'}`}>
                {renderBadgeIcon(ach.icon, rarityColor, isEarned)}
              </div>

              {/* Text info */}
              <div className="space-y-1 mt-2">
                <h4 className={`text-base font-black ${isEarned ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 dark:text-slate-600'}`}>
                  {name}
                </h4>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-600 leading-normal">
                  {desc}
                </p>
              </div>

              {/* Earned tag status */}
              {isEarned && (
                <span className="text-[10px] font-black text-amber-600 dark:text-amber-500 uppercase tracking-widest mt-2">
                  UNLOCKED
                </span>
              )}
            </Card>
          );
        })}
      </div>

      {/* 3. Unlocked Worlds and Avatars grids */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Unlocked Avatars */}
        <Card className="p-5">
          <h4 className="text-lg font-black text-slate-800 dark:text-slate-100 mb-4">
            Heroes Unlocked
          </h4>
          <div className="flex flex-wrap gap-4">
            {AVATARS.map((av) => {
              const isUnlocked = activeProfile.unlockedAvatarIds.includes(av.id);
              return (
                <div key={av.id} className="flex flex-col items-center gap-1.5">
                  <AvatarBubble avatar={av} size="md" locked={!isUnlocked} />
                  <span className={`text-xs font-black ${isUnlocked ? 'text-slate-700 dark:text-slate-350' : 'text-slate-400 dark:text-slate-600'}`}>
                    {av.name.split(' ')[1] || av.name}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Unlocked Worlds */}
        <Card className="p-5">
          <h4 className="text-lg font-black text-slate-800 dark:text-slate-100 mb-4">
            {t('unlockedWorldsTitle', lang)}
          </h4>
          <div className="grid grid-cols-2 gap-2 text-sm font-bold">
            {WORLDS.map((w) => {
              const isUnlocked = activeProfile.unlockedWorldIds.includes(w.id);
              const wName = lang === 'vi' ? w.nameVi : w.name;
              
              return (
                <div
                  key={w.id}
                  className={`p-3 rounded-[16px] flex items-center gap-2 border ${
                    isUnlocked
                      ? 'border-[#FF6B4A]/20 bg-orange-50/5 dark:bg-orange-950/5 text-slate-700 dark:text-slate-300'
                      : 'border-slate-200 dark:border-slate-800 text-slate-450 bg-slate-100/50 dark:bg-slate-900/50 opacity-60'
                  }`}
                >
                  <span className="text-xl">
                    {w.template === 'space-rescue' ? '🪐' :
                     w.template === 'jungle-run' ? '🌴' :
                     w.template === 'ocean-quest' ? '🐚' :
                     w.template === 'castle-quest' ? '🔑' : '🦕'}
                  </span>
                  <span className="font-black truncate">{wName}</span>
                </div>
              );
            })}
          </div>
        </Card>
        
      </div>

    </div>
  );
};
export default AchievementsScreen;
