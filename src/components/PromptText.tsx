import React from 'react';
import type { CharCell } from '../types';
import { useProfileStore } from '../store/profileStore';

interface PromptTextProps {
  cells: CharCell[];
  cursor?: number;
  isError?: boolean;
}

interface WordGroup {
  type: 'word' | 'space';
  indices: number[];
  cells: CharCell[];
}

export const PromptText: React.FC<PromptTextProps> = ({
  cells,
}) => {
  const { getActiveProfile } = useProfileStore();
  const activeProfile = getActiveProfile();

  const textEffectsEnabled = activeProfile?.soundSettings?.textEffectsEnabled ?? true;
  const selectedEffect = activeProfile?.soundSettings?.selectedEffect ?? 'sparkle';

  // Group character cells into word segments to support word-level completion animations
  const groups: WordGroup[] = [];
  let currentGroup: { type: 'word' | 'space'; indices: number[] } | null = null;

  for (let idx = 0; idx < cells.length; idx++) {
    const cell = cells[idx];
    const isSpace = cell.char === ' ';
    const type = isSpace ? 'space' : 'word';

    if (!currentGroup || currentGroup.type !== type) {
      if (currentGroup) {
        groups.push({
          type: currentGroup.type,
          indices: currentGroup.indices,
          cells: currentGroup.indices.map((i: number) => cells[i])
        });
      }
      currentGroup = { type, indices: [idx] };
    } else {
      currentGroup.indices.push(idx);
    }
  }

  if (currentGroup) {
    groups.push({
      type: currentGroup.type,
      indices: currentGroup.indices,
      cells: currentGroup.indices.map((i: number) => cells[i])
    });
  }

  return (
    <div 
      className="flex flex-wrap items-center justify-center gap-x-2 gap-y-3 p-6 rounded-[28px] bg-white/90 backdrop-blur-md border border-white/40 shadow-xl select-none font-mono text-slate-800"
      style={{ fontSize: '32px' }}
      aria-label="Typing text prompt"
    >
      {groups.map((group, groupIdx) => {
        if (group.type === 'space') {
          return group.cells.map((cell, idx) => {
            const globalIdx = group.indices[idx];
            let cellClasses = 'relative px-1 py-0.5 rounded-[6px] transition-all duration-150 ';

            if (cell.state === 'current') {
              cellClasses += 'bg-[var(--color-highlight-bg)] text-[var(--color-highlight-text)] font-bold border-b-4 border-[var(--color-brand)] animate-pulse';
            } else {
              cellClasses += 'text-slate-400';
            }

            return (
              <span key={`space-${globalIdx}`} className={cellClasses}>
                <span className={`opacity-40 font-sans ${cell.state === 'current' ? 'text-[var(--color-brand)] opacity-80' : ''}`}>
                  ␣
                </span>
              </span>
            );
          });
        }

        // Check if word is typed correctly
        const isWordCorrect = group.cells.every(c => c.state === 'correct');
        const shouldAnimate = textEffectsEnabled && isWordCorrect;

        let animationClass = '';
        if (shouldAnimate) {
          if (selectedEffect === 'ash') {
            animationClass = 'animate-ash-dissolve';
          } else if (selectedEffect === 'sparkle') {
            animationClass = 'animate-sparkle-pop';
          } else if (selectedEffect === 'fragment') {
            animationClass = 'animate-fragment';
          }
        }

        return (
          <span key={`word-${groupIdx}`} className="inline-flex items-center">
            {group.cells.map((cell, idx) => {
              const globalIdx = group.indices[idx];
              let cellClasses = 'relative px-1 py-0.5 rounded-[6px] transition-all duration-150 ';

              switch (cell.state) {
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

              if (shouldAnimate) {
                cellClasses += ` ${animationClass}`;
              }

              return (
                <span
                  key={globalIdx}
                  className={cellClasses}
                  style={shouldAnimate ? { animationDelay: `${idx * 40}ms` } : undefined}
                >
                  {cell.char}
                </span>
              );
            })}
          </span>
        );
      })}
    </div>
  );
};
