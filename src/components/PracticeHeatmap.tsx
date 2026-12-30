import React, { useState } from 'react';
import type { RoundSession, Locale } from '../types';

interface PracticeHeatmapProps {
  history: RoundSession[];
  lang?: Locale;
}

export const PracticeHeatmap: React.FC<PracticeHeatmapProps> = ({
  history,
  lang = 'en',
}) => {
  // Setup selected day state for interactive tap feedback on mobile
  const [selectedDayInfo, setSelectedDayInfo] = useState<string | null>(null);

  // Generate calendar days: 16 weeks (112 days)
  // Aligned so that the first day is Sunday of the week 15 weeks ago, and the last is Saturday of this week.
  const today = new Date();
  const currentDay = today.getDay(); // 0 (Sun) - 6 (Sat)
  const sundayOfCurrentWeek = new Date(today);
  sundayOfCurrentWeek.setDate(today.getDate() - currentDay);

  const startDate = new Date(sundayOfCurrentWeek);
  startDate.setDate(sundayOfCurrentWeek.getDate() - 15 * 7);
  startDate.setHours(0, 0, 0, 0);

  const days: Date[] = [];
  for (let i = 0; i < 112; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    days.push(d);
  }

  // Pre-aggregate history by Date string for O(N) lookup
  const sessionsByDateStr = history.reduce<Record<string, RoundSession[]>>((acc, s) => {
    const d = new Date(s.startedAt);
    const dateStr = d.toDateString();
    if (!acc[dateStr]) {
      acc[dateStr] = [];
    }
    acc[dateStr].push(s);
    return acc;
  }, {});

  // Compute stats for the last 16 weeks
  let totalMinutes = 0;
  let activeDays = 0;
  let totalRounds = 0;

  const dayGridData = days.map((day) => {
    const dateStr = day.toDateString();
    const sessions = sessionsByDateStr[dateStr] || [];
    
    // Calculate total duration in milliseconds
    const totalDurationMs = sessions.reduce((sum, s) => sum + (s.endedAt - s.startedAt), 0);
    
    // Convert to minutes, ensuring any activity takes at least 1 minute
    const minutes = sessions.length > 0 ? Math.max(1, Math.round(totalDurationMs / 60000)) : 0;

    totalMinutes += minutes;
    if (sessions.length > 0) {
      activeDays++;
      totalRounds += sessions.length;
    }

    // Determine color level
    let level = 0;
    if (minutes > 0 && minutes <= 3) level = 1;
    else if (minutes >= 4 && minutes <= 7) level = 2;
    else if (minutes >= 8 && minutes <= 15) level = 3;
    else if (minutes > 15) level = 4;

    return {
      day,
      dateStr,
      sessionsCount: sessions.length,
      minutes,
      level,
    };
  });

  const avgMinutesPerDay = activeDays > 0 ? Math.round((totalMinutes / activeDays) * 10) / 10 : 0;

  // Build month labels at the top
  const monthLabels: { text: string; colIndex: number }[] = [];
  let prevMonth = -1;
  for (let col = 0; col < 16; col++) {
    const sunday = days[col * 7];
    const month = sunday.getMonth();
    if (month !== prevMonth) {
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthsVi = ['Thg 1', 'Thg 2', 'Thg 3', 'Thg 4', 'Thg 5', 'Thg 6', 'Thg 7', 'Thg 8', 'Thg 9', 'Thg 10', 'Thg 11', 'Thg 12'];
      monthLabels.push({
        text: lang === 'vi' ? monthsVi[month] : months[month],
        colIndex: col,
      });
      prevMonth = month;
    }
  }

  const handleCellClick = (cell: typeof dayGridData[0]) => {
    const dateOptions: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric' };
    const dateFormatted = cell.day.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', dateOptions);
    
    let info = '';
    if (lang === 'vi') {
      info = `${dateFormatted} • Gõ ${cell.sessionsCount} bài tập (${cell.minutes} phút)`;
    } else {
      info = `${dateFormatted} • Practice: ${cell.sessionsCount} rounds (${cell.minutes} mins)`;
    }
    setSelectedDayInfo(info);
  };

  const getIntensityClass = (level: number) => {
    switch (level) {
      case 1:
        return 'bg-[var(--color-brand)] opacity-25';
      case 2:
        return 'bg-[var(--color-brand)] opacity-50';
      case 3:
        return 'bg-[var(--color-brand)] opacity-75';
      case 4:
        return 'bg-[var(--color-brand)] opacity-100';
      case 0:
      default:
        return 'bg-[var(--color-bg-muted)]';
    }
  };

  // Row lists (0 = Sunday, 1 = Monday, etc.)
  const dayNames = lang === 'vi' ? ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="w-full space-y-6 text-left">
      {/* Mini Stats Summary */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[var(--color-bg-subtle)] p-3 rounded-[16px] border border-[var(--color-border)] text-center">
          <span className="text-[10px] sm:text-xs font-black text-[var(--color-text-muted)] uppercase tracking-wider block">
            {lang === 'vi' ? 'Số Ngày Tập' : 'Practice Days'}
          </span>
          <span className="text-xl sm:text-2xl font-black text-[var(--color-brand)] block mt-0.5">
            {activeDays}
          </span>
        </div>
        <div className="bg-[var(--color-bg-subtle)] p-3 rounded-[16px] border border-[var(--color-border)] text-center">
          <span className="text-[10px] sm:text-xs font-black text-[var(--color-text-muted)] uppercase tracking-wider block">
            {lang === 'vi' ? 'Tổng Số Phút' : 'Total Minutes'}
          </span>
          <span className="text-xl sm:text-2xl font-black text-[var(--color-brand)] block mt-0.5">
            {totalMinutes}
          </span>
        </div>
        <div className="bg-[var(--color-bg-subtle)] p-3 rounded-[16px] border border-[var(--color-border)] text-center">
          <span className="text-[10px] sm:text-xs font-black text-[var(--color-text-muted)] uppercase tracking-wider block">
            {lang === 'vi' ? 'Trung Bình/Ngày' : 'Avg Min/Day'}
          </span>
          <span className="text-xl sm:text-2xl font-black text-[var(--color-brand)] block mt-0.5">
            {avgMinutesPerDay}
          </span>
        </div>
      </div>

      {/* Grid Container */}
      <div className="p-4 rounded-[20px] border-2 border-[var(--color-border)] bg-[var(--color-bg-subtle)] shadow-inner overflow-x-auto select-none">
        <div className="min-w-[420px] flex flex-col space-y-1">
          {/* Month Header Row */}
          <div className="flex pl-[38px] text-[10px] font-black text-slate-400 h-4 relative">
            {monthLabels.map((lbl, idx) => (
              <span
                key={idx}
                className="absolute"
                style={{ left: `${38 + lbl.colIndex * 24}px` }}
              >
                {lbl.text}
              </span>
            ))}
          </div>

          {/* Grid Rows: 7 rows for days of the week */}
          <div className="flex gap-2.5">
            {/* Day name labels column */}
            <div className="flex flex-col justify-between text-[10px] font-black text-slate-400 w-7 pr-1.5 h-[142px] py-[3px] text-right">
              <span>{dayNames[0]}</span>
              <span>{dayNames[2]}</span>
              <span>{dayNames[4]}</span>
              <span>{dayNames[6]}</span>
            </div>

            {/* Calendar grid (16 columns of 7 rows) */}
            <div className="grid grid-flow-col grid-rows-7 gap-1 h-[142px]">
              {dayGridData.map((cell, idx) => {
                const dateOptions: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
                const dayStr = cell.day.toLocaleDateString(lang === 'vi' ? 'vi-VN' : 'en-US', dateOptions);
                const tooltipText = lang === 'vi' 
                  ? `${dayStr}: ${cell.minutes} phút (${cell.sessionsCount} bài)` 
                  : `${dayStr}: ${cell.minutes} min (${cell.sessionsCount} rd)`;

                return (
                  <div
                    key={idx}
                    onClick={() => handleCellClick(cell)}
                    className={`w-[17px] h-[17px] rounded-[3.5px] transition-all duration-150 hover:scale-125 hover:shadow-sm cursor-pointer relative group ${getIntensityClass(
                      cell.level
                    )}`}
                  >
                    {/* Tooltip (Desktop hover) */}
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[9px] font-black px-1.5 py-0.5 rounded shadow opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity duration-150 whitespace-nowrap z-10">
                      {tooltipText}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Legend & Selected Info Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-xs font-bold text-slate-500">
        {/* Selected day details info */}
        <div className="flex-1 font-mono text-[11px] text-[var(--color-brand)] animate-pulse">
          {selectedDayInfo || (lang === 'vi' ? '💡 Chạm vào ô để xem thông tin tập luyện' : '💡 Tap a cell to inspect practice details')}
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-slate-400">
          <span>{lang === 'vi' ? 'Ít' : 'Less'}</span>
          <div className="w-3.5 h-3.5 bg-[var(--color-bg-muted)] rounded-[2.5px]" />
          <div className="w-3.5 h-3.5 bg-[var(--color-brand)] opacity-25 rounded-[2.5px]" />
          <div className="w-3.5 h-3.5 bg-[var(--color-brand)] opacity-50 rounded-[2.5px]" />
          <div className="w-3.5 h-3.5 bg-[var(--color-brand)] opacity-75 rounded-[2.5px]" />
          <div className="w-3.5 h-3.5 bg-[var(--color-brand)] opacity-100 rounded-[2.5px]" />
          <span>{lang === 'vi' ? 'Nhiều' : 'More'}</span>
        </div>
      </div>
    </div>
  );
};
export default PracticeHeatmap;
