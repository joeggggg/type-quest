import React from 'react';

interface TrendChartProps {
  series: number[]; // Array of metrics values (accuracy or typing power)
  label: string;
  maxVal?: number;
  suffix?: string;
}

export const TrendChart: React.FC<TrendChartProps> = ({
  series,
  label,
  maxVal = 100,
  suffix = '',
}) => {
  // If we have less than 2 rounds, the UI/UX spec dictates friendly empty state handling
  if (series.length < 2) {
    return (
      <div className="flex flex-col items-center justify-center h-48 rounded-[20px] border-2 border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 text-slate-400 dark:text-slate-600 p-4 text-center">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="mb-2">
          <line x1="18" y1="20" x2="18" y2="10" />
          <line x1="12" y1="20" x2="12" y2="4" />
          <line x1="6" y1="20" x2="6" y2="14" />
        </svg>
        <span className="text-sm font-bold">Needs at least 2 rounds to show trend!</span>
      </div>
    );
  }

  // Layout parameters
  const width = 500;
  const height = 180;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartWidth = width - paddingLeft - paddingRight;
  const chartHeight = height - paddingTop - paddingBottom;

  // Find boundaries
  const maxDataVal = Math.max(...series, 10);
  const chartMaxVal = Math.max(maxVal, maxDataVal);

  const getX = (index: number) => {
    return paddingLeft + (index / (series.length - 1)) * chartWidth;
  };

  const getY = (val: number) => {
    const ratio = val / chartMaxVal;
    return paddingTop + chartHeight - ratio * chartHeight;
  };

  // Generate SVG Path
  const points = series.map((val, idx) => ({ x: getX(idx), y: getY(val), val }));
  const pathD = points.reduce((acc, pt, idx) => {
    if (idx === 0) return `M ${pt.x} ${pt.y}`;
    return `${acc} L ${pt.x} ${pt.y}`;
  }, '');

  // Grid lines
  const gridLines = [0, 0.25, 0.5, 0.75, 1];

  return (
    <div className="w-full">
      <h4 className="text-base font-bold text-slate-700 dark:text-slate-300 mb-2">{label}</h4>
      <div className="relative p-2 rounded-[20px] border-2 border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-inner overflow-hidden">
        <svg width="100%" height={height} viewBox={`0 0 ${width} ${height}`} className="overflow-visible">
          {/* Grid lines */}
          {gridLines.map((ratio, idx) => {
            const val = Math.round(ratio * chartMaxVal);
            const y = getY(val);
            return (
              <g key={idx}>
                <line
                  x1={paddingLeft}
                  y1={y}
                  x2={width - paddingRight}
                  y2={y}
                  stroke="#E2E8F0"
                  strokeWidth="1.5"
                  className="dark:stroke-slate-800"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  fontSize="10"
                  fontWeight="bold"
                  fill="#94A3B8"
                  className="dark:fill-slate-600 font-mono"
                >
                  {val}{suffix}
                </text>
              </g>
            );
          })}

          {/* Area under the line */}
          {points.length > 0 && (
            <path
              d={`${pathD} L ${points[points.length - 1].x} ${paddingTop + chartHeight} L ${points[0].x} ${paddingTop + chartHeight} Z`}
              fill="url(#gradient-area)"
              opacity="0.15"
            />
          )}

          {/* Line path */}
          <path
            d={pathD}
            fill="none"
            stroke="#FF6B4A"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="drop-shadow-[0_4px_6px_rgba(255,107,74,0.2)]"
          />

          {/* Data points */}
          {points.map((pt, idx) => (
            <g key={idx} className="group cursor-pointer">
              <circle
                cx={pt.x}
                cy={pt.y}
                r="6"
                fill="#FFFFFF"
                stroke="#FF6B4A"
                strokeWidth="3.5"
                className="transition-transform duration-150 hover:scale-125 hover:fill-[#FF6B4A]"
              />
              {/* Tooltip on hover */}
              <g className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none">
                <rect
                  x={pt.x - 24}
                  y={pt.y - 32}
                  width="48"
                  height="20"
                  rx="6"
                  fill="#1F2440"
                  className="dark:fill-slate-800"
                />
                <text
                  x={pt.x}
                  y={pt.y - 18}
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="10"
                  fontWeight="bold"
                  className="font-mono"
                >
                  {pt.val}{suffix}
                </text>
              </g>
            </g>
          ))}

          {/* Gradients definitions */}
          <defs>
            <linearGradient id="gradient-area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FF6B4A" />
              <stop offset="100%" stopColor="#FF6B4A" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    </div>
  );
};
