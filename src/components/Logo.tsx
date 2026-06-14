import React from 'react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export const Logo: React.FC<LogoProps> = ({ className = '', size = 'md' }) => {
  const sizeClasses = {
    sm: {
      container: 'gap-1.5',
      svg: 'w-6 h-6',
      text: 'text-xl',
      subtext: 'text-[9px]'
    },
    md: {
      container: 'gap-2',
      svg: 'w-10 h-10',
      text: 'text-3xl',
      subtext: 'text-[11px]'
    },
    lg: {
      container: 'gap-3',
      svg: 'w-14 h-14 md:w-16 md:h-16',
      text: 'text-4xl md:text-5xl',
      subtext: 'text-[12px] md:text-[13px]'
    },
    xl: {
      container: 'gap-3 md:gap-4',
      svg: 'w-20 h-20 md:w-28 md:h-28',
      text: 'text-5xl md:text-7xl',
      subtext: 'text-[12px] md:text-base'
    }
  };

  const selectedSize = sizeClasses[size];

  return (
    <div className={`flex items-center ${selectedSize.container} select-none ${className}`}>
      {/* 3D Mechanical Keycap SVG */}
      <svg
        className={`${selectedSize.svg} drop-shadow-md transition-transform duration-300 hover:scale-110 active:translate-y-0.5`}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Outer Shadow & Bevel */}
        <rect x="5" y="10" width="90" height="85" rx="22" fill="#94A3B8" />
        <rect x="5" y="10" width="90" height="80" rx="22" fill="#CBD5E1" />
        
        {/* Keycap Side / Slanted Walls */}
        <rect x="10" y="13" width="80" height="72" rx="18" fill="#E2E8F0" />
        <rect x="10" y="18" width="80" height="67" rx="18" fill="#F1F5F9" />
        
        {/* Keycap Dish (Inner Face) */}
        <rect x="18" y="21" width="64" height="52" rx="12" fill="url(#keycapGradient)" />
        
        {/* Rocket Icon Body */}
        <path
          d="M50 30C44 37 42 45 42 53C42 56 44 57 46 57H54C56 57 58 56 58 53C58 45 56 37 50 30Z"
          fill="url(#rocketGradient)"
        />
        {/* Rocket Wings */}
        <path
          d="M42 53C42 58 38 61 34 62C36 64 39 65 43 65H57C61 65 64 64 66 62C62 61 58 58 58 53"
          fill="#FFD23F"
        />
        {/* Exhaust flame */}
        <path
          d="M47 65C47 72 50 77 50 77C50 77 53 72 53 65H47Z"
          fill="url(#fireGradient)"
        />
        {/* Rocket Window */}
        <circle cx="50" cy="42" r="4" fill="#EAFBF4" />

        {/* Gradients */}
        <defs>
          <linearGradient id="keycapGradient" x1="50" y1="21" x2="50" y2="73" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E2E8F0" />
          </linearGradient>
          <linearGradient id="rocketGradient" x1="50" y1="30" x2="50" y2="57" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FF6B4A" />
            <stop offset="1" stopColor="#FF8FB1" />
          </linearGradient>
          <linearGradient id="fireGradient" x1="50" y1="65" x2="50" y2="77" gradientUnits="userSpaceOnUse">
            <stop stopColor="#FFB800" />
            <stop offset="1" stopColor="#FF6B4A" />
          </linearGradient>
        </defs>
      </svg>

      {/* Brand Text */}
      <div className="flex flex-col justify-center font-roboto">
        <h1 className={`font-black tracking-tight leading-none ${selectedSize.text} flex items-center`}>
          <span className="text-[var(--color-text-primary)]">Type</span>
          <span className="bg-gradient-to-r from-[var(--color-brand)] via-[var(--color-bubble)] to-[var(--color-sunshine)] bg-clip-text text-transparent ml-1">
            Quest
          </span>
          {/* Flashing Caret */}
          <span className="inline-block w-[3px] h-[0.7em] bg-[var(--color-brand)] ml-1.5 animate-pulse" style={{ animationDuration: '0.8s' }} />
        </h1>
        <span className={`font-bold tracking-wider uppercase text-[var(--color-text-secondary)] opacity-80 mt-0.5 ${selectedSize.subtext}`}>
          Kids Typing Adventure
        </span>
      </div>
    </div>
  );
};
