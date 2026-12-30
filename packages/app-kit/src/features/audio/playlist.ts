import type { AudioTrack } from './types';

/**
 * Picks a random track ID from `tracks`.
 * - Avoids `excludeTrackId` whenever more than 1 track exists.
 * - If `playedTrackIds` is provided, prioritizes unplayed tracks first (shuffle-bag behavior)
 *   so every track in the playlist is heard before repeating.
 */
export function pickRandomTrackId(
  tracks: AudioTrack[],
  excludeTrackId?: string,
  rng: () => number = Math.random,
  playedTrackIds?: Iterable<string>
): string {
  if (tracks.length === 0) return '';
  if (tracks.length === 1) return tracks[0].id;

  const playedSet = playedTrackIds ? new Set(playedTrackIds) : null;
  if (excludeTrackId && playedSet) {
    playedSet.add(excludeTrackId);
  }

  let pool: AudioTrack[] = [];
  if (playedSet) {
    pool = tracks.filter((t) => !playedSet.has(t.id));
  }

  // Once every track has been played, reset the bag while still avoiding immediate repeat
  if (pool.length === 0) {
    pool = excludeTrackId ? tracks.filter((t) => t.id !== excludeTrackId) : tracks;
  }

  if (pool.length === 0) {
    pool = tracks;
  }

  const idx = Math.min(Math.floor(rng() * pool.length), pool.length - 1);
  return pool[idx].id;
}

/**
 * Resolves the next track ID sequentially or via shuffle (with optional shuffle-bag memory).
 */
export function getNextTrackId(
  tracks: AudioTrack[],
  currentTrackId: string,
  shuffle: boolean = false,
  rng: () => number = Math.random,
  playedTrackIds?: Iterable<string>
): string {
  if (tracks.length === 0) return '';
  if (shuffle) {
    return pickRandomTrackId(tracks, currentTrackId, rng, playedTrackIds);
  }
  const currentIdx = tracks.findIndex((t) => t.id === currentTrackId);
  const nextIdx = currentIdx === -1 ? 0 : (currentIdx + 1) % tracks.length;
  return tracks[nextIdx].id;
}

/**
 * Resolves the previous track ID sequentially or via shuffle (with optional shuffle-bag memory).
 */
export function getPrevTrackId(
  tracks: AudioTrack[],
  currentTrackId: string,
  shuffle: boolean = false,
  rng: () => number = Math.random,
  playedTrackIds?: Iterable<string>
): string {
  if (tracks.length === 0) return '';
  if (shuffle) {
    return pickRandomTrackId(tracks, currentTrackId, rng, playedTrackIds);
  }
  const currentIdx = tracks.findIndex((t) => t.id === currentTrackId);
  const prevIdx =
    currentIdx === -1 ? tracks.length - 1 : (currentIdx - 1 + tracks.length) % tracks.length;
  return tracks[prevIdx].id;
}
