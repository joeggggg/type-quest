import React, { useState } from 'react';
import type { AudioSettings, AudioTrack } from '../types';

export interface SoundControlLabels {
  buttonTitle?: string;
  music?: string;
  musicStyle?: string;
  musicVolume?: string;
  sounds?: string;
  sfxVolume?: string;
  on?: string;
  off?: string;
}

export interface SoundControlPopoverProps {
  settings: AudioSettings;
  tracks: AudioTrack[];
  onChange: (patch: Partial<AudioSettings>) => void;
  labels?: SoundControlLabels;
  /** Optional product-specific controls rendered at the bottom of the popover */
  extraContent?: React.ReactNode;
  className?: string;
}

export const SoundControlPopover: React.FC<SoundControlPopoverProps> = ({
  settings,
  tracks,
  onChange,
  labels,
  extraContent,
  className = '',
}) => {
  const [open, setOpen] = useState(false);

  const onText = labels?.on ?? 'ON';
  const offText = labels?.off ?? 'OFF';

  return (
    <div className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className={`p-2 bg-[var(--color-bg-muted)] hover:opacity-90 rounded-full cursor-pointer transition-all flex items-center justify-center text-sm shadow-sm ${
          open ? 'ring-2 ring-[var(--color-brand)]' : ''
        }`}
        title={labels?.buttonTitle ?? 'Sound Settings'}
        aria-label="Toggle sound panel"
        aria-expanded={open}
      >
        {settings.bgmEnabled && !settings.muted ? '🔊' : '🔇'}
      </button>

      {open && (
        <div className="absolute top-11 left-0 z-50 mt-1 w-60 bg-[var(--color-bg-card)] text-[var(--color-text-primary)] rounded-2xl shadow-2xl border border-[var(--color-border)] p-4 space-y-3.5 text-left">
          {/* Music toggle */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider">
              {labels?.music ?? '🎵 Music'}
            </span>
            <button
              type="button"
              onClick={() => onChange({ bgmEnabled: !settings.bgmEnabled })}
              className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                settings.bgmEnabled
                  ? 'bg-[var(--color-brand)] text-white'
                  : 'bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)]'
              }`}
            >
              {settings.bgmEnabled ? onText : offText}
            </button>
          </div>

          {/* BGM Volume slider */}
          {settings.bgmEnabled && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
                <span>{labels?.musicVolume ?? 'Music Volume'}</span>
                <span className="font-mono text-[var(--color-text-primary)]">
                  {Math.round(settings.bgmVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(settings.bgmVolume * 100)}
                onChange={(e) => {
                  const next = Number(e.target.value) / 100;
                  onChange({ bgmVolume: next, ...(next > 0 ? { muted: false } : {}) });
                }}
                aria-label="Music volume"
                className="w-full accent-[var(--color-brand)] cursor-pointer h-1.5"
              />
            </div>
          )}

          {/* BGM Track selector */}
          {settings.bgmEnabled && tracks.length > 0 && (
            <div className="space-y-1.5 border-t border-[var(--color-border)] pt-2.5">
              <span className="text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-widest">
                {labels?.musicStyle ?? 'Music Style'}
              </span>
              <div className="grid grid-cols-2 gap-1.5 max-h-36 overflow-y-auto pr-0.5">
                {tracks.map((track) => {
                  const isSelected = settings.bgmTrack === track.id;
                  return (
                    <button
                      key={track.id}
                      type="button"
                      onClick={() => onChange({ bgmTrack: track.id })}
                      className={`py-1.5 px-1 rounded-xl border text-[10px] font-black transition-all text-center cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)] shadow-sm'
                          : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:opacity-90'
                      }`}
                    >
                      {track.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* SFX toggle */}
          <div className="flex items-center justify-between border-t border-[var(--color-border)] pt-2.5">
            <span className="text-xs font-black uppercase tracking-wider">
              {labels?.sounds ?? '🔊 Sounds'}
            </span>
            <button
              type="button"
              onClick={() => onChange({ muted: !settings.muted })}
              className={`px-3 py-1 rounded-full text-[10px] font-black transition-all cursor-pointer ${
                !settings.muted
                  ? 'bg-[var(--color-brand)] text-white'
                  : 'bg-[var(--color-bg-muted)] text-[var(--color-text-secondary)]'
              }`}
            >
              {!settings.muted ? onText : offText}
            </button>
          </div>

          {!settings.muted && (
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[10px] font-black text-[var(--color-text-muted)] uppercase tracking-wider">
                <span>{labels?.sfxVolume ?? 'SFX Volume'}</span>
                <span className="font-mono text-[var(--color-text-primary)]">
                  {Math.round(settings.sfxVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={Math.round(settings.sfxVolume * 100)}
                onChange={(e) => onChange({ sfxVolume: Number(e.target.value) / 100 })}
                aria-label="Sound effects volume"
                className="w-full accent-[var(--color-brand)] cursor-pointer h-1.5"
              />
            </div>
          )}

          {extraContent}
        </div>
      )}
    </div>
  );
};
