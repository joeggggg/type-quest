import React from 'react';
import type { CharCell } from '../types';

interface PromptTextProps {
  cells: CharCell[];
  cursor?: number;
  isError?: boolean;
}

export const PromptText: React.FC<PromptTextProps> = ({
  cells,
}) => {
  return (
    <div 
      className="flex flex-wrap items-center justify-center gap-1.5 p-6 rounded-[28px] bg-white/90 backdrop-blur-md border border-white/40 shadow-xl select-none font-mono text-slate-800"
      style={{ fontSize: '32px' }}
      aria-label="Typing text prompt"
    >
      {cells.map((cell, idx) => {
        const { char, state } = cell;
        const isSpace = char === ' ';

        let cellClasses = 'relative px-1.5 py-0.5 rounded-[6px] transition-all duration-150 ';

        switch (state) {
          case 'correct':
            cellClasses += 'bg-emerald-100 text-emerald-600 font-bold';
            break;
          case 'incorrect':
            cellClasses += 'bg-rose-100 text-rose-500 font-bold animate-shake';
            break;
          case 'current':
            cellClasses += 'bg-[var(--color-highlight-bg)] text-[var(--color-highlight-text)] font-bold border-b-4 border-[var(--color-brand)] animate-pulse';
            break;
          case 'pending':
          default:
            cellClasses += 'text-slate-400';
            break;
        }

        return (
          <span
            key={idx}
            className={cellClasses}
          >
            {/* If it's a space, render a space symbol to guide the child */}
            {isSpace ? (
              <span className={`opacity-40 font-sans ${state === 'current' ? 'text-[var(--color-brand)] opacity-80' : ''}`}>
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
