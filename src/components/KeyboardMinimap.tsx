import React from 'react';
import { normalizeKey } from '../utils/keyboard';

interface KeyboardMinimapProps {
  activeChar: string;
}


export const KeyboardMinimap: React.FC<KeyboardMinimapProps> = ({
  activeChar,
}) => {
  const targetKey = normalizeKey(activeChar);

  // Keyboard layout rows
  const row0 = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-'];
  const row1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
  const row2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'];
  const row3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'];

  const getKeyLabel = (key: string): React.ReactNode => {
    if (key === 'SPACE') return 'SPACE';
    
    const dualKeys: Record<string, { top: string; bottom: string }> = {
      '1': { top: '!', bottom: '1' },
      '-': { top: '_', bottom: '-' },
      ';': { top: ':', bottom: ';' },
      ',': { top: '<', bottom: ',' },
      '.': { top: '>', bottom: '.' },
      '/': { top: '?', bottom: '/' },
    };

    if (dualKeys[key]) {
      return (
        <div className="flex flex-col items-center justify-center text-[7px] leading-tight font-black select-none pointer-events-none">
          <span className="opacity-70">{dualKeys[key].top}</span>
          <span className="text-[8px]">{dualKeys[key].bottom}</span>
        </div>
      );
    }

    return <span className="text-[9px] font-black select-none pointer-events-none">{key}</span>;
  };

  const renderKey = (key: string, customWidthClass = 'w-5') => {
    const isActive = key === targetKey;
    const baseClass = `h-6 flex items-center justify-center rounded-[4px] transition-all border-b-2`;
    
    const activeClass = isActive
      ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand-hover)] shadow-[0_0_12px_var(--color-brand)] animate-key-pulse scale-110 z-10'
      : 'bg-slate-700 text-slate-300 border-slate-900';

    return (
      <div
        key={key}
        className={`${baseClass} ${activeClass} ${customWidthClass}`}
      >
        {getKeyLabel(key)}
      </div>
    );
  };

  return (
    <div className="p-3 bg-slate-800/95 border-2 border-slate-700/80 rounded-[20px] shadow-2xl w-[268px] select-none space-y-1 text-center backdrop-blur-sm">
      <div className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center justify-between px-1">
        <span>Find the Key</span>
        {activeChar && (
          <span className="text-[var(--color-brand)] font-black text-xs animate-pulse">
            {activeChar === ' ' ? 'Spacebar ␣' : `Key: ${activeChar.toUpperCase()}`}
          </span>
        )}
      </div>

      {/* Row 0: Numbers / Symbols */}
      <div className="flex justify-center gap-0.5">
        {row0.map(key => renderKey(key))}
      </div>

      {/* Row 1 */}
      <div className="flex justify-start gap-0.5 pl-[10px]">
        {row1.map(key => renderKey(key))}
      </div>

      {/* Row 2 */}
      <div className="flex justify-start gap-0.5 pl-[18px]">
        {row2.map(key => renderKey(key))}
      </div>

      {/* Row 3 */}
      <div className="flex justify-start gap-0.5 pl-[28px]">
        {row3.map(key => renderKey(key))}
      </div>

      {/* Row 4: Spacebar */}
      <div className="flex justify-center gap-0.5 pt-0.5">
        {renderKey('SPACE', 'w-32')}
      </div>
    </div>
  );
};

export default KeyboardMinimap;
