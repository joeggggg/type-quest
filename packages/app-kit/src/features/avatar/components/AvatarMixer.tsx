import React, { useState } from 'react';
import { Button } from '../../ui/components/Button';
import { buildDiceBearUrl, DEFAULT_MIXER_STATE, DICEBEAR_MIXER_OPTIONS } from '../registry';
import type { AvatarMixerOptions, AvatarMixerState } from '../types';

export interface AvatarMixerProps {
  initialState?: Partial<AvatarMixerState>;
  options?: AvatarMixerOptions;
  onSave: (avatarUrl: string) => void;
  saveLabel?: string;
}

export const AvatarMixer: React.FC<AvatarMixerProps> = ({
  initialState,
  options = DICEBEAR_MIXER_OPTIONS,
  onSave,
  saveLabel = 'Save Custom Mix',
}) => {
  const [state, setState] = useState<AvatarMixerState>({
    ...DEFAULT_MIXER_STATE,
    ...initialState,
  });

  const previewUrl = buildDiceBearUrl(state);

  const update = <K extends keyof AvatarMixerState>(key: K, value: AvatarMixerState[K]) => {
    setState((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex flex-col sm:flex-row gap-6 py-2 items-center">
      {/* Live Preview Column */}
      <div className="flex flex-col items-center gap-3 w-full sm:w-1/3">
        <div className="w-28 h-28 rounded-full border-[3px] border-[var(--color-brand)] flex items-center justify-center bg-[var(--color-bg-subtle)] shadow-md">
          <img
            src={previewUrl}
            alt="Avatar Preview"
            className="w-20 h-20 object-contain select-none pointer-events-none"
          />
        </div>
        <span className="text-[10px] font-black text-[var(--color-brand)] tracking-widest">
          LIVE PREVIEW
        </span>
        <Button
          type="button"
          variant="primary"
          className="w-full mt-2 font-black py-2 text-xs rounded-xl"
          onClick={() => onSave(previewUrl)}
        >
          {saveLabel}
        </Button>
      </div>

      {/* Controls Column */}
      <div className="flex-1 w-full text-left space-y-3.5 max-h-[40vh] overflow-y-auto pr-1">
        {/* Skin tone */}
        <div className="space-y-1">
          <span className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
            Skin Tone
          </span>
          <div className="grid grid-cols-4 gap-1.5">
            {options.skinTones.map((tone) => (
              <button
                key={tone.value}
                type="button"
                onClick={() => update('skin', tone.value)}
                className={`w-full py-1 text-center font-bold text-[9px] rounded-lg border-2 transition-all cursor-pointer ${
                  state.skin === tone.value
                    ? 'border-[var(--color-brand)] bg-[var(--color-highlight-bg)] text-[var(--color-highlight-text)] font-black'
                    : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]'
                }`}
              >
                {tone.label}
              </button>
            ))}
          </div>
        </div>

        {/* Eyes */}
        <div className="flex flex-col gap-0.5">
          <label htmlFor="appkit-eyes-select" className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
            Eyes Expression
          </label>
          <select
            id="appkit-eyes-select"
            value={state.eyes}
            onChange={(e) => update('eyes', e.target.value)}
            className="w-full p-2 border-2 border-[var(--color-border)] rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]"
          >
            {options.eyeStyles.map((eye) => (
              <option key={eye.value} value={eye.value}>
                {eye.label}
              </option>
            ))}
          </select>
        </div>

        {/* Eyebrows */}
        <div className="flex flex-col gap-0.5">
          <label htmlFor="appkit-eyebrows-select" className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
            Eyebrows
          </label>
          <select
            id="appkit-eyebrows-select"
            value={state.eyebrows}
            onChange={(e) => update('eyebrows', e.target.value)}
            className="w-full p-2 border-2 border-[var(--color-border)] rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]"
          >
            {options.eyebrowStyles.map((eb) => (
              <option key={eb.value} value={eb.value}>
                {eb.label}
              </option>
            ))}
          </select>
        </div>

        {/* Mouth */}
        <div className="flex flex-col gap-0.5">
          <label htmlFor="appkit-mouth-select" className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
            Mouth / Smile
          </label>
          <select
            id="appkit-mouth-select"
            value={state.mouth}
            onChange={(e) => update('mouth', e.target.value)}
            className="w-full p-2 border-2 border-[var(--color-border)] rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]"
          >
            {options.mouthStyles.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        {/* Hair style */}
        <div className="flex flex-col gap-0.5">
          <label htmlFor="appkit-hair-select" className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
            Hair Style
          </label>
          <select
            id="appkit-hair-select"
            value={state.hair}
            onChange={(e) => update('hair', e.target.value)}
            className="w-full p-2 border-2 border-[var(--color-border)] rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]"
          >
            {options.hairStyles.map((hair) => (
              <option key={hair.value} value={hair.value}>
                {hair.label}
              </option>
            ))}
          </select>
        </div>

        {/* Hair color */}
        {state.hair !== 'none' && (
          <div className="space-y-1">
            <span className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
              Hair Color
            </span>
            <div className="grid grid-cols-3 gap-1">
              {options.hairColors.map((color) => (
                <button
                  key={color.value}
                  type="button"
                  onClick={() => update('hairColor', color.value)}
                  className={`w-full py-1 text-center font-bold text-[9px] rounded-lg border-2 transition-all cursor-pointer ${
                    state.hairColor === color.value
                      ? 'border-[var(--color-brand)] bg-[var(--color-highlight-bg)] text-[var(--color-highlight-text)] font-black'
                      : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-bg-subtle)]'
                  }`}
                >
                  {color.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Glasses */}
        <div className="flex flex-col gap-0.5">
          <label htmlFor="appkit-glasses-select" className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
            Glasses / Specs
          </label>
          <select
            id="appkit-glasses-select"
            value={state.glasses}
            onChange={(e) => update('glasses', e.target.value)}
            className="w-full p-2 border-2 border-[var(--color-border)] rounded-xl font-bold text-xs focus:outline-none focus:border-[var(--color-brand)] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)]"
          >
            {options.glassesStyles.map((gl) => (
              <option key={gl.value} value={gl.value}>
                {gl.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
};
