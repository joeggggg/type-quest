# Technical Specifications — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review

Covers: data model (TS types), game-engine logic, scoring & metric formulas, mock content shape, and
design tokens. These are review-ready contracts — implementation maps 1:1 to these signatures.

---

## 1. Data Model (TypeScript)

Domain types are framework-agnostic and live in `src/types/`. UI-state is kept separate from domain data.

### 1.1 Enums & union types

```ts
export type Locale = 'en' | 'vi';

export type AppTheme = 'peach' | 'meadow' | 'bubblegum' | 'mint' | 'lavender';

export type DifficultyTier = 'letters' | 'words' | 'phrases' | 'sentences';

export type WorldId = 'space' | 'jungle' | 'ocean' | 'castle' | 'dino' | 'cyber';

export type MissionTemplate =
  | 'space-rescue'   // type words to guide a ship and rescue a pet
  | 'jungle-run'     // type letters to jump platforms
  | 'ocean-quest'    // type phrases to clean the reef
  | 'castle-quest'   // type magic runes to unlock doors
  | 'dino-dash'      // type fast to escape lava
  | 'cyber-city';    // type code to hack firewalls & reboot core

export type LevelVariation = 'standard' | 'time-trial' | 'boss' | 'survival';

export type RoundOutcome = 'success' | 'fail';

export type CharState = 'pending' | 'current' | 'correct' | 'incorrect';

export type GameScreen =
  | 'home' | 'profile' | 'worldmap'
  | 'gameplay' | 'result' | 'history' | 'achievements';

export type BadgeRarity = 'bronze' | 'silver' | 'gold';
```

### 1.2 Core domain interfaces

```ts
export interface SoundSettings {
  sfxVolume: number; // 0..1
  bgmVolume: number; // 0..1
  muted: boolean;
  bgmEnabled: boolean;
  bgmTheme: 'lofi' | 'nintendo' | 'sunny' | 'cozy';
}

export interface Avatar {
  id: string;
  name: string;        // e.g. "Astro Fox"
  icon: string;        // lucide icon key or emoji
  color: string;       // token color or hex
  unlocked: boolean;   // default unlocked state
  levelRequired?: number; // level required to unlock
}

export interface Level {
  id: string;            // e.g. "space-1"
  worldId: WorldId;
  index: number;         // 1-based order within world
  title: string;         // English title
  titleVi: string;       // Vietnamese title
  tier: DifficultyTier;
  timeLimitSec: number;  // countdown
  targetPrompts: number; // prompts required to complete the objective
  xpReward: number;
  variation?: LevelVariation;
  position?: { x: number; y: number }; // 3D coordinates mapped onto the world grid
}

export interface StoryWorld {
  id: WorldId;
  name: string;              // English name
  nameVi: string;            // Vietnamese name
  template: MissionTemplate;
  theme: { primary: string; accent: string; bg: string }; // token refs
  blurb: string;             // short English intro
  blurbVi: string;           // short Vietnamese intro
  unlockAtLevel: number;
  levels: Level[];
}

export interface Mission {
  level: Level;
  storySetup: string;        // English setup
  storySetupVi: string;      // Vietnamese setup
  objective: string;         // English objective
  objectiveVi: string;       // Vietnamese objective
  successText: string;       // English success text
  successTextVi: string;     // Vietnamese success text
  failText: string;          // English fail text
  failTextVi: string;        // Vietnamese fail text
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
  name: string;
  nameVi: string;
  description: string;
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
```

### 1.3 Session, scoring & metrics

```ts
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
```

### 1.4 UI / runtime state (kept separate from domain)

```ts
export interface CharCell { char: string; state: CharState; }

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
```

---

## 2. Engine API (pure functions — `src/engine/`)

No React imports. Fully unit-testable. Signatures:

