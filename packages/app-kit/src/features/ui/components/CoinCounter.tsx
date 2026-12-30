import React, { useEffect, useState, useRef } from 'react';

export interface CoinCounterProps {
  value: number;
  iconSize?: number;
  className?: string;
}

export const CoinCounter: React.FC<CoinCounterProps> = ({
  value,
  iconSize = 24,
  className = '',
}) => {
  const [displayValue, setDisplayValue] = useState<number>(value);
  const valRef = useRef<number>(value);

  useEffect(() => {
    const startValue = valRef.current;
    const endValue = value;
    if (startValue === endValue) return;

    const duration = 400;
    const startTime = performance.now();
    let frameId = 0;

    const animate = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = progress * (2 - progress);
      const currentVal = Math.round(startValue + (endValue - startValue) * easeProgress);

      setDisplayValue(currentVal);
      valRef.current = currentVal;

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return (
    <div className={`inline-flex items-center gap-1.5 font-bold text-[#FFD23F] font-mono select-none ${className}`}>
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="#FFD23F"
        stroke="#E2B124"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="drop-shadow-[0_2px_4px_rgba(255,210,63,0.3)]"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 6v12M15 9H11.5a2.5 2.5 0 0 0 0 5H13a2.5 2.5 0 0 1 0 5H9" />
      </svg>
      <span>{displayValue.toLocaleString()}</span>
    </div>
  );
};
