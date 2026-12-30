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
  /** Retro nameplate printed in the titlebar (e.g. "MP3-99" or "TQ-MP3") */
  brandLabel?: string;
  /** Start in minimized cassette pill mode */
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
  // Strip leading emoji for crisp dot-matrix LCD look while preserving readable track title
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
    const snapped = Math.round(ratio * 20) / 20; // 5% steps
    onChange({
      bgmVolume: snapped,
      muted: snapped === 0 ? true : false,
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

  const effectiveVolPct = settings.muted ? 0 : Math.round(Math.min(Math.max(settings.bgmVolume, 0), 1) * 100);

  const btnFocusProps = preserveFocus ? { tabIndex: -1, onMouseDown: preventFocusLoss } : {};

  // Ultra-compact minimized 90's pocket pill
  if (collapsed) {
    return (
      <div
        className={`select-none font-mono ${className}`}
        onClick={(e) => e.stopPropagation()}
        onMouseDown={preventFocusLoss}
      >
        <div className="flex items-center gap-1.5 px-2 py-1 rounded-[5px] bg-gradient-to-b from-[#454b57] via-[#2c313b] to-[#1e222a] border-t-2 border-l-2 border-[#6e7788] border-b-2 border-r-2 border-[#111318] shadow-[0_6px_16px_rgba(0,0,0,0.5)]">
          <span
            className={`w-2 h-2 rounded-full ${
              isPlaying
                ? 'bg-[#39ff14] shadow-[0_0_6px_#39ff14]'
                : 'bg-amber-400/70'
            }`}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={handleTogglePlay}
            title={isPlaying ? (labels?.pause ?? 'Pause') : (labels?.play ?? 'Play')}
            aria-label={isPlaying ? 'Pause music' : 'Play music'}
            className="text-[10px] font-bold text-[#d5dce8] hover:text-[#39ff14] px-0.5 cursor-pointer"
            {...btnFocusProps}
          >
            {isPlaying ? '❚❚' : '▶'}
          </button>
          <button
            type="button"
            onClick={handleNext}
            title={labels?.next ?? 'Next track'}
            aria-label="Next track"
            className="text-[10px] font-bold text-[#d5dce8] hover:text-[#39ff14] px-0.5 cursor-pointer"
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
            title={labels?.expand ?? 'Open Retro Player'}
            aria-label="Expand retro music player"
            className="px-1.5 py-0.5 rounded-[3px] bg-[#0a1a0f] border border-[#243d2b] text-[10px] font-bold text-[#39ff14] tracking-wider hover:brightness-125 cursor-pointer max-w-[78px] truncate"
            {...btnFocusProps}
          >
            {cleanTitle.toUpperCase()}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative select-none font-mono w-[232px] ${className}`}
      onClick={(e) => e.stopPropagation()}
      onMouseDown={preventFocusLoss}
      role="region"
      aria-label="Retro MP3 Music Player"
    >
      {/* Popup LCD Tracklist Drawer */}
      {showPlaylist && (
        <div className="absolute bottom-full right-0 mb-1.5 w-full rounded-[5px] bg-[#181c22] border-t-2 border-l-2 border-[#5a6375] border-b-2 border-r-2 border-[#0b0d11] shadow-[0_10px_24px_rgba(0,0,0,0.65)] p-1.5 space-y-1 z-10">
          <div className="flex items-center justify-between px-1 pb-1 border-b border-[#2e3440]">
            <span className="text-[9px] font-bold text-[#8ea0bd] tracking-widest uppercase">
              PLAYLIST ({tracks.length})
            </span>
            <button
              type="button"
              onClick={handleShuffleNow}
              className="text-[9px] font-bold px-1.5 py-0.5 rounded-[3px] bg-[#0a1a0f] border border-[#2a4d34] text-[#facc15] hover:brightness-125 cursor-pointer"
              {...btnFocusProps}
            >
              🔀 {labels?.shuffleNow ?? 'SHUFFLE'}
            </button>
          </div>
          <div className="bg-[#0a1a0f] border border-[#203827] rounded-[3px] p-1 space-y-0.5 max-h-32 overflow-y-auto">
            {tracks.map((track, idx) => {
              const active = track.id === currentTrack.id;
              const name = track.label.replace(/^[^\p{L}\p{N}]+/u, '').trim() || track.label;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={(e) => handleSelectTrack(e, track.id)}
                  className={`w-full flex items-center justify-between px-1.5 py-1 rounded-[2px] text-[10px] text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1f4d2d] text-[#6dff8a] font-bold'
                      : 'text-[#39ff14]/75 hover:bg-[#14331e] hover:text-[#6dff8a]'
                  }`}
                  {...btnFocusProps}
                >
                  <span className="truncate">
                    {String(idx + 1).padStart(2, '0')}. {name.toUpperCase()}
                  </span>
                  {active && <span className="text-[8px] ml-1">{isPlaying ? '▶' : '❚❚'}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Main 90's Metallic Chassis */}
      <div className="rounded-[6px] bg-gradient-to-b from-[#4a5160] via-[#303540] to-[#1f232b] border-t-2 border-l-2 border-[#727c8f] border-b-2 border-r-2 border-[#0e1015] shadow-[0_8px_22px_rgba(0,0,0,0.55)] overflow-hidden">
        {/* Classic Winamp-style Blue-Steel Titlebar */}
        <div className="h-[18px] px-1.5 bg-gradient-to-r from-[#162747] via-[#274b87] to-[#162747] border-b border-[#0f172a] flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isPlaying
                  ? 'bg-[#39ff14] shadow-[0_0_5px_#39ff14]'
                  : 'bg-amber-400/75'
              }`}
              aria-hidden="true"
            />
            <span className="text-[9px] font-bold text-[#d9e6ff] tracking-[0.14em] uppercase leading-none">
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
              className={`w-3.5 h-3 text-[9px] leading-none flex items-center justify-center rounded-[2px] border cursor-pointer ${
                showPlaylist
                  ? 'bg-[#39ff14] text-[#09180d] border-[#1c6b27]'
                  : 'bg-[#3b4252] text-[#dce6f7] border-[#616c82] hover:bg-[#4c566a]'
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
              aria-label="Minimize retro music player"
              className="w-3.5 h-3 text-[9px] leading-none flex items-center justify-center rounded-[2px] bg-[#3b4252] text-[#dce6f7] border border-[#616c82] hover:bg-[#4c566a] cursor-pointer"
              {...btnFocusProps}
            >
              _
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-1.5 space-y-1.5">
          {/* Recessed Green Phosphor LCD Screen */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowPlaylist((prev) => !prev);
            }}
            title={labels?.playlist ?? 'Click to pick track'}
            className="w-full text-left px-2 py-1.5 rounded-[3px] bg-[#09190e] border-t border-l border-[#040905] border-b border-r border-[#555e70] flex items-center justify-between gap-2 relative overflow-hidden cursor-pointer group"
            style={{
              backgroundImage:
                'repeating-linear-gradient(0deg, rgba(0,0,0,0.22) 0px, rgba(0,0,0,0.22) 1px, transparent 1px, transparent 2px)',
            }}
            {...btnFocusProps}
          >
            {/* Mini 4-Bar Equalizer */}
            <div className="flex items-end gap-[2px] h-3.5 shrink-0" aria-hidden="true">
              <span
                className={`w-[2.5px] bg-[#39ff14] rounded-[0.5px] transition-all ${
                  isPlaying ? 'h-3 animate-retro-eq-1' : 'h-[2px] opacity-40'
                }`}
              />
              <span
                className={`w-[2.5px] bg-[#39ff14] rounded-[0.5px] transition-all ${
                  isPlaying ? 'h-2 animate-retro-eq-2' : 'h-[2px] opacity-40'
                }`}
              />
              <span
                className={`w-[2.5px] bg-[#39ff14] rounded-[0.5px] transition-all ${
                  isPlaying ? 'h-3.5 animate-retro-eq-3' : 'h-[2px] opacity-40'
                }`}
              />
              <span
                className={`w-[2.5px] bg-[#39ff14] rounded-[0.5px] transition-all ${
                  isPlaying ? 'h-2.5 animate-retro-eq-4' : 'h-[2px] opacity-40'
                }`}
              />
            </div>

            {/* Track Number & Name */}
            <div className="flex-1 min-w-0 leading-tight">
              <div className="flex items-center gap-1.5 text-[10px] font-bold text-[#4dff69] drop-shadow-[0_0_4px_rgba(57,255,20,0.45)] truncate">
                <span className="text-[#27b542] text-[9px]">{trackNumber}</span>
                <span className="truncate group-hover:underline">{cleanTitle.toUpperCase()}</span>
              </div>
              <div className="flex items-center gap-1.5 text-[8px] text-[#2ca844] tracking-wider">
                <span>{isPlaying ? 'PLAY' : 'STOP'}</span>
                <span>•</span>
                <span>128KBPS</span>
              </div>
            </div>

            {/* SHF LED Badge */}
            <span
              className={`px-1 py-0.5 rounded-[2px] text-[8px] font-bold tracking-wider border shrink-0 ${
                isShuffle
                  ? 'bg-[#362c08] text-[#facc15] border-[#856b10] shadow-[0_0_6px_rgba(250,204,21,0.4)]'
                  : 'bg-[#0c2113] text-[#1f592c] border-[#15381e]'
              }`}
            >
              SHF
            </span>
          </button>

          {/* Tactile 90's Beveled Transport Buttons */}
          <div className="grid grid-cols-5 gap-1">
            {/* Prev */}
            <button
              type="button"
              onClick={handlePrev}
              title={labels?.prev ?? 'Previous Track'}
              aria-label="Previous track"
              className="h-6 rounded-[3px] bg-gradient-to-b from-[#5d6575] to-[#393f4b] border-t border-l border-[#8690a3] border-b border-r border-[#171a20] text-[#edf2f7] text-[10px] font-bold flex items-center justify-center hover:brightness-110 active:translate-y-[1px] active:border-t-[#171a20] active:border-l-[#171a20] cursor-pointer"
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
              className={`h-6 rounded-[3px] border-t border-l border-b border-r text-[10px] font-bold flex items-center justify-center hover:brightness-110 active:translate-y-[1px] cursor-pointer ${
                isPlaying
                  ? 'bg-gradient-to-b from-[#2f6e3f] to-[#1b4726] border-t-[#58b06d] border-l-[#58b06d] border-b-[#0d2413] border-r-[#0d2413] text-[#8dff9f]'
                  : 'bg-gradient-to-b from-[#5d6575] to-[#393f4b] border-t-[#8690a3] border-l-[#8690a3] border-b-[#171a20] border-r-[#171a20] text-[#edf2f7]'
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
              className="h-6 rounded-[3px] bg-gradient-to-b from-[#5d6575] to-[#393f4b] border-t border-l border-[#8690a3] border-b border-r border-[#171a20] text-[#edf2f7] text-[10px] font-bold flex items-center justify-center hover:brightness-110 active:translate-y-[1px] active:border-t-[#171a20] active:border-l-[#171a20] cursor-pointer"
              {...btnFocusProps}
            >
              ⏭
            </button>

            {/* Shuffle Toggle (+ instant shuffle on activate) */}
            <button
              type="button"
              onClick={handleToggleShuffle}
              title={labels?.shuffle ?? 'Shuffle Music'}
              aria-label="Toggle shuffle music"
              aria-pressed={isShuffle}
              className={`h-6 rounded-[3px] border-t border-l border-b border-r text-[10px] font-bold flex items-center justify-center hover:brightness-110 active:translate-y-[1px] cursor-pointer ${
                isShuffle
                  ? 'bg-gradient-to-b from-[#7a6116] to-[#4f3e0b] border-t-[#c9a32c] border-l-[#c9a32c] border-b-[#241c04] border-r-[#241c04] text-[#fde047]'
                  : 'bg-gradient-to-b from-[#5d6575] to-[#393f4b] border-t-[#8690a3] border-l-[#8690a3] border-b-[#171a20] border-r-[#171a20] text-[#edf2f7]'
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
              className={`h-6 rounded-[3px] border-t border-l border-b border-r text-[10px] font-bold flex items-center justify-center hover:brightness-110 active:translate-y-[1px] cursor-pointer ${
                settings.muted
                  ? 'bg-gradient-to-b from-[#6e2d35] to-[#45191f] border-t-[#a84d58] border-l-[#a84d58] border-b-[#1f0a0d] border-r-[#1f0a0d] text-[#fda4af]'
                  : 'bg-gradient-to-b from-[#5d6575] to-[#393f4b] border-t-[#8690a3] border-l-[#8690a3] border-b-[#171a20] border-r-[#171a20] text-[#edf2f7]'
              }`}
              {...btnFocusProps}
            >
              {settings.muted ? '🔇' : '🔊'}
            </button>
          </div>

          {/* Retro Winamp-Style Volume Slider */}
          <div className="flex items-center gap-1.5 px-1 pt-0.5">
            <span className="text-[8px] font-bold text-[#9aa6bc] tracking-wider uppercase shrink-0">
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
              className="relative flex-1 h-3 rounded-[2px] bg-[#09190e] border-t border-l border-[#040905] border-b border-r border-[#555e70] cursor-ew-resize flex items-center px-[2px] touch-none"
            >
              {/* Classic Winamp green -> amber -> red volume meter fill */}
              <div
                className="h-1.5 rounded-[1px] transition-[width] duration-75"
                style={{
                  width: `${effectiveVolPct}%`,
                  background:
                    'linear-gradient(90deg, #22c55e 0%, #84cc16 55%, #facc15 80%, #ef4444 100%)',
                }}
              />
              {/* Brushed-metal thumb knob */}
              <span
                className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-3.5 rounded-[2px] bg-gradient-to-b from-[#a7b2c7] to-[#566073] border-t border-l border-[#d8e0ef] border-b border-r border-[#1a1f29] shadow-sm pointer-events-none"
                style={{ left: `${effectiveVolPct}%` }}
                aria-hidden="true"
              />
            </div>
            <span className="text-[8px] font-bold text-[#4dff69] bg-[#09190e] border border-[#243d2b] rounded-[2px] px-1 py-[1px] w-8 text-right shrink-0">
              {effectiveVolPct}%
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
