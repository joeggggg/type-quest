export type Locale = 'en' | 'vi';

export type AppTheme = 'peach' | 'meadow' | 'bubblegum' | 'mint' | 'lavender';

export type DifficultyTier = 'letters' | 'words' | 'phrases' | 'sentences';

export type WorldId = 'space' | 'jungle' | 'ocean' | 'castle' | 'dino' | 'cyber';

export type MissionTemplate =
  | 'space-rescue'
  | 'jungle-run'
  | 'ocean-quest'
  | 'castle-quest'
  | 'dino-dash'
  | 'cyber-city';

export type LevelVariation = 'standard' | 'time-trial' | 'boss' | 'survival';

export type RoundOutcome = 'success' | 'fail';

export type CharState = 'pending' | 'current' | 'correct' | 'incorrect';

export type GameScreen =
  | 'home'
  | 'profile'
  | 'worldmap'
  | 'gameplay'
  | 'result'
  | 'history'
  | 'achievements';

export type BadgeRarity = 'bronze' | 'silver' | 'gold';

export interface SoundSettings {
  sfxVolume: number; // 0..1
  bgmVolume: number; // 0..1
  muted: boolean;
  bgmEnabled: boolean;
  bgmTheme: 'lofi' | 'nintendo' | 'sunny' | 'cozy';
  textEffectsEnabled: boolean;
  selectedEffect: 'ash' | 'sparkle' | 'fragment';
}


export interface Avatar {
  id: string;
  name: string;        // e.g. "Astro Fox"
  icon: string;        // lucide icon key or asset id / emoji
  color: string;       // hex or class
  unlocked: boolean;   // default unlocked state
  levelRequired?: number; // level required to unlock
}

export interface Level {
  id: string;            // e.g. "space-1"
  worldId: WorldId;
  index: number;         // 1-based order within world
  title: string;         // e.g. "Lost in the Stars" (English)
  titleVi: string;       // Vietnamese title
  tier: DifficultyTier;
  timeLimitSec: number;  // countdown
  targetPrompts: number; // prompts required to complete the objective
  xpReward: number;
  variation?: LevelVariation;
  position?: { x: number; y: number };
}

export interface StoryWorld {
  id: WorldId;
  name: string;              // e.g. "Space Rescue"
  nameVi: string;            // Vietnamese name
  template: MissionTemplate;
  theme: { primary: string; accent: string; bg: string }; // token refs
  blurb: string;             // short kid-safe intro (English)
  blurbVi: string;           // Vietnamese intro
  unlockAtLevel: number;
  levels: Level[];
}

export interface Mission {
  level: Level;
  storySetup: string;        // e.g. "The space fox is drifting away!"
  storySetupVi: string;
  objective: string;         // e.g. "Type 5 words before the oxygen runs out!"
  objectiveVi: string;
  successText: string;       // e.g. "You saved the space fox!"
  successTextVi: string;
  failText: string;          // e.g. "So close! Let's try again!"
  failTextVi: string;
  prompts: TypingPrompt[];
}

export interface TypingPrompt {
  id: string;
  tier: DifficultyTier;
  text: string;              // what the child must type (English)
  textVi: string;            // what the child must type (Vietnamese)
  hint?: string;
  hintVi?: string;
}

export interface Achievement {
  id: string;
  name: string;              // e.g. "First Rescue"
  nameVi: string;
  description: string;       // e.g. "Win your very first mission!"
  descriptionVi: string;
  icon: string;
  rarity: BadgeRarity;
  unlockRule: (ctx: BadgeContext) => boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  avatarId: string;
  level: number;             // hero level (from XP)
  xp: number;
  totalScore: number;
  preferredLanguage: Locale;
  preferredDifficulty: DifficultyTier;
  unlockedWorldIds: WorldId[];
  unlockedAvatarIds: string[];
  earnedBadgeIds: string[];
  bestScores: Record<string /*levelId*/, number>;
  starsByLevel: Record<string /*levelId*/, 0 | 1 | 2 | 3>;
  createdAt: string;         // ISO timestamp
  soundSettings?: SoundSettings;
}

export interface KeystrokeTally {
  total: number;
  correct: number;
  incorrect: number;
}

export interface ScoreBreakdown {
  base: number;            // completion points
  speedBonus: number;
  accuracyBonus: number;
  streakBonus: number;
  objectiveBonus: number;  // mission-specific objective met
  timeBonus: number;       // remaining-time reward
  total: number;           // sum
}

export interface MetricInput {
  keystrokes: KeystrokeTally;
  promptsCompleted: number;
  targetPrompts: number;
  wordsTyped: number;
  startedAt: number;
  endedAt: number;
  correctKeystrokeTimestamps: number[];
  currentStreak: number;
  bestStreak: number;
}

export interface PerformanceMetrics {
  hitRate: number;         // %
  incorrectRate: number;   // %
  accuracy: number;        // %
  completionRate: number;  // % of target prompts completed
  completionTimeMs: number;
  typingPower: number;     // child-friendly WPM-equivalent
  avgResponseMs: number;   // avg time between correct keystrokes
  currentStreak: number;
  bestStreak: number;
}

export interface ScoreInput {
  metrics: PerformanceMetrics;
  outcome: RoundOutcome;
  remainingSec: number;
  timeLimitSec: number;
  bestStreak: number;
  promptsCompleted: number;
  targetPrompts: number;
}

export interface RoundSession {
  id: string;
  profileId: string;
  levelId: string;
  worldId: WorldId;
  missionName: string;
  startedAt: number;       // epoch ms
  endedAt: number;         // epoch ms
  outcome: RoundOutcome;
  keystrokes: KeystrokeTally;
  promptsCompleted: number;
  wordsTyped: number;
  stars: 0 | 1 | 2 | 3;
  score: ScoreBreakdown;
  metrics: PerformanceMetrics;
  badgesEarned: string[];  // achievement ids unlocked this round
}

export interface CharCell {
  char: string;
  state: CharState;
}

export interface ActiveRoundState {
  mission: Mission;
  promptIndex: number;
  cells: CharCell[];        // current prompt broken into cells with live state
  cursor: number;           // index of current char
  remainingSec: number;
  tally: KeystrokeTally;
  currentStreak: number;
  bestStreak: number;
  wordsTyped: number;
  status: 'briefing' | 'active' | 'paused' | 'success' | 'fail';
  correctKeystrokeTimestamps: number[]; // for avg response calculations
}

export interface GameState {
  screen: GameScreen;
  theme: AppTheme;
  soundSettings: SoundSettings;
  activeProfileId: string | null;
  profiles: UserProfile[];
  history: RoundSession[];
  activeRound: ActiveRoundState | null;
}

export interface BadgeContext {
  profile: UserProfile;
  session: RoundSession;
  history: RoundSession[];
}
