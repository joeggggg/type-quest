import React from 'react';

interface ProgressBarProps {
  value: number; // 0..max
  max: number;
  color?: string; // hex or background color class
  height?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  color = 'bg-[#FF6B4A]',
  height = 'md',
  showLabel = false,
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const heightStyles = {
    sm: 'h-2.5',
    md: 'h-4',
    lg: 'h-6',
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1 text-sm font-bold text-slate-600 dark:text-slate-400">
        {showLabel && (
          <>
            <span>{Math.round(percentage)}%</span>
            <span>{value} / {max}</span>
          </>
        )}
      </div>
      <div className={`w-full bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden ${heightStyles[height]}`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
