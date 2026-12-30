import { describe, it, expect, afterEach } from 'vitest';
import { createAudioManager, getNextTrackId, getPrevTrackId, pickRandomTrackId } from '@app-kit/features/audio';
import { AVATARS, isAvatarUnlocked } from '../../content/avatars';
import { BGM_TRACKS } from '../../config/appKit';

const MUSIC_FOLDER_MODULES = import.meta.glob('../../../assets/music/*.{mp3,ogg,wav,m4a}');
const AVATAR_FOLDER_MODULES = import.meta.glob('../../../assets/dice-bear-avatars/*.svg');

function basename(filePath: string): string {
  const parts = filePath.split('/');
  return parts[parts.length - 1] || '';
}

describe('Avatar Unlock Logic', () => {
  it('should unlock all avatars at level 1', () => {
    expect(isAvatarUnlocked('av_adventurer_01', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_02', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_03', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_04', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_05', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_06', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_07', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_08', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_09', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_10', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_11', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_12', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_13', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_14', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_15', 1)).toBe(true);
    expect(isAvatarUnlocked('av_adventurer_16', 1)).toBe(true);
  });

  it('auto-discovers every .svg avatar in /assets/dice-bear-avatars and unlocks them at level 1', () => {
    const svgFiles = Object.keys(AVATAR_FOLDER_MODULES).map(basename).sort();
    expect(svgFiles.length).toBeGreaterThanOrEqual(25);
    expect(AVATARS.length).toBe(svgFiles.length);

    const uniqueIds = new Set(AVATARS.map((a) => a.id));
    expect(uniqueIds.size).toBe(AVATARS.length);

    for (const avatar of AVATARS) {
      expect(avatar.icon.length).toBeGreaterThan(0);
      expect(isAvatarUnlocked(avatar.id, 1)).toBe(true);
    }
  });

  it('should return false for invalid avatar IDs', () => {
    expect(isAvatarUnlocked('non_existent_id', 5)).toBe(false);
  });
});

describe('BGM Tracks & Full Shuffle Coverage', () => {
  const originalAudio = globalThis.Audio;
  const originalWindow = globalThis.window;

  afterEach(() => {
    globalThis.Audio = originalAudio;
    globalThis.window = originalWindow;
  });

  it('auto-discovers every audio file in /assets/music with unique IDs and valid URLs', () => {
    const musicFiles = Object.keys(MUSIC_FOLDER_MODULES).map(basename).sort();

    expect(musicFiles.length).toBeGreaterThanOrEqual(14);
    expect(BGM_TRACKS.length).toBe(musicFiles.length);

    // Every track has a unique ID and a non-empty resolved URL
    const uniqueIds = new Set(BGM_TRACKS.map((t) => t.id));
    expect(uniqueIds.size).toBe(BGM_TRACKS.length);

    // Legacy starter IDs stay intact for saved user profiles
    expect(uniqueIds.has('nintendo')).toBe(true);
    expect(uniqueIds.has('lofi')).toBe(true);
    expect(uniqueIds.has('sunny')).toBe(true);
    expect(uniqueIds.has('cozy')).toBe(true);

    for (const track of BGM_TRACKS) {
      expect(track.url.length).toBeGreaterThan(0);
      expect(track.label.length).toBeGreaterThan(0);
    }
  });

  it('visits every single track sequentially with next and prev', () => {
    const visitedNext: string[] = [];
    let current = BGM_TRACKS[0].id;
    for (let i = 0; i < BGM_TRACKS.length; i++) {
      visitedNext.push(current);
      current = getNextTrackId(BGM_TRACKS, current, false);
    }
    expect(new Set(visitedNext).size).toBe(BGM_TRACKS.length);
    expect(current).toBe(BGM_TRACKS[0].id);

    const visitedPrev: string[] = [];
    current = BGM_TRACKS[0].id;
    for (let i = 0; i < BGM_TRACKS.length; i++) {
      visitedPrev.push(current);
      current = getPrevTrackId(BGM_TRACKS, current, false);
    }
    expect(new Set(visitedPrev).size).toBe(BGM_TRACKS.length);
    expect(current).toBe(BGM_TRACKS[0].id);
  });

  it('shuffles through all tracks without repeating until the entire playlist has played', () => {
    const bag = new Set<string>();
    let current = BGM_TRACKS[0].id;
    bag.add(current);

    for (let step = 1; step < BGM_TRACKS.length; step++) {
      const next = pickRandomTrackId(BGM_TRACKS, current, Math.random, bag);
      expect(next).not.toBe(current);
      expect(bag.has(next)).toBe(false);
      bag.add(next);
      current = next;
    }

    // All tracks in BGM_TRACKS visited in a single shuffle cycle
    expect(bag.size).toBe(BGM_TRACKS.length);

    // Next shuffle after a full cycle still avoids immediate back-to-back repeat
    const nextCycleFirst = pickRandomTrackId(BGM_TRACKS, current, Math.random, bag);
    expect(nextCycleFirst).not.toBe(current);
  });

  it('auto-advances through every single track via AudioManager ended events in shuffle mode', () => {
    const listeners: Record<string, Array<() => void>> = {};
    const playedUrls: string[] = [];

    class MockAudio {
      src = '';
      volume = 1;
      paused = true;
      loop = true;
      addEventListener(event: string, cb: () => void) {
        listeners[event] = listeners[event] || [];
        listeners[event].push(cb);
      }
      play() {
        this.paused = false;
        if (this.src) playedUrls.push(this.src);
        return Promise.resolve();
      }
      pause() {
        this.paused = true;
      }
    }

    globalThis.window = {} as Window & typeof globalThis;
    globalThis.Audio = MockAudio as unknown as typeof Audio;

    const manager = createAudioManager({ tracks: BGM_TRACKS, defaultTrack: BGM_TRACKS[0].id });
    const playedTrackIds = new Set<string>([BGM_TRACKS[0].id]);

    manager.setOnTrackEnded((nextId) => {
      playedTrackIds.add(nextId);
    });

    manager.applySoundSettings({
      sfxVolume: 1,
      bgmVolume: 1,
      muted: false,
      bgmEnabled: true,
      bgmTrack: BGM_TRACKS[0].id,
      shuffle: true,
    });

    // Simulate all remaining tracks ending one after another
    for (let i = 1; i < BGM_TRACKS.length; i++) {
      listeners.ended?.forEach((cb) => cb());
    }

    expect(playedTrackIds.size).toBe(BGM_TRACKS.length);
    expect(new Set(playedUrls).size).toBe(BGM_TRACKS.length);
  });
});
