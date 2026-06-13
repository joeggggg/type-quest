# Data Dictionary & Validation Rules — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review

Single source of truth for every field, its meaning, constraints, and validation. Maps directly to the
TypeScript types in Specs §1. All data is client-side (localStorage); no server schema.

---

## 1. Entity Field Definitions

### 1.1 UserProfile
| Field | Type | Nullable | Constraints | Definition | Example |
|-------|------|----------|-------------|------------|---------|
| id | string (uuid) | No | uuid v4 | Unique profile id | `p_8f3a...` |
| name | string | No | 1–16 chars, trimmed, no control chars | Hero display name | `Mai` |
| avatarId | string | No | FK → Avatar.id, must be unlocked | Chosen avatar | `av_fox` |
| level | number | No | ≥ 1, derived from xp | Hero level | `4` |
| xp | number | No | ≥ 0, integer | Total experience points | `620` |
| totalScore | number | No | ≥ 0, integer | Cumulative score across rounds | `14200` |
| preferredDifficulty | enum | No | `letters\|words\|phrases\|sentences` | Starting difficulty preference | `words` |
| unlockedWorldIds | WorldId[] | No | subset of 5 world ids; always includes `space` | Worlds available | `["space","jungle"]` |
| unlockedAvatarIds | string[] | No | ⊇ default avatars | Avatars owned | `["av_fox","av_robo"]` |
| earnedBadgeIds | string[] | No | unique, FK → Achievement.id | Badges earned | `["first-rescue"]` |
| bestScores | Record<levelId, number> | No | values ≥ 0 | Best score per level | `{"space-1":900}` |
| starsByLevel | Record<levelId, 0-3> | No | 0–3 | Stars per level | `{"space-1":3}` |
| createdAt | string (ISO) | No | ISO 8601 UTC | Profile creation time | `2026-06-13T02:00:00Z` |

### 1.2 RoundSession
| Field | Type | Nullable | Constraints | Definition |
|-------|------|----------|-------------|------------|
| id | string (uuid) | No | uuid v4; idempotency key | Round identifier |
| profileId | string | No | FK → UserProfile.id | Owning profile |
| levelId | string | No | FK → Level.id | Level played |
| worldId | WorldId | No | enum | World of the level |
| missionName | string | No | — | Mission display name |
| startedAt | number | No | epoch ms | Round start |
| endedAt | number | No | ≥ startedAt | Round end |
| outcome | enum | No | `success\|fail` | Result |
| keystrokes | KeystrokeTally | No | correct+incorrect ≤ total | Keystroke counts |
| promptsCompleted | number | No | 0 ≤ n ≤ target | Prompts finished |
| wordsTyped | number | No | ≥ 0 | Words completed |
| stars | number | No | 0–3 | Stars earned |
| score | ScoreBreakdown | No | total ≥ 0 | Score detail |
| metrics | PerformanceMetrics | No | see §1.4 | Computed metrics |
| badgesEarned | string[] | No | unique | Badges unlocked this round |

### 1.3 KeystrokeTally / ScoreBreakdown
| Field | Type | Constraints |
|-------|------|-------------|
| KeystrokeTally.total | number | ≥ 0 integer |
| KeystrokeTally.correct | number | 0 ≤ correct ≤ total |
| KeystrokeTally.incorrect | number | incorrect = total − correct |
| ScoreBreakdown.base | number | 100 (fail) or 500 (success) |
| ScoreBreakdown.objectiveBonus | number | 0 or 200 |
| ScoreBreakdown.accuracyBonus | number | 0–300 |
| ScoreBreakdown.speedBonus | number | 0–250 (capped) |
| ScoreBreakdown.streakBonus | number | 0–200 (capped) |
| ScoreBreakdown.timeBonus | number | 0–150 |
| ScoreBreakdown.total | number | sum of above |

### 1.4 PerformanceMetrics
| Field | Type | Range | Definition |
|-------|------|-------|------------|
| hitRate | number | 0–100 | correct/total × 100 |
| incorrectRate | number | 0–100 | incorrect/total × 100 |
| accuracy | number | 0–100 | = hitRate |
| completionRate | number | 0–100 | promptsCompleted/target × 100 |
| completionTimeMs | number | ≥ 0 | endedAt − startedAt |
| typingPower | number | ≥ 0 | words/minute equivalent (rounded) |
| avgResponseMs | number | ≥ 0 | avg gap between correct keystrokes |
| currentStreak | number | ≥ 0 | streak at round end |
| bestStreak | number | ≥ 0 | max streak in round |

