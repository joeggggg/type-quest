import React, { useRef, useState } from 'react';
import { getNextTrackId, getPrevTrackId, pickRandomTrackId } from '../playlist';
import type { AudioSettings, AudioTrack } from '../types';

export interface RetroMiniPlayerLabels {
  prev?: string;
  play?: string;
  pause?: string;
  next?: string;
  shuffle?: string;
  shuffleNow?: string;
  playlist?: string;
  mute?: string;
  unmute?: string;
  volume?: string;
  minimize?: string;
  expand?: string;
}

export interface RetroMiniPlayerProps {
  settings: AudioSettings;
  tracks: AudioTrack[];
  onChange: (patch: Partial<AudioSettings>) => void;
  /** Compact player nameplate in the header strip (e.g. "MP3-99" or "TQ-MP3") */
  brandLabel?: string;
  /** Start in minimized pocket pill mode */
  defaultCollapsed?: boolean;
  /** Prevent buttons from stealing keyboard focus (ideal during typing/gameplay) */
  preserveFocus?: boolean;
  labels?: RetroMiniPlayerLabels;
  className?: string;
}

export const RetroMiniPlayer: React.FC<RetroMiniPlayerProps> = ({
  settings,
  tracks,
  onChange,
  brandLabel = 'MP3-99',
  defaultCollapsed = false,
  preserveFocus = true,
  labels,
  className = '',
}) => {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [showPlaylist, setShowPlaylist] = useState(false);
  const playedBagRef = useRef<Set<string>>(new Set());
  const volTrackRef = useRef<HTMLDivElement>(null);
  const isDraggingVolRef = useRef(false);

  if (tracks.length === 0) return null;

  const currentIdx = Math.max(
    tracks.findIndex((t) => t.id === settings.bgmTrack),
    0
  );
  const currentTrack = tracks[currentIdx] || tracks[0];
  const isPlaying = settings.bgmEnabled && !settings.muted && settings.bgmVolume > 0;
  const isShuffle = Boolean(settings.shuffle);

  const pickNextShuffledTrack = (fromTrackId: string): string => {
    const bag = playedBagRef.current;
    bag.add(fromTrackId);
    if (bag.size >= tracks.length) {
      bag.clear();
      bag.add(fromTrackId);
    }
    const nextId = pickRandomTrackId(tracks, fromTrackId, Math.random, bag);
    bag.add(nextId);
    return nextId;
  };

  const trackNumber = `${String(currentIdx + 1).padStart(2, '0')}/${String(tracks.length).padStart(2, '0')}`;
  const cleanTitle = currentTrack.label.replace(/^[^\p{L}\p{N}]+/u, '').trim() || currentTrack.label;

  const preventFocusLoss = (e: React.MouseEvent) => {
    if (preserveFocus) {
      e.preventDefault();
    }
  };

  const handleTogglePlay = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      onChange({ bgmEnabled: false });
    } else {
      onChange({
        bgmEnabled: true,
        muted: false,
        bgmVolume: settings.bgmVolume > 0 ? settings.bgmVolume : 1,
      });
    }
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    const prevId = isShuffle
      ? pickNextShuffledTrack(currentTrack.id)
      : getPrevTrackId(tracks, currentTrack.id, false);
    onChange({ bgmTrack: prevId, bgmEnabled: true, muted: false });
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextId = isShuffle
      ? pickNextShuffledTrack(currentTrack.id)
      : getNextTrackId(tracks, currentTrack.id, false);
    onChange({ bgmTrack: nextId, bgmEnabled: true, muted: false });
  };

  const handleToggleShuffle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isShuffle) {
      playedBagRef.current.clear();
      const randomId = pickNextShuffledTrack(currentTrack.id);
      onChange({ shuffle: true, bgmTrack: randomId, bgmEnabled: true, muted: false });
    } else {
      playedBagRef.current.clear();
      onChange({ shuffle: false });
    }
  };

  const handleShuffleNow = (e: React.MouseEvent) => {
    e.stopPropagation();
    const randomId = pickNextShuffledTrack(currentTrack.id);
    onChange({ shuffle: true, bgmTrack: randomId, bgmEnabled: true, muted: false });
    setShowPlaylist(false);
  };

  const handleSelectTrack = (e: React.MouseEvent, trackId: string) => {
    e.stopPropagation();
    onChange({ bgmTrack: trackId, bgmEnabled: true, muted: false });
    setShowPlaylist(false);
  };

  const handleToggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange({ muted: !settings.muted });
  };

  const applyVolumeFromClientX = (clientX: number) => {
    const trackEl = volTrackRef.current;
    if (!trackEl) return;
    const rect = trackEl.getBoundingClientRect();
    if (rect.width <= 0) return;
    const ratio = Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1);
    const snapped = Math.round(ratio * 20) / 20;
    onChange({
      bgmVolume: snapped,
      muted: snapped === 0,
      ...(snapped > 0 ? { bgmEnabled: true } : {}),
    });
  };

  const handleVolumePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (preserveFocus) {
      e.preventDefault();
    }
    isDraggingVolRef.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    applyVolumeFromClientX(e.clientX);
  };

  const handleVolumePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingVolRef.current) return;
    e.stopPropagation();
    applyVolumeFromClientX(e.clientX);
  };

  const handleVolumePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingVolRef.current) return;
    e.stopPropagation();
    isDraggingVolRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
  };

  const effectiveVolPct = settings.muted
    ? 0
    : Math.round(Math.min(Math.max(settings.bgmVolume, 0), 1) * 100);

  const btnFocusProps = preserveFocus ? { tabIndex: -1, onMouseDown: preventFocusLoss } : {};

  // Ultra-compact curved pill when minimized
  if (collapsed) {
    return (
      <div
        className={`select-none ${className}`}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={preventFocusLoss}
      >
        <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-[var(--color-bg-card)]/95 backdrop-blur-md border-2 border-[var(--color-border)] shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
          <span
            className={`w-2 h-2 rounded-full shrink-0 ${
              isPlaying
                ? 'bg-[var(--color-brand)] shadow-[0_0_8px_var(--color-brand)] animate-pulse'
                : 'bg-[var(--color-text-muted)] opacity-50'
            }`}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={handleTogglePlay}
            title={isPlaying ? (labels?.pause ?? 'Pause') : (labels?.play ?? 'Play')}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            className="w-6 h-6 rounded-full bg-[var(--color-highlight-bg)] text-[var(--color-brand)] text-[10px] font-black flex items-center justify-center hover:scale-105 active:scale-95 transition-transform cursor-pointer"
            {...btnFocusProps}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            onClick={handleNext}
            title={labels?.next ?? 'Next track'}
            aria-label="Next track"
            className="w-6 h-6 rounded-full bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] border border-[var(--color-border)] text-[10px] font-black flex items-center justify-center hover:border-[var(--color-brand)] active:scale-95 transition-all cursor-pointer"
            {...btnFocusProps}
          >
            ⏭
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCollapsed(false);
            }}
            title={labels?.expand ?? 'Open Music Player'}
            aria-label="Expand music player"
            className="px-2 py-0.5 rounded-full bg-[var(--color-bg-subtle)] border border-[var(--color-border)] font-mono text-[10px] font-black text-[var(--color-text-primary)] hover:border-[var(--color-brand)] transition-colors cursor-pointer max-w-[92px] truncate"
            {...btnFocusProps}
          >
            {cleanTitle}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative select-none w-[240px] ${className}`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={preventFocusLoss}
      role="region"
      aria-label="Retro MP3 Music Player"
    >
      {/* Curved Popup Playlist Card */}
      {showPlaylist && (
        <div className="absolute bottom-full right-0 mb-2 w-full rounded-[20px] bg-[var(--color-bg-card)]/95 backdrop-blur-md border-2 border-[var(--color-border)] shadow-[0_12px_32px_rgba(0,0,0,0.16)] p-2.5 space-y-2 z-10">
          <div className="flex items-center justify-between px-1">
            <span className="text-[10px] font-black text-[var(--color-text-muted)] tracking-wider uppercase">
              🎵 Tracks ({tracks.length})
            </span>
            <button
              type="button"
              onClick={handleShuffleNow}
              className="text-[10px] font-black px-2 py-0.5 rounded-full bg-[var(--color-highlight-bg)] text-[var(--color-highlight-text)] border border-[var(--color-border)] hover:opacity-90 active:scale-95 transition-all cursor-pointer"
              {...btnFocusProps}
            >
              🔀 {labels?.shuffleNow ?? 'Shuffle'}
            </button>
          </div>
          <div className="bg-[var(--color-bg-subtle)] border border-[var(--color-border)] rounded-[14px] p-1 space-y-0.5 max-h-36 overflow-y-auto">
            {tracks.map((track, idx) => {
              const active = track.id === currentTrack.id;
              const name = track.label.replace(/^[^\p{L}\p{N}]+/u, '').trim() || track.label;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={(e) => handleSelectTrack(e, track.id)}
                  className={`w-full flex items-center justify-between px-2 py-1.5 rounded-[10px] text-[11px] font-bold text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[var(--color-brand)] text-white shadow-xs'
                      : 'text-[var(--color-text-primary)] hover:bg-[var(--color-highlight-bg)]'
                  }`}
                  {...btnFocusProps}
                >
                  <span className="truncate font-mono text-[10px]">
                    {String(idx + 1).padStart(2, '0')}. {name}
                  </span>
                  {active && <span className="text-[9px] ml-1 shrink-0">{isPlaying ? '▶' : '❚❚'}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Curved Theme-Harmonized 90's Pocket MP3 Shell */}
      <div className="rounded-[22px] bg-[var(--color-bg-card)]/95 backdrop-blur-md border-2 border-[var(--color-border)] shadow-[0_10px_28px_rgba(0,0,0,0.14)] overflow-hidden">
        {/* Soft Tinted Header Strip */}
        <div className="px-3 py-1.5 bg-[var(--color-highlight-bg)]/80 border-b border-[var(--color-border)] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                isPlaying
                  ? 'bg-[var(--color-brand)] shadow-[0_0_8px_var(--color-brand)] animate-pulse'
                  : 'bg-[var(--color-text-muted)] opacity-50'
              }`}
              aria-hidden="true"
            />
            <span className="font-mono text-[10px] font-black text-[var(--color-highlight-text)] tracking-widest uppercase leading-none">
              {brandLabel}
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowPlaylist((prev) => !prev);
              }}
              title={labels?.playlist ?? 'Track List'}
              aria-label="Toggle track playlist"
              aria-expanded={showPlaylist}
              className={`w-5 h-5 rounded-full text-[10px] font-black leading-none flex items-center justify-center border transition-all cursor-pointer ${
                showPlaylist
                  ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)]'
                  : 'bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] border-[var(--color-border)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)]'
              }`}
              {...btnFocusProps}
            >
              ≡
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowPlaylist(false);
                setCollapsed(true);
              }}
              title={labels?.minimize ?? 'Minimize Player'}
              aria-label="Minimize music player"
              className="w-5 h-5 rounded-full text-[10px] font-black leading-none flex items-center justify-center bg-[var(--color-bg-card)] text-[var(--color-text-secondary)] border border-[var(--color-border)] hover:border-[var(--color-brand)] hover:text-[var(--color-brand)] transition-all cursor-pointer"
              {...btnFocusProps}
            >
              –
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-2.5 space-y-2">
          {/* Curved Retro Pocket-LCD Readout */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowPlaylist((prev) => !prev);
            }}
            title={labels?.playlist ?? 'Click to pick track'}
            className="w-full text-left px-2.5 py-2 rounded-[14px] bg-[var(--color-bg-subtle)] border-2 border-[var(--color-border)] flex items-center justify-between gap-2 relative overflow-hidden cursor-pointer group hover:border-[var(--color-brand)]/60 transition-colors"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(148,163,184,0.06) 0px, rgba(148,163,184,0.06) 1px, transparent 1px, transparent 3px)',
            }}
            {...btnFocusProps}
          >
            {/* Mini 4-Bar Animated Equalizer */}
            <div className="flex items-end gap-[2.5px] h-4 shrink-0" aria-hidden="true">
              <span
                className={`w-[3px] rounded-full bg-[var(--color-brand)] transition-all ${
                  isPlaying ? 'h-3.5 animate-retro-eq-1' : 'h-[3px] opacity-35'
                }`}
              />
              <span
                className={`w-[3px] rounded-full bg-[var(--color-brand)] transition-all ${
                  isPlaying ? 'h-2.5 animate-retro-eq-2' : 'h-[3px] opacity-35'
                }`}
              />
              <span
                className={`w-[3px] rounded-full bg-[var(--color-brand)] transition-all ${
                  isPlaying ? 'h-4 animate-retro-eq-3' : 'h-[3px] opacity-35'
                }`}
              />
              <span
                className={`w-[3px] rounded-full bg-[var(--color-brand)] transition-all ${
                  isPlaying ? 'h-3 animate-retro-eq-4' : 'h-[3px] opacity-35'
                }`}
              />
            </div>

            {/* Track Counter & Title */}
            <div className="flex-1 min-w-0 leading-tight font-mono">
              <div className="flex items-center gap-1.5 text-[11px] font-black text-[var(--color-text-primary)] truncate">
                <span className="text-[var(--color-brand)] text-[10px]">{trackNumber}</span>
                <span className="truncate group-hover:text-[var(--color-brand)] transition-colors">
                  {cleanTitle}
                </span>
              </div>
              <div className="flex items-center gap-1 text-[9px] font-bold text-[var(--color-text-muted)] tracking-wider uppercase">
                <span>{isPlaying ? 'PLAYING' : 'PAUSED'}</span>
                <span>•</span>
                <span>MP3</span>
              </div>
            </div>

            {/* SHF Pill Indicator */}
            <span
              className={`px-1.5 py-0.5 rounded-full font-mono text-[8px] font-black tracking-wider border shrink-0 transition-colors ${
                isShuffle
                  ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand)] shadow-xs'
                  : 'bg-[var(--color-bg-card)] text-[var(--color-text-muted)] border-[var(--color-border)]'
              }`}
            >
              SHF
            </span>
          </button>

          {/* Curved Keycap-Style Tactile Transport Buttons */}
          <div className="grid grid-cols-5 gap-1.5">
            {/* Prev */}
            <button
              type="button"
              onClick={handlePrev}
              title={labels?.prev ?? 'Previous Track'}
              aria-label="Previous track"
              className="h-7 rounded-[11px] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] border border-[var(--color-border)] border-b-[3px] text-[11px] font-bold flex items-center justify-center hover:border-[var(--color-brand)]/60 active:translate-y-[1px] active:border-b transition-all cursor-pointer"
              {...btnFocusProps}
            >
              ⏮
            </button>

            {/* Play / Pause */}
            <button
              type="button"
              onClick={handleTogglePlay}
              title={isPlaying ? (labels?.pause ?? 'Pause') : (labels?.play ?? 'Play')}
              aria-label={isPlaying ? 'Pause music' : 'Play music'}
              className={`h-7 rounded-[11px] border border-b-[3px] text-[11px] font-black flex items-center justify-center active:translate-y-[1px] active:border-b transition-all cursor-pointer ${
                isPlaying
                  ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand-hover)] shadow-xs'
                  : 'bg-[var(--color-highlight-bg)] text-[var(--color-brand)] border-[var(--color-border)] hover:border-[var(--color-brand)]/60'
              }`}
              {...btnFocusProps}
            >
              {isPlaying ? '❚❚' : '▶'}
            </button>

            {/* Next */}
            <button
              type="button"
              onClick={handleNext}
              title={labels?.next ?? 'Next Track'}
              aria-label="Next track"
              className="h-7 rounded-[11px] bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] border border-[var(--color-border)] border-b-[3px] text-[11px] font-bold flex items-center justify-center hover:border-[var(--color-brand)]/60 active:translate-y-[1px] active:border-b transition-all cursor-pointer"
              {...btnFocusProps}
            >
              ⏭
            </button>

            {/* Shuffle */}
            <button
              type="button"
              onClick={handleToggleShuffle}
              title={labels?.shuffle ?? 'Shuffle Music'}
              aria-label="Toggle shuffle music"
              aria-pressed={isShuffle}
              className={`h-7 rounded-[11px] border border-b-[3px] text-[11px] font-bold flex items-center justify-center active:translate-y-[1px] active:border-b transition-all cursor-pointer ${
                isShuffle
                  ? 'bg-[var(--color-brand)] text-white border-[var(--color-brand-hover)] shadow-xs'
                  : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] border-[var(--color-border)] hover:border-[var(--color-brand)]/60'
              }`}
              {...btnFocusProps}
            >
              🔀
            </button>

            {/* Mute / Unmute */}
            <button
              type="button"
              onClick={handleToggleMute}
              title={settings.muted ? (labels?.unmute ?? 'Unmute') : (labels?.mute ?? 'Mute')}
              aria-label={settings.muted ? 'Unmute audio' : 'Mute audio'}
              aria-pressed={settings.muted}
              className={`h-7 rounded-[11px] border border-b-[3px] text-[11px] font-bold flex items-center justify-center active:translate-y-[1px] active:border-b transition-all cursor-pointer ${
                settings.muted
                  ? 'bg-rose-500/15 text-rose-500 border-rose-400/50'
                  : 'bg-[var(--color-bg-subtle)] text-[var(--color-text-primary)] border-[var(--color-border)] hover:border-[var(--color-brand)]/60'
              }`}
              {...btnFocusProps}
            >
              {settings.muted ? '🔇' : '🔊'}
            </button>
          </div>

          {/* Smooth Curved Volume Bar */}
          <div className="flex items-center gap-2 px-0.5 pt-0.5">
            <span className="font-mono text-[9px] font-black text-[var(--color-text-muted)] tracking-wider uppercase shrink-0">
              {labels?.volume ?? 'VOL'}
            </span>
            <div
              ref={volTrackRef}
              role="slider"
              aria-label="Music volume"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={effectiveVolPct}
              tabIndex={preserveFocus ? -1 : 0}
              onMouseDown={preventFocusLoss}
              onPointerDown={handleVolumePointerDown}
              onPointerMove={handleVolumePointerMove}
              onPointerUp={handleVolumePointerUp}
              onPointerCancel={handleVolumePointerUp}
              className="relative flex-1 h-2.5 rounded-full bg-[var(--color-bg-muted)] border border-[var(--color-border)] cursor-ew-resize flex items-center touch-none"
            >
              <div
                className="h-full rounded-full bg-[var(--color-brand)] transition-[width] duration-75"
                style={{ width: `${effectiveVolPct}%` }}
              />
              <span
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[var(--color-bg-card)] border-2 border-[var(--color-brand)] shadow-sm pointer-events-none"
                style={{ left: `${effectiveVolPct}%` }}
                aria-hidden="true"
              />
            </div>
            <span className="font-mono text-[9px] font-black text-[var(--color-text-secondary)] bg-[var(--color-bg-subtle)] border border-[var(--color-border)] rounded-full px-1.5 py-0.5 w-9 text-center shrink-0">
              {effectiveVolPct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
