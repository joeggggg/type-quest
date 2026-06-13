# Delivery Plan — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review · **BA:** Joe

Delivery model: **Phased / vertical-slice**. Build one world end-to-end (proves the full loop), then
replicate content. Solo/AI-assisted build, so "sprints" here are work phases, not calendar fortnights.

---

## 1. Work Breakdown Structure (WBS)

```
1.0 TypeQuest — Kids Typing Adventure
├── 1.1 Foundation
│   ├── 1.1.1 Vite + React + TS strict scaffold
│   ├── 1.1.2 Tailwind + design tokens + base UI primitives
│   ├── 1.1.3 Routing + app shell + Zustand store
│   └── 1.1.4 Types + persistence (localStorage + fallback)
├── 1.2 Game Engine (pure, tested)
│   ├── 1.2.1 metrics + safeDiv
│   ├── 1.2.2 scoring + stars
│   ├── 1.2.3 validation + keystroke pipeline
│   ├── 1.2.4 progression (xp/level/unlock)
│   └── 1.2.5 badges + result builder
├── 1.3 Vertical Slice — Space Rescue (full loop)
│   ├── 1.3.1 World map (one world)
│   ├── 1.3.2 Gameplay screen (timer, prompt, live highlight, progress)
│   ├── 1.3.3 Result screen (stars, breakdown, retry/next)
│   └── 1.3.4 Celebration + feedback animations
├── 1.4 Profiles & Persistence
│   ├── 1.4.1 Profile create/select
│   └── 1.4.2 Persist + restore across reload
├── 1.5 Content Expansion
│   ├── 1.5.1 Worlds 2–5 + prompt bank
│   ├── 1.5.2 Avatars + achievements catalog
│   └── 1.5.3 World/level unlock wiring
├── 1.6 Tracking Surfaces
│   ├── 1.6.1 History view
│   ├── 1.6.2 Metrics dashboard + trend charts
│   └── 1.6.3 Achievements screen
├── 1.7 Home & Polish
│   ├── 1.7.1 Home screen + hero art
│   ├── 1.7.2 Empty states + reduced-motion + a11y pass
│   └── 1.7.3 Responsive 360→1440px
└── 1.8 Quality & Handover
    ├── 1.8.1 Engine unit tests (Vitest)
    ├── 1.8.2 Lint / strict-TS gate (0 any)
    └── 1.8.3 README run instructions + screenshots
```

---

## 2. Epic → Story Decomposition

| Epic | Stories | Priority |
|------|---------|----------|
| **E-1 Foundation & Engine** | US-01 scaffold; US-02 tokens+primitives; US-03 store+routing; US-04 engine metrics; US-05 engine scoring/stars; US-06 validation pipeline | Must |
| **E-2 Core Playable Loop** | US-07 world map (1 world); US-08 gameplay+timer+highlight; US-09 result+stars; US-10 celebration anims | Must |
| **E-3 Profiles & Persistence** | US-11 create/select profile; US-12 persist+restore+fallback | Must |
| **E-4 Content & Progression** | US-13 worlds 2–5+prompts; US-14 avatars+badges; US-15 unlock gating | Must |
| **E-5 Tracking & Rewards** | US-16 history; US-17 metrics dashboard+trends; US-18 achievements screen | Must |
| **E-6 Home & Polish** | US-19 home+hero; US-20 empty states+a11y+reduced-motion; US-21 responsive | Should |
| **E-7 Quality & Handover** | US-22 engine tests; US-23 lint/TS gate; US-24 README+screenshots | Must |

### Sample story (paste-ready)

```
US-08 — Gameplay typing challenge        Epic: E-2   Points: 8   Priority: Must

As a young player,
I want to type the glowing words before the timer runs out,
So that I complete the mission and rescue my space friend.

INVEST: Independent ✓ Negotiable ✓ Valuable ✓ Estimable ✓ Small ✓ Testable ✓

AC-01 Live highlight
  Given a prompt is shown in Active state
  When I press a key
  Then the matching character turns green if correct, or shakes pink if incorrect
  And the cursor advances only on a correct key.

AC-02 Streak tracking
  Given I type several correct keys in a row
  When I make a mistake
  Then currentStreak resets to 0 and bestStreak retains the highest value reached.

AC-03 Success
  Given I complete the target number of prompts before the timer ends
  Then the round ends as 'success' and the Result screen shows stars + score breakdown.

AC-04 Fail (supportive)
  Given the countdown reaches 0 before I finish
  Then the round ends as 'fail' with an encouraging "Let's try again!" message
  And no XP or stars are lost (BR-4).

AC-05 Divide-by-zero safety
  Given I typed zero keystrokes
  Then all metrics render as 0 with no error (edge case #1).

NFR: keystroke→highlight < 50ms; prompt font ≥ 28px.
```

