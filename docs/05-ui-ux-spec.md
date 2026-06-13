# UI / UX Specification — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review

Bridges design tokens (Specs §7) to frontend engineering. Covers component library, per-screen layout +
states, navigation/UX flows, interaction & motion, accessibility, responsive behaviour, and microcopy.

---

## 1. Design Language

- **Mood:** vibrant arcade adventure. Rounded everything (`radius.md` 20px+). Big pressable buttons.
- **Hierarchy:** one clear primary action per screen, oversized. Story/objective text prominent.
- **Color:** per-world theme tints the gameplay/world screens; neutral `mist` bg elsewhere.
- **Type:** display `Baloo 2` (chunky, friendly) for titles; `Nunito` for body. Min 18px body, 32px prompt.
- **Iconography:** lucide-react, large (≥28px), always paired with text or `aria-label`.
- **Motion:** delight on win, gentle on miss. Honor `prefers-reduced-motion` (swap to instant fades).

---

## 2. Component Library (props + states)

| Component | Key props | States | Notes |
|-----------|-----------|--------|-------|
| `Button` | `variant: primary\|secondary\|ghost`, `size: md\|lg\|xl`, `icon?` | default, hover, active(press), disabled, loading | Pill shape, ≥48px touch height |
| `Card` | `tone?`, `interactive?` | default, hover-lift, selected, locked | Used for missions, profiles, badges |
| `PromptText` | `cells: CharCell[]`, `cursor` | per-char: pending/current/correct/incorrect | The typing canvas — see §4.4 |
| `CountdownRing` | `remaining`, `total`, `warnAt` | normal, warning(<25%), expired | Circular SVG; pulses in warning |
| `StarRating` | `value: 0-3`, `size`, `animate?` | empty, filled, pop-in | Result + world map |
| `ProgressBar` | `value`, `max`, `tone` | — | XP, level progress, round progress |
| `CoinCounter` | `value`, `delta?` | idle, increment-roll | Score/coins, animated tick-up |
| `AvatarBubble` | `avatar`, `size`, `selected?`, `locked?` | default, selected, locked(grey+lock) | Profile + header |
| `Badge` | `achievement`, `earned` | earned(color), locked(silhouette) | Achievements grid |
| `Toast` | `tone: success\|info`, `message` | enter, idle, exit | Encouraging cues only |
| `ConfettiBurst` | `fire` | — | Win celebration (reduced-motion: skip) |
| `TrendChart` | `series: number[]`, `label` | empty, loaded | Lazy-loaded; simple SVG line/bar |
| `WorldTile` | `world`, `locked`, `progress` | locked, unlocked, completed | World map node |
| `EmptyState` | `illustration`, `title`, `cta` | — | History/Achievements when empty |

All interactive components: keyboard-focusable, visible focus ring (`brand`, 3px), `aria-label` on
icon-only variants.

---

## 3. Navigation / UX Flow

```mermaid
flowchart TD
    Splash[Home] -->|Play| Gate{Active profile?}
    Gate -->|no| Profile[Profile: create/select]
    Gate -->|yes| World[World Map]
    Profile -->|selected| World
    World -->|tap unlocked level| Brief[Gameplay: Briefing]
    Brief -->|Start| Active[Gameplay: Active]
    Active -->|success/fail| Result
    Result -->|Next| World
    Result -->|Retry| Brief
    Result -->|level-up| LevelUp[Level-Up Celebration] --> World
    Home -.quick links.-> Profile
    Home -.quick links.-> History
    World -.tab.-> History
    World -.tab.-> Achievements
    History -.tab.-> Achievements
```

**Persistent bottom nav (kid-simple, icon+label):** Home · Play(World) · Progress(History) · Rewards(Achievements) · Profile.

**First-run onboarding:** Home → "Create your hero" (Profile) → pick avatar+name → land on World Map with
only World 1 / Level 1 unlocked + a one-line coach tip ("Tap the glowing star to start!").

---

## 4. Per-Screen Specs

### 4.1 Home
| Element | Type | Content | State |
|---------|------|---------|-------|
| Logo/title | Static | "TypeQuest" + tagline | — |
| Hero illustration | Static/animated | Floating hero + pet | idle bob (reduced-motion: static) |
| Play CTA | Primary xl | "Play!" | default/loading |
| Quick chips | Secondary | "My Hero", "My Progress" | — |
| Active profile pill | Info | avatar + name + level (if exists) | hidden if none |

### 4.2 Profile (create / select)
| Element | Type | Content | State |
|---------|------|---------|-------|
| Profile cards | Card grid | existing heroes (avatar, name, level, XP bar) | default/selected |
| "+ New Hero" | Card | create flow | — |
| Name field | Text input | placeholder "Hero name" | idle, error(empty/too long) |
| Avatar picker | AvatarBubble grid | ≥6 avatars | locked/unlocked/selected |
| Difficulty toggle | Segmented | Easy / Normal | — |
| Save CTA | Primary lg | "Start Adventure" | disabled until valid |

**States:** Loading(boot read) → Idle → Saving → Error(name invalid, inline). See validation in Data Dictionary §3.

### 4.3 World Map
| Element | Type | Content | State |
|---------|------|---------|-------|
| World selector | WorldTile row/map | 5 worlds | locked(level gate)/unlocked/completed |
| Level nodes | Card/node + StarRating | levels in selected world | locked/unlocked/completed(stars) |
| Mission preview | Card | story blurb + objective + tier badge | — |
| Header | Static | hero avatar, level, XP bar, coins | — |
| Start CTA | Primary lg | "Start Mission" | disabled if level locked |

