import React, { useEffect, useRef, useState } from 'react';

const KEYBOARD_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const DEMO_WORDS = ['TYPE QUEST', 'FAST HERO', 'MAGIC KEYS', 'LEVEL UP'];

const KEY_ACCENTS = [
  '#FF6B4A',
  '#4AC3FF',
  '#3DDC84',
  '#FFD23F',
  '#8B5CF6',
  '#FF8FB1',
];

interface PopSpark {
  id: number;
  char: string;
  color: string;
}

export const AnimatedKeyboardHero: React.FC = () => {
  const [wordIdx, setWordIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [activeKey, setActiveKey] = useState<string | null>('T');
  const [userOverrideKey, setUserOverrideKey] = useState<string | null>(null);
  const [spark, setSpark] = useState<PopSpark | null>(null);

  const sparkIdRef = useRef(0);
  const userClearTimerRef = useRef<number | null>(null);

  const currentWord = DEMO_WORDS[wordIdx];

  // Auto-typing showcase loop
  useEffect(() => {
    const isEndOfWord = charIdx >= currentWord.length;
    const delay = isEndOfWord ? 1100 : 260;

    const timer = window.setTimeout(() => {
      if (isEndOfWord) {
        setWordIdx((prev) => (prev + 1) % DEMO_WORDS.length);
        setCharIdx(0);
        setActiveKey(null);
      } else {
        const ch = currentWord[charIdx];
        const keyId = ch === ' ' ? 'SPACE' : ch.toUpperCase();
        setActiveKey(keyId);
        sparkIdRef.current += 1;
        setSpark({
          id: sparkIdRef.current,
          char: ch === ' ' ? '✦' : ch.toUpperCase(),
          color: KEY_ACCENTS[sparkIdRef.current % KEY_ACCENTS.length],
        });
        setCharIdx((prev) => prev + 1);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charIdx, currentWord]);

  // Live physical keyboard reaction on the Home screen
  useEffect(() => {
    const triggerKey = (rawKey: string) => {
      const targetKey = rawKey === ' ' ? 'SPACE' : rawKey.toUpperCase();
      const valid =
        targetKey === 'SPACE' || KEYBOARD_ROWS.some((row) => row.includes(targetKey));
      if (!valid) return;

      setUserOverrideKey(targetKey);
      sparkIdRef.current += 1;
      setSpark({
        id: sparkIdRef.current,
        char: targetKey === 'SPACE' ? '★' : targetKey,
        color: KEY_ACCENTS[sparkIdRef.current % KEY_ACCENTS.length],
      });

      if (userClearTimerRef.current) {
        window.clearTimeout(userClearTimerRef.current);
      }
      userClearTimerRef.current = window.setTimeout(() => {
        setUserOverrideKey(null);
      }, 280);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select'
      ) {
        return;
      }
      triggerKey(e.key);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (userClearTimerRef.current) {
        window.clearTimeout(userClearTimerRef.current);
      }
    };
  }, []);

  const pressedKey = userOverrideKey ?? activeKey;

  const handleVirtualPress = (keyLabel: string) => {
    setUserOverrideKey(keyLabel);
    sparkIdRef.current += 1;
    setSpark({
      id: sparkIdRef.current,
      char: keyLabel === 'SPACE' ? '★' : keyLabel,
      color: KEY_ACCENTS[sparkIdRef.current % KEY_ACCENTS.length],
    });
    if (userClearTimerRef.current) {
      window.clearTimeout(userClearTimerRef.current);
    }
    userClearTimerRef.current = window.setTimeout(() => {
      setUserOverrideKey(null);
    }, 280);
  };

  return (
    <div className="w-full max-w-md mx-auto my-4 flex flex-col items-center gap-3 select-none">
      {/* Floating Word Preview Ribbon */}
      <div className="relative flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-[var(--color-bg-card)] border-2 border-[var(--color-border)] shadow-sm min-h-[38px]">
        {currentWord.split('').map((ch, idx) => {
          const isTyped = idx < charIdx;
          const isCurrent = idx === charIdx;
          return (
            <span
              key={`${wordIdx}-${idx}`}
              className={`font-mono font-black text-sm sm:text-base transition-all duration-150 ${
                ch === ' '
                  ? 'w-2'
                  : isTyped
                    ? 'text-[var(--color-brand)] scale-105'
                    : isCurrent
                      ? 'text-[var(--color-text-primary)] underline decoration-2 decoration-[var(--color-brand)]'
                      : 'text-[var(--color-text-muted)] opacity-55'
              }`}
            >
              {ch === ' ' ? '' : ch}
            </span>
          );
        })}

        {spark && (
          <span
            key={spark.id}
            style={{ color: spark.color }}
            className="absolute -top-5 right-3 text-sm font-black pointer-events-none animate-bounce"
            aria-hidden="true"
          >
            ✦ {spark.char}
          </span>
        )}
      </div>

      {/* 3D Tactile Pastel Mechanical Keyboard Deck */}
      <div
        className="w-full p-3 sm:p-4 rounded-[24px] bg-[var(--color-bg-card)] border-2 border-[var(--color-border)] shadow-[0_10px_28px_rgba(0,0,0,0.08)]"
        aria-label="Interactive animated keyboard"
      >
        <div className="flex flex-col gap-1.5 sm:gap-2 items-center">
          {KEYBOARD_ROWS.map((row, rowIndex) => (
            <div
              key={rowIndex}
              className="flex justify-center gap-1 sm:gap-1.5 w-full"
              style={{
                paddingLeft: rowIndex === 1 ? '10px' : rowIndex === 2 ? '22px' : '0px',
                paddingRight: rowIndex === 1 ? '10px' : rowIndex === 2 ? '22px' : '0px',
              }}
            >
              {row.map((key) => {
                const isPressed = pressedKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => handleVirtualPress(key)}
                    className={`flex-1 max-w-[36px] h-8 sm:h-9 rounded-[9px] font-mono font-black text-xs sm:text-sm transition-all duration-100 cursor-pointer flex items-center justify-center ${
                      isPressed
                        ? 'bg-[var(--color-brand)] text-white translate-y-[3px] border border-[var(--color-brand-hover)] shadow-[0_0_12px_var(--color-brand)]'
                        : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] border border-[var(--color-border)] border-b-[4px] hover:border-[var(--color-brand)]/60'
                    }`}
                    aria-label={`Key ${key}`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          ))}

          {/* Spacebar Row */}
          <div className="flex justify-center w-full pt-0.5">
            <button
              type="button"
              onClick={() => handleVirtualPress('SPACE')}
              className={`w-3/5 h-7 sm:h-8 rounded-[10px] font-mono font-black text-[10px] tracking-[0.25em] transition-all duration-100 cursor-pointer flex items-center justify-center ${
                pressedKey === 'SPACE'
                  ? 'bg-[var(--color-brand)] text-white translate-y-[3px] border border-[var(--color-brand-hover)] shadow-[0_0_12px_var(--color-brand)]'
                  : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-muted)] border border-[var(--color-border)] border-b-[4px] hover:border-[var(--color-brand)]/60'
              }`}
              aria-label="Spacebar"
            >
              SPACE
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnimatedKeyboardHero;