---

## 3. Sequencing & Dependencies

| Phase | Depends on | Type | Note |
|-------|-----------|------|------|
| Engine (1.2) | Types (1.1.4) | FS | Pure functions need the model |
| Vertical slice (1.3) | Engine + primitives | FS | Loop needs scoring/metrics + UI kit |
| Content expansion (1.5) | Vertical slice proven | FS | Don't replicate before the pattern works |
| Tracking surfaces (1.6) | RoundSession recorded (1.3.3) | FS | Needs history data |
| Polish (1.7) | Functional screens | SS | Can overlap once screens exist |
| Tests (1.8.1) | Engine | SS | Write alongside engine (TDD-friendly) |

**Critical path:** Types → Engine → Gameplay → Result → History/Metrics.

---

## 4. Gantt (phase view)

```mermaid
gantt
    title TypeQuest Build Phases
    dateFormat YYYY-MM-DD
    section Foundation
    Scaffold + tokens + store + types   :f1, 2026-06-16, 2d
    section Engine
    Metrics/scoring/validation/progress  :crit, e1, after f1, 2d
    Engine unit tests                    :e2, after f1, 2d
    section Vertical Slice
    World map + gameplay + result        :crit, v1, after e1, 3d
    Celebration + feedback anims         :v2, after v1, 1d
    section Profiles
    Create/select + persistence          :p1, after v1, 1d
    section Content
    Worlds 2-5 + avatars + badges        :c1, after v2, 2d
    Unlock gating                        :c2, after c1, 1d
    section Tracking
    History + metrics + achievements     :t1, after c2, 2d
    section Polish & Handover
    Home + a11y + responsive             :h1, after t1, 2d
    README + screenshots                 :milestone, m1, after h1, 0d
```

---

## 5. RAID Log

### Risks
| ID | Risk | Likelihood | Impact | Mitigation |
|----|------|-----------|--------|------------|
| R-1 | Full 5-world polish exceeds benchmark budget | High | Medium | Vertical-slice first; worlds 2–5 are content reuse, not new code |
| R-2 | Animation overload hurts perf/focus | Medium | Medium | Motion budget; `prefers-reduced-motion`; profile-free GPU transforms |
| R-3 | No physical keyboard on touch devices | Medium | Medium | v1 targets keyboards; on-screen keyboard deferred to Phase 2 |
| R-4 | localStorage blocked (private mode) | Low | Medium | In-memory fallback (NFR-Rel1), no crash |

### Assumptions
| ID | Assumption | If wrong |
|----|-----------|----------|
| A-1 | Product name "TypeQuest" accepted | Rename pass across copy/tokens |
| A-2 | English-only v1 | Add i18n layer + VN prompt bank |
| A-3 | UI-cue feedback (no real audio) acceptable for v1 | Add Web Audio sound pack |

### Issues
| ID | Issue | Status |
|----|-------|--------|
| I-1 | Product name vs repo name ("typer-racing") mismatch — confirm | Open (PRD §14 Q1) |

### Dependencies
| ID | Dependency | Type | Status |
|----|-----------|------|--------|
| D-1 | Design tokens finalized before component build | Internal | Specified (Specs §7) |
| D-2 | Engine + types before gameplay screen | Internal | Specified (Specs §1–2) |

---

## 6. Definition of Ready / Done

**DoR:** story has AC in Given/When/Then · types referenced exist in Specs · design token/screen mapped.
**DoD:** AC pass · 0 `any` / lint clean · engine modules unit-tested · feature works in dev build ·
reduced-motion + keyboard nav respected · no console errors.

---

## 7. What I Recommend Building First (review decision)

Start with **E-1 + E-2 (Space Rescue vertical slice)**. It proves the entire loop
(Story → Mission → Typing → Feedback → Reward → Next) and de-risks scope before content replication.
Everything after that is largely additive.

> **Awaiting your review** on: (1) product name, (2) audio scope, (3) localization (PRD §14), and
> (4) whether to begin implementation with the Space Rescue vertical slice.
