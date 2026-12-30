import React from 'react';

export interface ConsentToggleProps {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export const ConsentToggle: React.FC<ConsentToggleProps> = ({
  title,
  description,
  checked,
  onChange,
}) => {
  return (
    <div className="bg-[var(--color-highlight-bg)]/60 p-4 rounded-[16px] border border-[var(--color-border)] space-y-3">
      <div className="flex items-center justify-between gap-3">
        <span className="font-black text-[var(--color-text-primary)]">{title}</span>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            className="sr-only peer"
            checked={checked}
            onChange={(e) => onChange(e.target.checked)}
          />
          <div className="w-11 h-6 bg-[var(--color-bg-muted)] peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--color-brand)]" />
        </label>
      </div>
      <p className="text-xs font-bold text-[var(--color-text-secondary)] leading-relaxed">
        {description}
      </p>
    </div>
  );
};
