import type { LocaleOption } from '../types';

export interface LanguageToggleProps<TLocale extends string = string> {
  locales: LocaleOption<TLocale>[];
  activeLocale: TLocale;
  onChange: (locale: TLocale) => void;
  className?: string;
}

export function LanguageToggle<TLocale extends string = string>({
  locales,
  activeLocale,
  onChange,
  className = '',
}: LanguageToggleProps<TLocale>) {
  return (
    <div
      className={`flex bg-[var(--color-bg-muted)] p-1 rounded-full text-sm font-bold shadow-sm ${className}`}
      role="group"
      aria-label="Language switcher"
    >
      {locales.map((loc) => {
        const isActive = activeLocale === loc.code;
        return (
          <button
            key={loc.code}
            type="button"
            onClick={() => onChange(loc.code)}
            aria-pressed={isActive}
            className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
              isActive
                ? 'bg-[var(--color-brand)] text-white shadow-sm'
                : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)]'
            }`}
          >
            {loc.label}
          </button>
        );
      })}
    </div>
  );
}
