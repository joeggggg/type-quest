# Backlog & Work Breakdown — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review

Granular WBS to task level + the full product backlog with Given/When/Then ACs, sized for incremental
implementation. This is the doc engineering pulls work from. Builds on the high-level plan in
`03-delivery-plan.md`.

---

## 1. Implementation-Splitting Strategy

Slice **thin and vertical**. Each story should be independently shippable and demonstrable.

1. **Walking skeleton first** — one route renders, store wired, one engine function tested. Proves the pipes.
2. **Vertical slice** — Space Rescue Level 1 end-to-end (briefing → type → result). Proves the loop.
3. **Deepen, then widen** — harden the slice (edge cases, persistence), *then* replicate content (worlds 2–5).
4. **Additive surfaces last** — history, metrics, achievements read from data the loop already produces.

Splitting heuristics: split by **workflow step** (briefing/active/result), by **rule** (happy path vs caps
vs errors), by **data variation** (one tier → all tiers), never by technical layer alone.

---

## 2. Granular WBS (to task level, with rough effort)

```
1.0 TypeQuest
├── 1.1 Foundation ........................................ ~2d
│   ├── 1.1.1 Vite+React+TS strict, eslint, prettier ...... 2h
│   ├── 1.1.2 tailwind.config + tokens.ts + globals ....... 3h
│   ├── 1.1.3 UI primitives (Button,Card,ProgressBar...) .. 6h
│   ├── 1.1.4 Router + AppShell + bottom nav .............. 3h
│   ├── 1.1.5 types/ domain models ....................... 2h
│   └── 1.1.6 persistence adapter + in-memory fallback .... 3h
├── 1.2 Engine ............................................ ~2d
│   ├── 1.2.1 metrics.ts + safeDiv + tests ............... 4h
│   ├── 1.2.2 scoring.ts + stars + tests ................. 4h
│   ├── 1.2.3 validation.ts + keystroke pipeline + tests . 4h
│   ├── 1.2.4 progression.ts + tests .................... 3h
│   ├── 1.2.5 badges.ts + tests ......................... 3h
│   └── 1.2.6 result.ts (buildRoundSession/apply) + tests  4h
├── 1.3 Vertical Slice — Space Rescue ..................... ~3d
│   ├── 1.3.1 content: space world + prompt bank ......... 3h
│   ├── 1.3.2 gameStore (startRound/applyKeystroke/end) .. 4h
│   ├── 1.3.3 useCountdown + useTypingRound hooks ........ 4h
│   ├── 1.3.4 GameplayScreen (briefing/active/paused) .... 8h
│   ├── 1.3.5 PromptText live highlight component ........ 4h
│   ├── 1.3.6 ResultScreen + score breakdown ............ 5h
│   └── 1.3.7 celebration anims (confetti/star/coin) .... 4h
├── 1.4 Profiles & Persistence ........................... ~1.5d
│   ├── 1.4.1 profileStore + selectors .................. 3h
│   ├── 1.4.2 ProfileScreen create/select + validation .. 6h
│   └── 1.4.3 persist/restore + reload test ............. 3h
├── 1.5 Content Expansion ................................ ~2d
│   ├── 1.5.1 worlds jungle/ocean/castle/dino ........... 6h
│   ├── 1.5.2 avatars + achievements catalog ............ 4h
│   └── 1.5.3 unlock gating wired to World Map .......... 4h
├── 1.6 Tracking & Rewards ............................... ~2d
│   ├── 1.6.1 HistoryScreen list + cards ................ 5h
│   ├── 1.6.2 MetricsDashboard + TrendChart (lazy) ...... 6h
│   └── 1.6.3 AchievementsScreen grid .................. 4h
├── 1.7 Home & Polish .................................... ~2d
│   ├── 1.7.1 HomeScreen + hero illustration ............ 4h
│   ├── 1.7.2 empty states + reduced-motion + a11y pass . 6h
│   └── 1.7.3 responsive 360→1440 ...................... 4h
└── 1.8 Quality & Handover ............................... ~1d
    ├── 1.8.1 component/integration tests ............... 5h
    ├── 1.8.2 lint+typecheck CI gate (0 any) ........... 2h
    └── 1.8.3 README run steps + screenshots ........... 2h
```
**Rough total:** ~15–16 dev-days (solo). Critical path: 1.1.5 → 1.2 → 1.3 → 1.6.

