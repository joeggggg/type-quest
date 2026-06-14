import React from 'react';
import type { Avatar } from '../types';

interface AvatarBubbleProps {
  avatar: Avatar;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  selected?: boolean;
  locked?: boolean;
  onClick?: () => void;
}

export const AvatarBubble: React.FC<AvatarBubbleProps> = ({
  avatar,
  size = 'md',
  selected = false,
  locked = false,
  onClick,
}) => {
  const sizeClasses = {
    sm: 'w-10 h-10 border-2',
    md: 'w-16 h-16 border-[3px]',
    lg: 'w-24 h-24 border-4',
    xl: 'w-32 h-32 border-4',
  };

  const iconSizes = {
    sm: 18,
    md: 32,
    lg: 48,
    xl: 64,
  };

  // Render inline vector graphic for full self-containment
  const renderAvatarIcon = (icon: string, color: string, pxSize: number) => {
    if (icon.startsWith('/') || icon.startsWith('http://') || icon.startsWith('https://') || icon.endsWith('.svg')) {
      return (
        <img
          src={icon}
          alt=""
          style={{ width: `${pxSize}px`, height: `${pxSize}px` }}
          className="select-none pointer-events-none object-contain"
        />
      );
    }

    if (!['Orbit', 'Cpu', 'Trees', 'Waves', 'Sparkles', 'Flame'].includes(icon)) {
      return (
        <span 
          style={{ fontSize: `${pxSize * 0.8}px` }} 
          className="select-none leading-none flex items-center justify-center pointer-events-none"
        >
          {icon}
        </span>
      );
    }

    switch (icon) {
      case 'Orbit': // Astro Fox
        return (
          <svg width={pxSize} height={pxSize} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M3 20a10 10 0 0 1 14.18-12.18" />
            <path d="M21 4a10 10 0 0 1-14.18 12.18" />
          </svg>
        );
      case 'Cpu': // Robo Bot
        return (
          <svg width={pxSize} height={pxSize} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="4" y="4" width="16" height="16" rx="2" />
            <path d="M9 9h6v6H9z" />
            <path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 15h3M1 9h3M1 15h3" />
          </svg>
        );
      case 'Trees': // Jungle Monkey
        return (
          <svg width={pxSize} height={pxSize} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2L3 9h18z" />
            <path d="M12 8l-6 6h12z" />
            <path d="M12 14l-4 5h8z" />
            <path d="M12 19v3" />
          </svg>
        );
      case 'Waves': // Ocean Turtle
        return (
          <svg width={pxSize} height={pxSize} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.6 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
            <path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.6 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
            <path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.6 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1" />
          </svg>
        );
      case 'Sparkles': // Magic Cat
        return (
          <svg width={pxSize} height={pxSize} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.3-6.3l-.7.7M6.7 17.3l-.7.7m12.6 0l-.7-.7M6.7 6.7l-.7-.7N" />
            <path d="M10 8.5L12 6l2 2.5L16.5 8 14 10l2.5 2-2.5.5-2 2.5-2-2.5-2.5-.5L9 10 6.5 8z" />
          </svg>
        );
      case 'Flame': // Dino Dash
        return (
          <svg width={pxSize} height={pxSize} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z" />
          </svg>
        );
      default:
        return (
          <svg width={pxSize} height={pxSize} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2.5">
            <circle cx="12" cy="12" r="10" />
            <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
          </svg>
        );
    }
  };

  const color = locked ? '#94A3B8' : avatar.color;

  return (
    <button
      type="button"
      onClick={!locked ? onClick : undefined}
      disabled={locked && !onClick}
      className={`relative flex items-center justify-center rounded-full transition-all duration-200 select-none ${
        sizeClasses[size]
      } ${
        selected ? 'ring-4 ring-[var(--color-brand)] scale-105 shadow-md' : 'hover:scale-105 active:scale-95'
      } ${locked ? 'bg-slate-200' : 'bg-white'}`}
      style={{
        borderColor: color,
        cursor: locked ? 'not-allowed' : 'pointer',
      }}
      aria-label={`Select avatar ${avatar.name} ${locked ? '(locked)' : ''}`}
    >
      <div className={locked ? 'opacity-35 grayscale' : ''}>
        {renderAvatarIcon(avatar.icon, color, iconSizes[size])}
      </div>

      {locked && (
        <div className="absolute inset-0 flex items-center justify-center bg-slate-500/20 rounded-full">
          <svg
            width={size === 'sm' ? 12 : 20}
            height={size === 'sm' ? 12 : 20}
            viewBox="0 0 24 24"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="drop-shadow-md"
          >
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
      )}
    </button>
  );
};
