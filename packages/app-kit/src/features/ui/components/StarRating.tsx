import React from 'react';

export interface StarRatingProps {
  value: number;
  max?: number;
  size?: number;
  className?: string;
}

export const StarRating: React.FC<StarRatingProps> = ({
  value,
  max = 3,
  size = 28,
  className = '',
}) => {
  const starsArray = Array.from({ length: max }, (_, i) => i + 1);

  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {starsArray.map((starIndex) => {
        const isFilled = starIndex <= value;
        return (
          <svg
            key={starIndex}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill={isFilled ? '#FFD23F' : 'none'}
            stroke={isFilled ? '#FFD23F' : '#CBD5E1'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={`transition-all duration-300 ${
              isFilled ? 'drop-shadow-[0_2px_4px_rgba(255,210,63,0.4)] scale-110' : ''
            }`}
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
          </svg>
        );
      })}
    </div>
  );
};