Locked tile: greyed + lock icon + "Reach Level N" tooltip.

### 4.4 Gameplay (the heart)
```
┌──────────────────────────────────────────────┐
│ [world theme bg]                               │
│  Story header: "The space fox is drifting!"    │
│  Objective: "Type 5 words before oxygen runs!" │
│  ┌── HUD ─────────────────────────────────┐    │
│  │ CountdownRing   Score   Streak  Progress │   │
│  └──────────────────────────────────────────┘  │
│                                                 │
│        ╭───────────────────────────╮            │
│        │   s a v e   t h e   f o x  │  ← PromptText (per-char colored)
│        ╰───────────────────────────╯            │
│        [hidden input captures keystrokes]       │
│                                                 │
│  Pet/character reacts to progress (animation)   │
│  [Pause]                                        │
└──────────────────────────────────────────────┘
```
**PromptText char states:** pending = `ink/40`; current = underline + `brand` caret blink; correct =
`grass` filled; incorrect = `bubble` + shake (150ms), does NOT advance cursor.

**States:** Briefing (story + Start) → Active (timer running) → Paused (overlay, Resume/Quit) →
Success (confetti → Result) → Fail (gentle wobble → Result). Mobile: hidden input keeps soft keyboard open.

### 4.5 Result
| Element | Content |
|---------|---------|
| Outcome banner | "You saved the space fox!" / "So close — let's try again!" |
| Stars | StarRating pop-in (0–3) |
| Score breakdown | base, accuracy, speed, streak, time bonus → total (CoinCounter roll-up) |
| Metric chips | hit rate %, incorrect %, time, Typing Power |
| Encouraging line | always positive, never shaming |
| CTAs | "Next Mission" (primary), "Play Again" (secondary), "World Map" (ghost) |
| Level-up overlay | fires if hero leveled up this round |

### 4.6 History / Metrics
| Element | Content | Empty state |
|---------|---------|-------------|
| Summary tiles | best score, avg accuracy, avg Typing Power, rounds played | "No adventures yet — go play!" |
| Trend charts | accuracy trend, Typing Power trend (last 10) | hidden until ≥2 rounds |
| History list | per-round cards: mission, datetime, level, score, hit/incorrect %, time, pass/fail, badges | EmptyState illustration + Play CTA |

### 4.7 Achievements
| Element | Content | Empty state |
|---------|---------|-------------|
| Badge grid | earned (color) + locked (silhouette + "how to unlock") | "Win missions to earn badges!" |
| Unlocked worlds/avatars | gallery | — |
| Progress | "7 of 12 badges earned" ProgressBar | — |

---

## 5. Interaction & Motion Spec

| Event | Animation | Duration | Reduced-motion |
|-------|-----------|----------|----------------|
| Correct key | char fill + tiny scale pop | 120ms | instant color |
| Incorrect key | shake + soft pink flash | 150ms | color only |
| Streak milestone (5/10) | "Combo!" toast + spark | 300ms | toast text only |
| Round success | confetti burst + star pop | 600ms | star fade-in |
| Level up | overlay + badge zoom | 600ms | overlay fade |
| Coin/score tally | number roll-up | 400ms | set final value |
| Screen transition | slide/fade | 250ms | fade |

Motion budget: GPU-friendly transforms (opacity/transform only). No layout-thrashing animations.

---

## 6. Accessibility (WCAG 2.1 AA target)

- **Contrast:** all text ≥ 4.5:1 (verify `ink` on each world bg; use overlay scrim on busy bgs).
- **Keyboard:** full app navigable by keyboard; gameplay is keyboard-native; focus ring always visible.
- **Screen reader:** semantic landmarks (`<main>`, `<nav>`), `aria-live="polite"` for streak/score updates,
  `aria-label` on icon buttons and avatars.
- **Targets:** interactive elements ≥ 44×44px.
- **Reduced motion:** `prefers-reduced-motion` swaps all motion for instant states.
- **No reliance on color alone:** correct/incorrect also use icon/shape (check ✓ / shake), not just color.
- **Text scaling:** layout survives 200% zoom.

---

## 7. Responsive Behaviour

| Breakpoint | Layout |
|------------|--------|
| Mobile (360–767px) | Single column; bottom nav; world map vertical scroll; prompt wraps; HUD stacked |
| Tablet (768–1023px) | 2-column profile/badge grids; world map as scrollable map |
| Desktop (≥1024px) | Centered max-width 960px play area; multi-column grids; side HUD |

Gameplay prompt font scales: 28px mobile → 32px tablet → 40px desktop. Always single focal prompt.

---

## 8. Microcopy / Content (child-safe, encouraging)

| Context | Copy |
|---------|------|
| Empty name error | "Your hero needs a name! 😊" |
| Name too long | "Let's keep it short and snappy!" |
| Round success | "Amazing! You saved the space fox! ⭐" |
| Round fail | "So close! Want to try again? You've got this!" |
| Streak | "Nice streak! 🔥 Keep going!" |
| Level up | "Level up! You're now Level {n}! 🎉" |
| New badge | "New badge: {name}!" |
| Locked level | "Finish the last mission to unlock this one!" |
| Locked world | "Reach Level {n} to explore {world}!" |
| History empty | "No adventures yet — your story starts now!" |
| Storage warning (dev only) | (silent to child; logged for developer) |

**Tone rules:** never "wrong/failed/bad". Mistakes → "oops, try again". Always offer a clear next step.
