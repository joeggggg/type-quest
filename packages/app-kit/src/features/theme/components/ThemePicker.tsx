import React from 'react';
import type { ThemePaletteOption } from '../types';

export interface ThemePickerProps {
  themes: ThemePaletteOption[];
  selectedTheme: string;
  onSelectTheme: (themeId: string) => void;
  className?: string;
}

export const ThemePicker: React.FC<ThemePickerProps> = ({
  themes,
  selectedTheme,
  onSelectTheme,
  className = '',
}) => {
  return (
    <div
      className={`flex items-center gap-2 bg-[var(--color-bg-muted)] p-1.5 rounded-full shadow-inner ${className}`}
      role="group"
      aria-label="Color theme picker"
    >
      {themes.map((item) => {
        const isSelected = selectedTheme === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectTheme(item.id)}
            title={item.label}
            style={{ backgroundColor: item.swatchColor }}
            className={`w-6 h-6 rounded-full cursor-pointer transition-all hover:scale-110 ${
              isSelected
                ? 'ring-2 ring-[var(--color-text-primary)] ring-offset-1 ring-offset-[var(--color-bg-muted)] scale-110 shadow-sm'
                : 'opacity-75 hover:opacity-100'
            }`}
            aria-label={`Switch theme to ${item.label}`}
            aria-pressed={isSelected}
          />
        );
      })}
    </div>
  );
};
