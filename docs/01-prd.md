# Product Requirements Document — TypeQuest

**Product:** TypeQuest — Kids Typing Adventure · **Version:** 1.0 · **Date:** 13-Jun-2026
**Author:** Joe (BA) · **Status:** Draft for review

---

## 1. Executive Summary

TypeQuest is a story-driven, gamified typing-learning web app for children aged 6–12. Kids play as a
young hero who completes typing missions to rescue characters, repair ships, and unlock new worlds.
The product turns typing practice into an arcade adventure, scaling difficulty from single letters to
short sentences, while tracking progress, accuracy, and speed per child profile. No backend — all state
persists in the browser.

## 2. Problem & Opportunity

| Element | Detail |
|---|---|
| **Problem** | Generic typing tutors feel like worksheets; kids disengage. Parents want measurable progress. |
| **Opportunity** | A game-first experience that teaches keyboard skills through story missions and visible rewards. |
| **Why now** | This is a Fable 5 benchmark — demonstrate a complete, typed, polished web app from one brief. |

## 3. Goals & Success Criteria (SMART)

| ID | Objective | Metric | Target |
|----|-----------|--------|--------|
| G-1 | Engaging core loop | A child can go Home → play a mission → see reward unaided | 100% of the loop reachable |
| G-2 | Skill progression | Difficulty ramps letters→words→phrases→sentences across ≥15 levels | ≥15 playable levels across 5 worlds |
| G-3 | Transparent feedback | Live per-character highlighting + post-round metric breakdown | Present on every round |
| G-4 | Progress persistence | Multi-profile progress survives reload | ≥3 profiles, persisted via localStorage |
| G-5 | Code quality (benchmark) | Strict TS, no `any`, modular engine/UI split | 0 `any`; engine has zero React imports |
| G-6 | Polish | Feels like a game, not a form | Animated feedback + celebration on every win |

## 4. Personas

| Persona | Age | Needs | Design implication |
|---------|-----|-------|--------------------|
| **Mai, the New Reader** | 6–7 | Letter recognition, big targets, no reading-heavy UI | Icon-first nav, single-letter early levels, audio-style cues |
| **Khoa, the Explorer** | 8–10 | Story progression, badges, "what's next" | World map, unlockables, streaks |
| **Linh, the Competitor** | 11–12 | Speed, high scores, beating own best | WPM-equivalent "Typing Power", trend charts |
| **Parent (secondary)** | adult | See improvement over time | History + metrics dashboard, accuracy/speed trends |

## 5. Scope

| In Scope (v1) | Out of Scope (v1) |
|---|---|
| 7 screens, 6 story worlds, 30 playable levels | Real backend / cloud accounts sync |
| Local multi-profile (localStorage) | Multiplayer / Device-to-device matchmaking |
| Interactive 3D WebGL World Map & 2D fallback | Custom user-authored prompts injection |
| Dynamic Weather Cycles & Bobbing Tooltips | Native mobile app container wrappers |
| DiceBear Custom Avatar Mixer & Pickers | |
| Custom SFX & Cozy/Lofi loopable BGM engine | |
| Google Analytics and Privacy Consent | |

**Assumptions:** modern evergreen browser with WebGL capability; physical keyboard available. **Constraints:** client-only.

## 6. System Context

```mermaid
flowchart LR
    Kid([Child Player]) -->|types / drives| UI[TypeQuest React App]
    UI --> ThreeJS[Three.js 3D WebGL World Map]
    UI --> Engine[Game Engine<br/>scoring · metrics · validation]
    UI --> Store[Zustand Store]
    Store <-->|persist/load| LS[(localStorage<br/>profiles · history)]
    Content[Mock Content<br/>worlds · missions · prompts] --> UI
    Parent([Parent]) -->|reviews heatmap| UI
```

## 7. Functional Requirements

Grouped by the brief's four layers. Priority = MoSCoW.

### 7.1 Learning Layer
| FR-ID | Requirement | Priority |
|-------|-------------|----------|
| FR-L1 | Prompts progress: single letters → short words → phrases → short sentences | Must |
| FR-L2 | Difficulty scales gradually per level within and across worlds | Must |
| FR-L3 | Word/letter repetition reinforces target keys | Should |

### 7.2 Game Layer
| FR-ID | Requirement | Priority |
|-------|-------------|----------|
| FR-G1 | ≥6 story worlds, each with themed levels and a narrative setup | Must |
| FR-G2 | Each round: story setup, objective, countdown timer, scoring, instant feedback, success/fail outcome | Must |
| FR-G3 | Levels have locked/unlocked states and star ratings (1–3) | Must |
| FR-G4 | Unlockable worlds/chapters gated by XP/level | Should |
| FR-G5 | Combo bonuses, streaks, level-up celebration screens | Must |

### 7.3 Tracking Layer
| FR-ID | Requirement | Priority |
|-------|-------------|----------|
| FR-T1 | Create/select multiple kid profiles (name, avatar, difficulty) | Must |
| FR-T2 | Track per round: time, keystrokes, correct/incorrect, current & best streak | Must |
| FR-T3 | Persist profiles, XP, level, badges, and round history across reloads | Must |
| FR-T4 | History view lists past rounds with full breakdown | Must |
| FR-T5 | Metrics dashboard: hit rate, incorrect %, completion %, speed, trend | Must |