```ts
// progression.ts
export function levelForXp(xp: number): number;
export function xpToNextLevel(xp: number): { current: number; needed: number; pct: number };
export function isLevelUnlocked(profile: UserProfile, level: Level, world: StoryWorld): boolean;
export function isWorldUnlocked(profile: UserProfile, world: StoryWorld): boolean;
export function nextLevel(world: StoryWorld, currentLevelId: string): Level | null;

// timer.ts  (framework-agnostic countdown controller)
export interface Countdown { remainingSec: number; tick(deltaMs: number): number; isExpired(): boolean; }
export function createCountdown(totalSec: number): Countdown;

// validation.ts
export function classifyKeystroke(expected: string, typed: string): CharState; // 'correct' | 'incorrect'
export function applyKeystroke(state: ActiveRoundState, key: string): ActiveRoundState; // immutable

// scoring.ts            (see §5 for formulas)
export function calcScore(input: ScoreInput): ScoreBreakdown;
export function calcStars(metrics: PerformanceMetrics, outcome: RoundOutcome): 0 | 1 | 2 | 3;

// metrics.ts            (see §5)
export function calcMetrics(input: MetricInput): PerformanceMetrics;
export const safeDiv = (n: number, d: number): number => (d === 0 ? 0 : n / d);

// result.ts
export function buildRoundSession(args: BuildRoundArgs): RoundSession;
export function applyRoundToProfile(profile: UserProfile, session: RoundSession): UserProfile; // immutable

// badges.ts
export function checkBadges(ctx: BadgeContext, all: Achievement[]): string[]; // newly-earned ids
```

---

## 3. Core Game Loop

```mermaid
stateDiagram-v2
    [*] --> Briefing: open mission
    Briefing --> Active: Start
    Active --> Active: keystroke (validate → highlight → tally → streak)
    Active --> Success: promptsCompleted == target
    Active --> Fail: remainingSec == 0
    Success --> Result: buildRoundSession + applyRoundToProfile + checkBadges
    Fail --> Result
    Result --> Briefing: Retry
    Result --> [*]: Next / World Map
```

**Per-keystroke pipeline (Active state):**
1. Capture `keydown` (ignore paste, modifier-only keys).
2. `classifyKeystroke(expected, typed)` → `correct | incorrect`.
3. Update `cells[cursor].state`, advance cursor if correct.
4. Update `tally`, `currentStreak` (reset on incorrect), `bestStreak`.
5. On prompt end → `wordsTyped += words(prompt)`, load next prompt or trigger Success.
6. Emit UI feedback (animation/cue) — non-blocking.

---

## 4. Scoring & Metric Inputs

```ts
export interface ScoreInput {
  outcome: RoundOutcome;
  promptsCompleted: number;
  targetPrompts: number;
  metrics: PerformanceMetrics;
  remainingSec: number;
  timeLimitSec: number;
  bestStreak: number;
}

export interface MetricInput {
  keystrokes: KeystrokeTally;
  promptsCompleted: number;
  targetPrompts: number;
  wordsTyped: number;
  startedAt: number;
  endedAt: number;
  correctKeystrokeTimestamps: number[]; // for avg response time
  currentStreak: number;
  bestStreak: number;
}
```

---

## 5. Formulas (implement exactly; all divisions via `safeDiv`)

### 5.1 Metrics
```
hitRate        = safeDiv(correct, total) * 100
incorrectRate  = safeDiv(incorrect, total) * 100
accuracy       = hitRate
completionRate = safeDiv(promptsCompleted, targetPrompts) * 100
completionTimeMs = endedAt - startedAt
minutesElapsed = safeDiv(completionTimeMs, 60000)
typingPower    = round(safeDiv(wordsTyped, minutesElapsed))     // "Typing Power" (WPM-equivalent)
avgResponseMs  = safeDiv(sumOfGapsBetweenCorrectKeystrokes, max(correct - 1, 0))
```

### 5.2 Score (transparent, bounded)
```
base           = outcome === 'success' ? 500 : 100        // participation never zero
objectiveBonus = outcome === 'success' ? 200 : 0
accuracyBonus  = round(accuracy * 3)                       // 0..300
speedBonus     = min(typingPower * 5, 250)                 // capped
streakBonus    = min(bestStreak * 10, 200)                 // combo cap (BR / edge case)
timeBonus      = outcome === 'success'
                 ? round(safeDiv(remainingSec, timeLimitSec) * 150) : 0
total          = base + objectiveBonus + accuracyBonus + speedBonus + streakBonus + timeBonus
```

### 5.3 Stars (matches PRD BR-3)
```
0 stars: outcome === 'fail'
1 star : success
2 stars: success && accuracy >= 80
3 stars: success && accuracy >= 95 && remainingSec/timeLimitSec >= 0.25
```

### 5.4 Hero level from XP (simple, readable thresholds)
```
levelForXp(xp): smallest L >= 1 such that xp < threshold(L+1)
threshold(L) = 100 * L * (L - 1) / 2     // L1=0, L2=100, L3=300, L4=600, L5=1000 ...
```

---

## 6. Mock Content Shape (`src/content/`)

