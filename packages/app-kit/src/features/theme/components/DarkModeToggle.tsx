import React from 'react';
import type { ColorMode, ResolvedColorMode } from '../types';

export interface DarkModeToggleProps {
  colorMode: ColorMode;
  resolvedColorMode: ResolvedColorMode;
  onToggle: () => void;
  onSelectMode?: (mode: ColorMode) => void;
  /** 'button' toggles light/dark with one click; 'segmented' exposes light / dark / system */
  variant?: 'button' | 'segmented';
  labels?: {
    light?: string;
    dark?: string;
    system?: string;
  };
  className?: string;
}

export const DarkModeToggle: React.FC<DarkModeToggleProps> = ({
  colorMode,
  resolvedColorMode,
  onToggle,
  onSelectMode,
  variant = 'button',
  labels,
  className = '',
}) => {
  const lightLabel = labels?.light ?? 'Light';
  const darkLabel = labels?.dark ?? 'Dark';
  const systemLabel = labels?.system ?? 'Auto';

  if (variant === 'segmented' && onSelectMode) {
    const options: { id: ColorMode; label: string; icon: string }[] = [
      { id: 'light', label: lightLabel, icon: '☀️' },
      { id: 'dark', label: darkLabel, icon: '🌙' },
      { id: 'system', label: systemLabel, icon: '💻' },
    ];

    return (
      <div
        className={`inline-flex bg-[var(--color-bg-muted)] p-1 rounded-full text-xs font-bold shadow-sm ${className}`}
        role="group"
        aria-label="Color mode"
      >
        {options.map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelectMode(opt.id)}
            className={`px-2.5 py-1 rounded-full transition-all cursor-pointer flex items-center gap-1 ${
              colorMode === opt.id
                ? 'bg-[var(--color-brand)] text-white shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
            aria-pressed={colorMode === opt.id}
          >
            <span aria-hidden="true">{opt.icon}</span>
            <span>{opt.label}</span>
          </button>
        ))}
      </div>
    );
  }

  const isDark = resolvedColorMode === 'dark';

  return (
    <button
      type="button"
      onClick={onToggle}
      title={isDark ? darkLabel : lightLabel}
      aria-label={isDark ? `Switch to ${lightLabel} mode` : `Switch to ${darkLabel} mode`}
      aria-pressed={isDark}
      className={`p-2 bg-[var(--color-bg-muted)] hover:opacity-90 rounded-full cursor-pointer transition-all flex items-center justify-center text-sm shadow-sm text-[var(--color-text-primary)] ${className}`}
    >
      {isDark ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      ) : (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        </svg>
      )}
    </button>
  );
};
