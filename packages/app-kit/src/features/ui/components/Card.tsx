import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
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
  const baseStyle =
    'p-5 rounded-[24px] bg-[var(--color-bg-card)] text-[var(--color-text-primary)] border-2 border-[var(--color-border)] transition-all duration-200';

  const interactiveStyle =
    interactive && !locked
      ? 'hover:-translate-y-1 hover:shadow-lg cursor-pointer focus:outline-none focus:ring-4 focus:ring-[var(--color-brand)]/40'
      : '';

  const selectedStyle = selected
    ? 'border-[var(--color-brand)] shadow-[0_8px_24px_rgba(0,0,0,0.08)] bg-[var(--color-highlight-bg)]/40'
    : '';

  const lockedStyle = locked
    ? 'opacity-60 bg-[var(--color-bg-subtle)] cursor-not-allowed border-dashed'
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
