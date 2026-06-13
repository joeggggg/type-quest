import React from 'react';
import { useProfileStore } from '../store/profileStore';
import { useGameStore } from '../store/gameStore';
import { t } from '../content/locales';
import { Card } from '../components/Card';
import { Button } from '../components/Button';
import { StarRating } from '../components/StarRating';
import { TrendChart } from '../components/TrendChart';

export const HistoryScreen: React.FC = () => {
  const { setScreen } = useGameStore();
  const { getActiveProfile, history } = useProfileStore();

  const activeProfile = getActiveProfile()!;
  const lang = activeProfile.preferredLanguage;

  // Filter history logs for the active profile
  const profileHistory = history.filter((s) => s.profileId === activeProfile.id);

  // If no history logs, render the empty state
  if (profileHistory.length === 0) {
    return (
      <div className="max-w-md mx-auto px-6 py-12 text-center min-h-[calc(100vh-80px)] flex flex-col justify-center items-center space-y-6">
        <span className="text-7xl block animate-bounce-slow">🗺️</span>
        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-200">
          {t('noAdventures', lang)}
        </h3>
        <Button variant="primary" onClick={() => setScreen('worldmap')}>
          Let's Play!
        </Button>
      </div>
    );
  }

  // Calculate Averages and Best
  const totalRounds = profileHistory.length;
  const bestScore = Math.max(...profileHistory.map((s) => s.score.total), 0);
  
  const totalAccuracy = profileHistory.reduce((sum, s) => sum + s.metrics.accuracy, 0);
  const avgAccuracy = Math.round(totalAccuracy / totalRounds);

  const totalSpeed = profileHistory.reduce((sum, s) => sum + s.metrics.typingPower, 0);
  const avgSpeed = Math.round(totalSpeed / totalRounds);

  // Extract trends for the last 10 rounds
  const last10Rounds = [...profileHistory].slice(-10);
  const accuracyTrend = last10Rounds.map((s) => s.metrics.accuracy);
  const speedTrend = last10Rounds.map((s) => s.metrics.typingPower);

  const formatDate = (epochMs: number) => {
    const d = new Date(epochMs);
    const day = d.getDate().toString().padStart(2, '0');
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[d.getMonth()];
    const hours = d.getHours().toString().padStart(2, '0');
    const mins = d.getMinutes().toString().padStart(2, '0');
    return `${day}-${month} ${hours}:${mins}`;
  };

  const formatDuration = (ms: number) => {
    const totalSec = Math.round(ms / 1000);
    return `${totalSec}s`;
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-6 space-y-8 min-h-[calc(100vh-80px)]">
      
      {/* 1. Summary Cards row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="p-4 text-center bg-slate-50/50">
          <span className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-wide">
            {t('roundsPlayed', lang)}
          </span>
          <span className="text-2xl font-black text-slate-700 dark:text-slate-200 block mt-1">
            {totalRounds}
          </span>
        </Card>
        <Card className="p-4 text-center bg-slate-50/50">
          <span className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-wide">
            {t('avgAccuracy', lang)}
          </span>
          <span className="text-2xl font-black text-emerald-500 block mt-1">
            {avgAccuracy}%
          </span>
        </Card>
        <Card className="p-4 text-center bg-slate-50/50">
          <span className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-wide">
            {t('avgSpeed', lang)}
          </span>
          <span className="text-2xl font-black text-sky-500 block mt-1">
            {avgSpeed} WPM
          </span>
        </Card>
        <Card className="p-4 text-center bg-slate-50/50">
          <span className="text-xs font-black text-slate-400 dark:text-slate-600 uppercase tracking-wide">
            {t('bestScore', lang)}
          </span>
          <span className="text-2xl font-black text-yellow-500 block mt-1">
            {bestScore.toLocaleString()}
          </span>
        </Card>
      </div>

      {/* 2. Visual Charts Row (Accuracy and Speed Trends) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="p-5">
          <TrendChart series={accuracyTrend} label={t('accuracyTrend', lang)} maxVal={100} suffix="%" />
        </Card>
        <Card className="p-5">
          <TrendChart series={speedTrend} label={t('speedTrend', lang)} maxVal={60} suffix=" WPM" />
        </Card>
      </div>

      {/* 3. History logs table / card list */}
      <div className="space-y-4 text-left">
        <h3 className="text-2xl font-black text-slate-800 dark:text-slate-200">
          Round Logs
        </h3>
        
        <div className="space-y-3">
          {[...profileHistory].reverse().map((round) => {
            const isWin = round.outcome === 'success';
            
            return (
              <Card
                key={round.id}
                className={`flex flex-col sm:flex-row justify-between sm:items-center p-4 gap-4 ${
                  isWin 
                    ? 'border-emerald-100 dark:border-emerald-950/20' 
                    : 'border-rose-100 dark:border-rose-950/20 bg-rose-50/5'
                }`}
              >
                {/* Level Title + Timestamp */}
                <div>
                  <h4 className="font-black text-slate-800 dark:text-slate-100 text-base">
                    {round.missionName}
                  </h4>
                  <span className="text-xs text-slate-400 font-bold font-mono">
                    {formatDate(round.startedAt)}
                  </span>
                </div>

                {/* Score and Stars */}
                <div className="flex items-center gap-4">
                  <div className="text-left font-mono">
                    <span className="text-xs text-slate-400 font-bold block leading-none">SCORE</span>
                    <span className="font-black text-sm text-yellow-500">
                      {round.score.total.toLocaleString()}
                    </span>
                  </div>
                  <StarRating value={round.stars} size={16} />
                </div>

                {/* Performance indicators */}
                <div className="flex gap-6 font-mono text-xs font-bold text-slate-500">
                  <div>
                    <span className="text-slate-400 block leading-none mb-0.5">ACCURACY</span>
                    <span>{Math.round(round.metrics.accuracy)}%</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block leading-none mb-0.5">SPEED</span>
                    <span>{round.metrics.typingPower} WPM</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block leading-none mb-0.5">DURATION</span>
                    <span>{formatDuration(round.metrics.completionTimeMs)}</span>
                  </div>
                </div>

                {/* Pass/Fail indicator tag */}
                <div>
                  <span className={`inline-block px-3 py-1 text-xs font-black uppercase tracking-wider rounded-full ${
                    isWin
                      ? 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400'
                      : 'bg-rose-100 dark:bg-rose-950/40 text-rose-500 dark:text-rose-400'
                  }`}>
                    {isWin ? t('success', lang) : t('failed', lang)}
                  </span>
                </div>

              </Card>
            );
          })}
        </div>
      </div>

    </div>
  );
};
export default HistoryScreen;
