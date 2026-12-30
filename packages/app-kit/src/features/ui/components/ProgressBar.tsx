import React from 'react';

export interface ProgressBarProps {
  value: number;
  max: number;
  color?: string;
  height?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max,
  color = 'bg-[var(--color-brand)]',
  height = 'md',
  showLabel = false,
}) => {
  const percentage = max > 0 ? Math.min(Math.max((value / max) * 100, 0), 100) : 0;

  const heightStyles = {
    sm: 'h-2.5',
    md: 'h-4',
    lg: 'h-6',
  };

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-1 text-sm font-bold text-[var(--color-text-secondary)]">
        {showLabel && (
          <>
            <span>{Math.round(percentage)}%</span>
            <span>
              {value} / {max}
            </span>
          </>
        )}
      </div>
      <div className={`w-full bg-[var(--color-bg-muted)] rounded-full overflow-hidden ${heightStyles[height]}`}>
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
};
