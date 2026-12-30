import type { AudioTrack } from './types';

/**
 * Picks a random track ID from `tracks`, avoiding `excludeTrackId` whenever more than 1 track exists.
 */
export function pickRandomTrackId(
  tracks: AudioTrack[],
  excludeTrackId?: string,
  rng: () => number = Math.random
): string {
  if (tracks.length === 0) return '';
  if (tracks.length === 1) return tracks[0].id;

  const candidates = excludeTrackId
    ? tracks.filter((t) => t.id !== excludeTrackId)
    : tracks;
  const pool = candidates.length > 0 ? candidates : tracks;
  const idx = Math.min(Math.floor(rng() * pool.length), pool.length - 1);
  return pool[idx].id;
}

/**
 * Resolves the next track ID sequentially or via shuffle.
 */
export function getNextTrackId(
  tracks: AudioTrack[],
  currentTrackId: string,
  shuffle: boolean = false,
  rng: () => number = Math.random
): string {
  if (tracks.length === 0) return '';
  if (shuffle) {
    return pickRandomTrackId(tracks, currentTrackId, rng);
  }
  const currentIdx = tracks.findIndex((t) => t.id === currentTrackId);
  const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % tracks.length;
  return tracks[nextIdx].id;
}

/**
 * Resolves the previous track ID sequentially or via shuffle.
 */
export function getPrevTrackId(
  tracks: AudioTrack[],
  currentTrackId: string,
  shuffle: boolean = false,
  rng: () => number = Math.random
): string {
  if (tracks.length === 0) return '';
  if (shuffle) {
    return pickRandomTrackId(tracks, currentTrackId, rng);
  }
  const currentIdx = tracks.findIndex((t) => t.id === currentTrackId);
  const prevIdx =
    currentIdx === -1 ? tracks.length - 1 : (currentIdx - 1 + tracks.length) % tracks.length;
  return tracks[prevIdx].id;
}
