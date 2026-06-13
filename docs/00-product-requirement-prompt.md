# Product Requirement Prompt (PRP) — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review

> This is the refined, build-ready prompt distilled from the raw brief. It is the single instruction an
> engineer or coding agent reads to implement the app. It removes ambiguity, locks decisions, and points
> to the PRD/Specs for detail. Keep it tight — depth lives in `01-prd.md` and `02-specs.md`.

---

## 1. Role & Mission

You are a senior product engineer + game-UX designer. Build a **complete, polished, first-playable**
kids' typing-adventure web app in **React + TypeScript + Vite**. It must feel like a colorful arcade
adventure game — not a typing test. Optimize for **delight, clarity, modularity, and kid engagement**.

## 2. Audience & Tone

- Kids **6–12**. Vibrant, cheerful, encouraging, safe. Never shame mistakes.
- Large readable text, big touch-friendly hit areas, strong contrast, minimal clutter.
- Motion delights, never distracts. Celebrate wins (stars, coins, confetti, level-up).

## 3. Locked Technical Decisions

| Decision | Choice |
|----------|--------|
| Stack | React 18 + TypeScript (strict) + Vite |
| Styling | Tailwind CSS + design tokens (see Specs §7) |
| Icons | lucide-react |
| Animation | Framer Motion |
| State | Zustand (typed stores) |
| Persistence | localStorage (multi-profile); graceful in-memory fallback if storage blocked |
| Routing | React Router |
| Backend | **None** |
| Typing | No `any`, no weak typing. Separate UI / engine / content / types / utils. |

## 4. Information Architecture (7 screens)

`Home → Profile (create/select) → World Map → Gameplay → Result → History/Metrics → Achievements`

## 5. The Core Loop (must be obvious on screen)

```
Story → Mission → Typing → Instant Feedback → Reward → Next Level
```

Each round has: story setup, mission objective, countdown/time pressure, live correctness highlighting,
scoring, success/fail outcome, and reward/progression.

## 6. Difficulty Ramp

Single letters → short words → phrases → short sentences. Difficulty scales **gradually by level**.

## 7. Story Worlds (build ≥5 mission templates)

1. **Space Rescue** — type words to guide a ship and save a lost alien pet (oxygen countdown).
2. **Jungle Run** — type correct letters to leap across platforms (unlock the bridge).
3. **Ocean Quest** — type phrases to clean the reef and save sea creatures (tide rising).
4. **Castle Quest** — type magic words/runes to unlock doors (calm the baby dragon).
5. **Dino Dash** — type fast to escape lava and save dinosaur eggs.

Each world: coherent theme, locked/unlocked levels, star ratings, story preview.

## 8. Must-Have Features

- **Profiles:** name, avatar, level, total XP/score, badges, preferred difficulty; multiple profiles.
- **Gameplay tracking:** elapsed/remaining time, keystrokes, correct/incorrect hits, current & best streak;
  real-time per-character highlight (correct / current / incorrect).
- **Scoring:** transparent formula = completion + speed + accuracy + streak bonus + objective bonus +
  remaining-time bonus (see Specs §5).
- **Metrics:** hit rate %, incorrect %, completion rate %, kid-friendly speed (WPM-equivalent),
  avg response time, streak length, level progress, trend across recent rounds. Divide-by-zero safe.
- **History:** per-round records — mission, datetime, level, score, hit rate, incorrect rate, time,
  pass/fail, badges earned.
- **Rewards/progression:** XP, level-up thresholds, badge/medal system, unlockable worlds/chapters,
  celebratory reward screens.

## 9. Required TypeScript Models

`UserProfile, Avatar, Level, Mission, StoryWorld, TypingPrompt, RoundSession, ScoreBreakdown,
PerformanceMetrics, Achievement, GameState` — strongly typed, union types/enums, domain vs UI-state split.
Full definitions in Specs §1.

## 10. Game-Logic Scaffolds (pure functions in `engine/`)

Level progression · mission selection/unlock · timer management · keystroke validation · score calc ·
accuracy calc · metric calc · result generation · badge-unlock checks · history recording.

## 11. Metric Formulas (implement exactly)

```
hitRate %      = correctKeystrokes / totalKeystrokes * 100
incorrectRate %= incorrectKeystrokes / totalKeystrokes * 100
accuracy %     = correctKeystrokes / totalKeystrokes * 100
completionTime = roundEndTime - roundStartTime
speed (WPM-eq) = wordsTyped / minutesElapsed     // child-friendly "Typing Power"
streak         = consecutive correct keystrokes/words
```
**Guard every division — return 0 when denominator is 0.**

## 12. Content Guidelines

Child-safe language only. Short, exciting story text. Encouraging phrases ("Great job!",
"You saved the space fox!", "Nice streak!", "Let's try again!"). No violent/scary/punishing language.

## 13. Deliverables (definition of done for the build)

1. Clean folder structure (see README). 2. Key TS types. 3. All 7 screens as components.
4. Working game loop. 5. Score + metric utilities. 6. Mock data for worlds/missions/prompts/avatars/badges.
7. Design tokens + Tailwind theme. 8. Local run instructions. 9. **A polished first playable**, not wireframes.

## 14. Quality Bar

Feels like a mini educational game product. No `any`. No tangled logic. Reusable components.
Accessible semantic HTML (WCAG 2.1 AA target). Friendly empty states.

---

### Output order when implementing
Concept → architecture → folder structure → core types → core components → game logic → metrics →
UI/styling → run instructions. Be concrete and implementation-ready.