---

## 3. Product Backlog (Epics → Stories)

Points: Fibonacci. Pri: M(ust)/S(hould)/C(ould). Dep: blocking story ids.

| ID | Story (As a… I want… so that…) | Epic | Pts | Pri | Dep |
|----|-------------------------------|------|-----|-----|-----|
| US-01 | …dev, scaffold app so the team has a typed base | E-1 | 2 | M | — |
| US-02 | …dev, design tokens + primitives so UI is consistent | E-1 | 3 | M | US-01 |
| US-03 | …dev, store+routing so screens share state | E-1 | 3 | M | US-01 |
| US-04 | …dev, metrics engine so rounds compute stats | E-1 | 3 | M | US-01 |
| US-05 | …dev, scoring+stars engine so rounds are scored | E-1 | 3 | M | US-04 |
| US-06 | …dev, keystroke validation so typing is checked | E-1 | 3 | M | US-01 |
| US-07 | …kid, see a world map so I pick a mission | E-2 | 5 | M | US-02,03 |
| US-08 | …kid, type prompts before time runs out so I win | E-2 | 8 | M | US-05,06 |
| US-09 | …kid, see my result+stars so I know how I did | E-2 | 5 | M | US-05 |
| US-10 | …kid, celebrate wins so success feels great | E-2 | 3 | S | US-09 |
| US-11 | …kid, create/pick a hero so progress is mine | E-3 | 5 | M | US-03 |
| US-12 | …kid, keep progress after closing so I continue | E-3 | 3 | M | US-11 |
| US-13 | …kid, explore 5 worlds so play stays fresh | E-4 | 5 | M | US-08 |
| US-14 | …kid, earn avatars+badges so I feel rewarded | E-4 | 5 | M | US-09 |
| US-15 | …kid, unlock worlds by leveling so I have goals | E-4 | 3 | M | US-13 |
| US-16 | …kid/parent, see history so I review past rounds | E-5 | 5 | M | US-12 |
| US-17 | …kid/parent, see trends so I see improvement | E-5 | 5 | M | US-16 |
| US-18 | …kid, see badge gallery so I chase achievements | E-5 | 3 | M | US-14 |
| US-19 | …kid, a fun home screen so I want to play | E-6 | 3 | S | US-02 |
| US-20 | …kid with needs, a11y+reduced-motion so I can play | E-6 | 5 | M | screens |
| US-21 | …kid, responsive layout so it works on my device | E-6 | 3 | S | screens |
| US-22 | …dev, engine tests so logic is trustworthy | E-7 | 5 | M | US-04,05,06 |
| US-23 | …dev, CI gate so quality holds (0 any) | E-7 | 2 | M | US-01 |
| US-24 | …dev, README+screenshots so it runs anywhere | E-7 | 2 | M | all |

---

## 4. Detailed Acceptance Criteria (key stories)

### US-07 — World Map (5 pts, M)
```
As a kid, I want to see a colorful world map, so that I can pick a mission to play.

AC-01 Render unlocked
  Given my hero has World 1 unlocked
  When I open the World Map
  Then World 1 shows as unlocked and its first level is playable.

AC-02 Locked state
  Given a world requires a higher hero level
  When I view it
  Then it shows greyed with a lock and "Reach Level {n} to explore {world}!".

AC-03 Stars shown
  Given I previously earned 2 stars on Level 1
  When I view Level 1
  Then 2 of 3 stars are filled on its tile.

AC-04 Mission preview
  When I select an unlocked level
  Then I see its story blurb, objective, and difficulty tier before starting.
```

### US-08 — Gameplay (8 pts, M) → see full ACs in `03-delivery-plan.md §2`
Split into sub-stories if needed:
- **US-08a Briefing→Active** (story+objective+Start, timer begins)
- **US-08b Live highlight + cursor** (correct advances, incorrect shakes/holds)
- **US-08c Streak + tally** (current/best streak, combo toast)
- **US-08d Success/Fail resolution** (target met vs timeout, supportive copy)

