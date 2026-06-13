import React from 'react';
import { CharCell } from '../types';

interface PromptTextProps {
  cells: CharCell[];
  cursor: number;
  isError?: boolean;
}

export const PromptText: React.FC<PromptTextProps> = ({
  cells,
  cursor,
  isError = false,
}) => {
  return (
    <div 
      className="flex flex-wrap items-center justify-center gap-1.5 p-6 rounded-[24px] bg-slate-50 dark:bg-slate-900/40 border-2 border-slate-150 dark:border-slate-800/80 shadow-inner select-none font-mono"
      style={{ fontSize: '32px' }}
      aria-label="Typing text prompt"
    >
      {cells.map((cell, idx) => {
        const { char, state } = cell;
        const isSpace = char === ' ';

        let cellClasses = 'relative px-1.5 py-0.5 rounded-[6px] transition-all duration-150 ';

        switch (state) {
          case 'correct':
            cellClasses += 'bg-emerald-100 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold';
            break;
          case 'incorrect':
            cellClasses += 'bg-rose-100 dark:bg-rose-950/40 text-rose-500 dark:text-rose-400 font-bold animate-shake';
            break;
          case 'current':
            cellClasses += 'bg-orange-50 dark:bg-orange-950/20 text-[#FF6B4A] font-bold border-b-4 border-[#FF6B4A] animate-pulse';
            break;
          case 'pending':
          default:
            cellClasses += 'text-slate-400 dark:text-slate-600';
            break;
        }

        return (
          <span
            key={idx}
            className={cellClasses}
          >
            {/* If it's a space, render a space symbol to guide the child */}
            {isSpace ? (
              <span className={`opacity-40 font-sans ${state === 'current' ? 'text-[#FF6B4A] opacity-80' : ''}`}>
                ␣
              </span>
            ) : (
              char
            )}
          </span>
        );
      })}
    </div>
  );
};
