import React from 'react';

export interface BottomNavItem<T extends string = string> {
  id: T;
  label: string;
  icon: React.ReactNode;
}

export interface BottomNavProps<T extends string = string> {
  items: BottomNavItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  className?: string;
}

export function BottomNav<T extends string = string>({
  items,
  activeId,
  onSelect,
  className = '',
}: BottomNavProps<T>) {
  return (
    <nav
      className={`fixed bottom-0 left-0 right-0 h-20 bg-[var(--color-bg-card)] border-t-2 border-[var(--color-border)] shadow-lg flex items-center justify-around px-4 z-40 select-none ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className={`flex flex-col items-center justify-center w-16 h-16 rounded-[16px] font-black text-xs transition-colors gap-1 cursor-pointer ${
              isActive
                ? 'text-[var(--color-brand)]'
                : 'text-[var(--color-text-muted)] hover:text-[var(--color-brand)]'
            }`}
            aria-current={isActive ? 'page' : undefined}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