### US-09 — Result (5 pts, M)
```
As a kid, I want a result screen, so that I know how I did and what's next.

AC-01 Outcome + stars
  Given I completed a round
  Then I see the outcome banner and 0–3 stars matching my performance (Specs §5.3).

AC-02 Score breakdown
  Then I see base, accuracy, speed, streak, and time bonuses summing to my total,
  with the total rolling up via animation.

AC-03 Metric chips
  Then I see hit rate %, incorrect %, time taken, and Typing Power.

AC-04 Next actions
  Then I can choose "Next Mission", "Play Again", or "World Map".

AC-05 Encouraging always
  Given I failed
  Then the message is supportive ("So close — let's try again!") and no progress is lost (BR-4).
```

### US-11 — Profile create/select (5 pts, M)
```
As a kid, I want to create or pick a hero, so that my progress belongs to me.

AC-01 Create
  Given no profile exists
  When I enter a valid name (1–16 chars) and pick an unlocked avatar and tap Start
  Then a profile is created, set active, and persisted (VAL-01..04).

AC-02 Invalid name
  Given the name is empty
  Then the CTA is disabled and "Your hero needs a name! 😊" shows (VAL-01).

AC-03 Select existing
  Given multiple profiles exist
  When I tap one
  Then it becomes the active profile and the World Map reflects its progress.

AC-04 Max profiles
  Given 5 profiles exist
  When I try to add another
  Then I see "That's the most heroes we can hold!" (VAL-05).
```

### US-12 — Persistence (3 pts, M)
```
As a kid, I want my progress saved, so that I can keep playing later.

AC-01 Survive reload
  Given I created a profile and played a round
  When I reload the app
  Then my profile, XP, stars, and history are restored (TC-I03).

AC-02 Storage blocked
  Given localStorage is unavailable (private mode)
  When I play
  Then the app keeps working with in-memory state and does not crash (NFR-Rel1, TC-I07).

AC-03 Corrupt state
  Given saved data is corrupt
  When the app loads
  Then it starts fresh without error (VAL-11, TC-I11).
```

### US-15 — Unlock progression (3 pts, M)
```
As a kid, I want to unlock new worlds by leveling up, so that I have goals.

AC-01 Level unlock
  Given I pass Level 1 with ≥1 star
  Then Level 2 in that world unlocks (BR-1).

AC-02 World unlock
  Given I reach the hero level required for a world
  Then that world becomes available on the map (BR-2).

AC-03 No regression
  Given I fail a later attempt
  Then previously earned stars/unlocks are retained (BR-4, BR-5).
```

### US-17 — Trends (5 pts, M)
```
As a kid/parent, I want to see trends, so that I can see improvement over time.

AC-01 Enough data
  Given I have played ≥2 rounds
  Then accuracy and Typing Power trend charts render for the last 10 rounds.

AC-02 Empty state
  Given I have 0–1 rounds
  Then a friendly empty state shows instead of an empty chart.

AC-03 Summary tiles
  Then I see best score, average accuracy, average Typing Power, and rounds played.
```

### US-20 — Accessibility (5 pts, M)
```
As a kid with accessibility needs, I want keyboard and reduced-motion support, so that I can play comfortably.

AC-01 Keyboard
  Then every screen is fully operable via keyboard with a visible focus ring (TC-A01/02).

AC-02 Reduced motion
  Given prefers-reduced-motion is set
  Then large animations are replaced with instant states (TC-A04).

AC-03 Non-color cues
  Then correct/incorrect are distinguishable without relying on color (TC-A05).

AC-04 axe clean
  Then each screen has 0 critical/serious axe violations (TC-A03).
```

---

## 5. Phase Allocation (vertical-slice order)

| Phase | Stories | Outcome |
|-------|---------|---------|
| P1 Skeleton | US-01,02,03,04,05,06,23 | Pipes + tested engine |
| P2 Slice | US-07,08,09,10 | Space Rescue fully playable |
| P3 Identity | US-11,12 | Profiles + persistence |
| P4 Content | US-13,14,15 | 5 worlds + rewards + gating |
| P5 Insight | US-16,17,18 | History, metrics, achievements |
| P6 Polish | US-19,20,21,22,24 | Home, a11y, responsive, tests, handover |

**Definition of Ready / Done:** see `03-delivery-plan.md §6`.
