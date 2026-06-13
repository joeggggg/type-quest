import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  selected?: boolean;
  locked?: boolean;
  children: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  interactive = false,
  selected = false,
  locked = false,
  children,
  className = '',
  ...props
}) => {
  const baseStyle = 'p-5 rounded-[24px] bg-[var(--color-bg-card)] border-2 border-[var(--color-border)] transition-all duration-200';
  
  const interactiveStyle = interactive && !locked
    ? 'hover:-translate-y-1 hover:shadow-lg cursor-pointer focus:outline-none focus:ring-4 focus:ring-[#FF6B4A]/40'
    : '';

  const selectedStyle = selected
    ? 'border-[#FF6B4A] shadow-[0_8px_24px_rgba(255,107,74,0.15)] bg-orange-50/10'
    : '';

  const lockedStyle = locked
    ? 'opacity-60 bg-slate-100/50 dark:bg-slate-900/50 cursor-not-allowed border-dashed'
    : '';

  return (
    <div
      tabIndex={interactive && !locked ? 0 : undefined}
      className={`${baseStyle} ${interactiveStyle} ${selectedStyle} ${lockedStyle} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