### 1.5 Level / StoryWorld / Mission / Avatar / Achievement
| Entity.field | Type | Constraints | Definition |
|--------------|------|-------------|------------|
| Level.id | string | `{world}-{index}` | Level id |
| Level.tier | enum | difficulty tier | Prompt difficulty |
| Level.timeLimitSec | number | 15–120 | Countdown length |
| Level.targetPrompts | number | 1–20 | Prompts to complete objective |
| Level.xpReward | number | ≥ 0 | XP on success |
| StoryWorld.id | enum | 5 worlds | World id |
| StoryWorld.unlockAtLevel | number | ≥ 1 | Hero level to unlock |
| Mission.prompts | TypingPrompt[] | length ≥ targetPrompts | Prompt set |
| TypingPrompt.text | string | 1–60 chars, child-safe | Text to type |
| Avatar.unlocked | boolean | — | Default availability |
| Achievement.rarity | enum | bronze/silver/gold | Badge tier |

---

## 2. Enum Value Catalog
| Enum | Values |
|------|--------|
| DifficultyTier | `letters`, `words`, `phrases`, `sentences` |
| WorldId | `space`, `jungle`, `ocean`, `castle`, `dino` |
| MissionTemplate | `space-rescue`, `jungle-run`, `ocean-quest`, `castle-quest`, `dino-dash` |
| RoundOutcome | `success`, `fail` |
| CharState | `pending`, `current`, `correct`, `incorrect` |
| BadgeRarity | `bronze`, `silver`, `gold` |
| GameScreen | `home`, `profile`, `worldmap`, `gameplay`, `result`, `history`, `achievements` |

---

## 3. Validation Rules

Kid-friendly messages (never harsh). `code` is for developer/logging; `message` is shown to child.

| Rule ID | Field(s) | Rule | Code | Child message |
|---------|----------|------|------|---------------|
| VAL-01 | profile.name | Required, non-empty after trim | NAME_REQUIRED | "Your hero needs a name! 😊" |
| VAL-02 | profile.name | ≤ 16 chars | NAME_TOO_LONG | "Let's keep it short and snappy!" |
| VAL-03 | profile.name | Strip control/unsafe chars; allow letters, digits, space, basic emoji | NAME_SANITIZED | (silent — auto-clean) |
| VAL-04 | profile.avatarId | Must be in unlockedAvatarIds | AVATAR_LOCKED | "Unlock this hero by leveling up!" |
| VAL-05 | profile (count) | Max 5 profiles on device | MAX_PROFILES | "That's the most heroes we can hold!" |
| VAL-06 | level access | Level must be unlocked (BR-1) | LEVEL_LOCKED | "Finish the last mission to unlock this one!" |
| VAL-07 | world access | World unlocked at hero level (BR-2) | WORLD_LOCKED | "Reach Level {n} to explore {world}!" |
| VAL-08 | gameplay input | Ignore paste & multi-char input events | PASTE_BLOCKED | (silent — keystrokes only) |
| VAL-09 | metrics | total keystrokes = 0 → all rates 0 (no /0) | DIVZERO_GUARD | (silent — safe default) |
| VAL-10 | score | total never negative; clamp ≥ 0 | SCORE_CLAMP | (silent) |
| VAL-11 | persistence | Corrupt/unparseable saved state → reset, don't crash | STATE_CORRUPT | (silent — fresh start) |
| VAL-12 | history | Cap stored rounds (e.g. last 200) | HISTORY_CAP | (silent — trims oldest) |
| VAL-13 | streak | Combo multiplier capped (bounded score) | STREAK_CAP | (silent) |
| VAL-14 | prompt content | All prompt text passes child-safe word filter | UNSAFE_CONTENT | (build-time check, not runtime) |

---

## 4. Persistence Schema & Migration

```jsonc
// localStorage key: "typequest:v1"
{
  "schemaVersion": 1,
  "activeProfileId": "p_8f3a...",
  "profiles": [ /* UserProfile[] */ ],
  "history":  [ /* RoundSession[], capped to last 200 */ ]
}
```

**Load algorithm:**
1. Read key → if absent, return fresh empty state.
2. `JSON.parse` in try/catch → on error apply VAL-11 (reset, log).
3. Read `schemaVersion`; if `< CURRENT`, run `migrate[v→v+1]` chain.
4. Validate shape (defensive) → hydrate store.

**Write algorithm:** debounce 300ms; serialize persisted slice; try/catch → on quota/error set in-memory
flag and continue (VAL-11 / NFR-Rel1). Flush on round complete + `visibilitychange:hidden`.

**Migration registry (example):**
| From → To | Transform |
|-----------|-----------|
| (none) → 1 | initial schema |
| 1 → 2 (future) | e.g. add `profile.settings` with defaults |

---

## 5. Referential Integrity (client-enforced)
- `profile.avatarId` ∈ `profile.unlockedAvatarIds` (VAL-04).
- `session.levelId` resolves to a Level in `content/WORLDS`.
- `profile.earnedBadgeIds` ⊆ `ACHIEVEMENTS` ids.
- On content change (level removed/renamed in a future release) → orphaned history rows render with a
  fallback label ("Past Adventure") rather than crash.