### 7.4 Experience Layer
| FR-ID | Requirement | Priority |
|-------|-------------|----------|
| FR-E1 | Live per-character highlighting: correct / current / incorrect | Must |
| FR-E2 | Animated feedback on hits, streaks, success, level-up | Must |
| FR-E3 | Encouraging, never-shaming copy throughout | Must |
| FR-E4 | Friendly empty states (no history yet, no badges yet) | Should |
| FR-E5 | Avatar/character illustrations, coins, stars, badges, progress bars | Must |
| FR-E6 | Interactive 3D World Map with flexible driving terrain, forests, and mountain borders | Must |
| FR-E7 | Dynamic weather and time-of-day cycles with particles and headlight triggers | Must |
| FR-E8 | Dynamic DiceBear Avatar Creator & Custom Mixer (skin, hair, eyes, eyebrows, mouth, glasses) | Must |
| FR-E9 | Loopable BGM selection panel with SFX controls and browser autoplay security bypass | Must |
| FR-E10 | Privacy Consent Banners and Google Analytics v4 event/engagement tracking | Must |
| FR-E11 | Floating level checkpoint tooltips with bobbing billboarding animations | Must |

## 8. Non-Functional Requirements

| Category | NFR-ID | Requirement | Measurement |
|----------|--------|-------------|-------------|
| Performance | NFR-P1 | Keystroke→highlight feedback < 50ms perceived | No input lag on typing |
| Performance | NFR-P2 | Initial load (built) < 3s on mid-tier device | Lighthouse |
| Accessibility | NFR-A1 | WCAG 2.1 AA: contrast, keyboard nav, ARIA on icon buttons | Axe audit |
| Readability | NFR-R1 | Base font ≥ 18px; gameplay prompt ≥ 28px | Visual review |
| Reliability | NFR-Rel1 | Storage failure degrades gracefully to in-memory (no crash) | Fault test |
| Maintainability | NFR-M1 | Strict TS, no `any`; engine pure (no React) | Lint + review |
| Responsive | NFR-RES1 | Usable 360px → 1440px+ | Device test |
| Safety | NFR-S1 | 100% child-safe content; no external links/ads | Content review |

## 9. Screen Requirements

| # | Screen | Key elements | Primary action |
|---|--------|--------------|----------------|
| 1 | **Home** | Logo, hero illustration, "Play" CTA, quick links to Profile/Progress | Start playing |
| 2 | **Profile** | Avatar, name, level, total XP, badges, recent performance summary; create/select | Pick/create hero |
| 3 | **World Map** | Card/map mission select, locked/unlocked, star ratings, story preview | Choose mission |
| 4 | **Gameplay** | Story header, objective, timer, score, streak, prompt text, live highlight, progress bar | Type to progress |
| 5 | **Result** | Outcome, stars, score breakdown, hit/incorrect rate, time, encouraging message, Next + Retry | Continue/retry |
| 6 | **History / Metrics** | Round history cards/table, trend charts, best score, avg accuracy, avg speed, improvement | Review progress |
| 7 | **Achievements** | Badge/medal grid (earned + locked), unlocked worlds/avatars, reward moments | Browse rewards |

### 9.1 Gameplay screen — state model
| State | Trigger | UI behaviour |
|-------|---------|--------------|
| Briefing | Mission opened | Story setup + objective + "Start" |
| Active | Start tapped | Timer counts down; prompt shown; live highlight on keystrokes |
| Success | Objective met before timeout | Confetti → Result (pass) |
| Fail | Timer hits 0 before objective | Gentle "Let's try again!" → Result (fail) |
| Paused | Pause tapped | Timer halts; resume/quit |

## 10. Business Rules

| BR-ID | Rule |
|-------|------|
| BR-1 | A level unlocks when the previous level in its world is passed (≥1 star). |
| BR-2 | A world unlocks when the player reaches its XP/level threshold. |
| BR-3 | Stars: 1 = completed; 2 = completed + accuracy ≥ 80%; 3 = completed + accuracy ≥ 95% + time bonus. |
| BR-4 | A fail never reduces XP or removes earned stars; retry is always free. |
| BR-5 | Best streak and best score are retained as the max across all attempts of a level. |
| BR-6 | Badges unlock on threshold events (first win, 5-streak, 100 correct keys, world cleared, etc.). |

## 11. Edge Cases (proactively flagged)

1. **Zero keystrokes** (timer runs out before any typing) → metrics return 0, no divide-by-zero, supportive message.
2. **localStorage unavailable/full** (private mode) → fall back to in-memory store; warn nothing to child, log for dev.
3. **Profile name collision / empty name** → default to "Hero" + number; trim, cap length, strip unsafe chars.
4. **Rapid re-type / paste** → ignore paste in gameplay (defeats learning); count only keystroke events.
5. **Mid-round reload** → round is abandoned (not recorded); player returns to World Map safely.
6. **Very long correct streak** → combo multiplier capped to keep scores bounded and readable.

## 12. Risks (product-level)

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Scope (5 worlds × full polish) too large for benchmark window | High | Medium | Vertical slice first: 1 world fully playable, then replicate |
| Animation overload hurts focus/perf | Medium | Medium | Motion budget; respect `prefers-reduced-motion` |
| Typing on mobile (no physical keyboard) | Medium | Medium | Phase-2 on-screen keyboard; v1 targets keyboard devices |

## 13. Dependencies

Self-contained — no external services. Internal: design tokens (Specs §7) must precede component build;
engine + types (Specs §1, §5) must precede gameplay screen.

## 14. Out-of-Box Open Questions (for Joe to confirm)

1. Product name — keep **TypeQuest**, or align to repo name (**Typer Racing** / racing theme)?
2. Audio: UI-cue animations only for v1, real sound in Phase 2 — agreed?
3. Localization: English only for v1, or include Vietnamese (kids-mode persona)?