```ts
export const WORLDS: StoryWorld[];            // 5 worlds, ≥3 levels each (≥15 levels)
export const AVATARS: Avatar[];               // ≥6 (some locked)
export const ACHIEVEMENTS: Achievement[];     // ≥8 badges across rarities
export const PROMPT_BANK: Record<DifficultyTier, string[]>;  // safe word/phrase pools
export function buildMission(level: Level): Mission;         // assembles prompts + story copy
```

**Prompt bank examples (child-safe):**
- `letters`: `a s d f j k l`, `e i o u`, `t h n r`
- `words`: `cat`, `star`, `jump`, `fish`, `moon`, `leaf`, `rock`, `wave`
- `phrases`: `save the fox`, `jump the gap`, `clean the reef`, `open the door`
- `sentences`: `The little dragon is happy.`, `We can cross the bridge now!`

**World → template → tier mapping (default ramp):**
| World | Template | L1 tier | L2 tier | L3 tier |
|-------|----------|---------|---------|---------|
| Space Rescue | space-rescue | letters | words | phrases |
| Jungle Run | jungle-run | letters | words | words |
| Ocean Quest | ocean-quest | words | phrases | phrases |
| Castle Quest | castle-quest | phrases | phrases | sentences |
| Dino Dash | dino-dash | words | phrases | sentences |

---

## 7. Design Tokens & Styling Direction

Vibrant, arcade, rounded. Tokens drive Tailwind theme (`tailwind.config.ts`) and CSS variables.

```ts
// styles/tokens.ts
export const tokens = {
  color: {
    brand:   '#FF6B4A',   // warm coral — primary CTA
    sunshine:'#FFD23F',   // stars/coins
    grass:   '#3DDC84',   // success
    sky:     '#4AC3FF',   // info/ocean
    grape:   '#8B5CF6',   // magic/castle
    bubble:  '#FF8FB1',   // playful accent
    ink:     '#1F2440',   // primary text (high contrast)
    cloud:   '#FFFFFF',
    mist:    '#F4F6FF',   // app bg
  },
  world: {
    space:  { primary:'#6C5CE7', accent:'#A29BFE', bg:'#1B1340' },
    jungle: { primary:'#2ECC71', accent:'#F1C40F', bg:'#0E3B2E' },
    ocean:  { primary:'#0EA5E9', accent:'#67E8F9', bg:'#06314A' },
    castle: { primary:'#8B5CF6', accent:'#F0ABFC', bg:'#2A1B47' },
    dino:   { primary:'#F97316', accent:'#FACC15', bg:'#3B1A0E' },
  },
  radius: { sm:'12px', md:'20px', lg:'28px', pill:'999px' },
  font: { display:'"Baloo 2", system-ui', body:'"Nunito", system-ui' },
  fontSize: { body:'18px', lg:'22px', prompt:'32px', hero:'48px' },
  shadow: { card:'0 8px 24px rgba(31,36,64,.12)', pop:'0 12px 32px rgba(255,107,74,.35)' },
  motion: { quick:'150ms', base:'250ms', celebrate:'600ms' }, // honor prefers-reduced-motion
} as const;
```

**Component primitives:** `Button` (pill, large, pressable), `Card`, `Badge`, `StarRating`,
`ProgressBar`, `CoinCounter`, `AvatarBubble`, `PromptText` (per-char colored cells), `CountdownRing`,
`ConfettiBurst`, `TrendChart`. Per-char states map to: correct=`grass`, current=underline+`brand`,
incorrect=`bubble` shake, pending=`ink/40`.

---

## 8. Persistence Contract

```ts
// store/persistence.ts
const KEY = 'typequest:v1';
export function loadState(): Pick<GameState,'profiles'|'history'|'activeProfileId'> | null;
export function saveState(s: Pick<GameState,'profiles'|'history'|'activeProfileId'>): void; // try/catch → in-memory fallback
```
On any `localStorage` error (private mode/quota): catch, set an in-memory flag, never crash gameplay (NFR-Rel1).

---

## 9. Testing Targets (engine first)

| Module | Cases |
|--------|-------|
| `metrics` | zero keystrokes (no divide-by-zero), all-correct, all-wrong, partial completion |
| `scoring` | fail vs success base, streak/speed caps, time bonus at 0 and full remaining |
| `progression` | xp thresholds at boundaries, world/level unlock gating |
| `validation` | correct/incorrect classify, paste ignored, streak reset on miss |
| `badges` | first-win, 5-streak, 100-correct, world-cleared predicates |
