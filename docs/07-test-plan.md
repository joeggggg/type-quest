# Test Plan — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review

Test strategy, scenarios, and detailed test cases. Engine-first (pure logic carries the correctness risk),
then component, integration, accessibility, and manual exploratory.

---

## 1. Test Strategy & Levels

| Level | Scope | Tool | Coverage target |
|-------|-------|------|-----------------|
| Unit | Pure engine functions (scoring, metrics, validation, progression, badges) | Vitest | ≥ 90% engine |
| Component | UI components in isolation (PromptText, StarRating, CountdownRing, forms) | Vitest + Testing Library | key components |
| Integration | Store + engine + screen wiring (round lifecycle, persistence) | Vitest + Testing Library | core flows |
| E2E (optional) | Full loop in browser | Playwright | smoke happy paths |
| Accessibility | a11y rules | axe-core / jest-axe | 0 critical violations |
| Manual exploratory | Kid-experience, feel, motion, responsive | Human | per release |

**Principles:** test behaviour not implementation; every formula in Specs §5 has a boundary test;
every PRD edge case (§11) has a dedicated test; every AC maps to ≥1 test case.

---

## 2. Test Scenarios (high level → FR mapping)

| TS-ID | Scenario | Maps to FR |
|-------|----------|-----------|
| TS-01 | Create a hero profile and persist it | FR-T1, FR-T3 |
| TS-02 | Select an existing profile across reload | FR-T3 |
| TS-03 | Play a round to success and earn stars | FR-G2, FR-G5 |
| TS-04 | Play a round to fail (timeout) gracefully | FR-G2, FR-E3 |
| TS-05 | Live per-character highlighting | FR-E1 |
| TS-06 | Score & metrics computed correctly | FR-T5, scoring |
| TS-07 | Streak tracking + combo bonus | FR-G5 |
| TS-08 | Level/world unlock gating | FR-G3, FR-G4, BR-1/2 |
| TS-09 | Badge unlock on threshold | FR-G5, BR-6 |
| TS-10 | History records every completed round | FR-T4 |
| TS-11 | Metrics dashboard trends render | FR-T5 |
| TS-12 | Difficulty ramps across levels | FR-L1, FR-L2 |
| TS-13 | Graceful storage failure → in-memory | NFR-Rel1 |
| TS-14 | Reduced-motion + keyboard nav + a11y | NFR-A1 |
| TS-15 | Responsive 360→1440px | NFR-RES1 |
| TS-16 | WebGL 3D Car Exploration and Speed Multipliers | FR-E6 |
| TS-17 | Ambient Weather Particles and Headlight Spotlights | FR-E7 |
| TS-18 | Custom DiceBear Avatar Mixer selections | FR-E8 |
| TS-19 | Audio Autoplay security gestures | FR-E9 |
| TS-20 | Parental cookie consent gating | FR-E10, FR-E11 |

---

## 3. Detailed Test Cases — Engine (unit)

| TC-ID | Title | Precondition | Steps / Input | Expected |
|-------|-------|--------------|---------------|----------|
| TC-M01 | Metrics zero keystrokes | total=0 | calcMetrics({total:0,...}) | hitRate=0, incorrectRate=0, accuracy=0, typingPower=0 — no error |
| TC-M02 | Metrics all correct | total=20, correct=20 | calcMetrics | hitRate=100, incorrectRate=0 |
| TC-M03 | Metrics half correct | total=20, correct=10 | calcMetrics | hitRate=50, incorrectRate=50 |
| TC-M04 | Completion rate partial | completed=3, target=5 | calcMetrics | completionRate=60 |
| TC-M05 | Typing power | wordsTyped=20, time=60000ms | calcMetrics | typingPower=20 |
| TC-M06 | Avg response single key | correct=1 | calcMetrics | avgResponseMs=0 (no /(0)) |
| TC-S01 | Score on fail | outcome=fail | calcScore | base=100, objectiveBonus=0, timeBonus=0 |
| TC-S02 | Score on success full time | remaining=timeLimit | calcScore | timeBonus=150 |
| TC-S03 | Speed bonus cap | typingPower=100 | calcScore | speedBonus=250 (capped) |
| TC-S04 | Streak bonus cap | bestStreak=50 | calcScore | streakBonus=200 (capped) |
| TC-S05 | Accuracy bonus | accuracy=100 | calcScore | accuracyBonus=300 |
| TC-S06 | Score never negative | any | calcScore | total ≥ 0 |
| TC-St01 | Stars 0 on fail | fail | calcStars | 0 |
| TC-St02 | Stars 1 success low acc | success, acc=70 | calcStars | 1 |
| TC-St03 | Stars 2 | success, acc=85 | calcStars | 2 |
| TC-St04 | Stars 3 | success, acc=96, remaining/limit=0.3 | calcStars | 3 |
| TC-St05 | Stars 2 not 3 (low time) | success, acc=96, remaining/limit=0.1 | calcStars | 2 |
| TC-V01 | Classify correct | expected='a', typed='a' | classifyKeystroke | 'correct' |
| TC-V02 | Classify incorrect | expected='a', typed='b' | classifyKeystroke | 'incorrect' |
| TC-V03 | Cursor advances on correct | apply correct key | applyKeystroke | cursor+1, cell=correct |
| TC-V04 | Cursor holds on incorrect | apply wrong key | applyKeystroke | cursor same, cell=incorrect, streak=0 |
| TC-V05 | Paste ignored | paste event | input handler | no tally change |
| TC-P01 | Level for XP boundary | xp=100 | levelForXp | 2 |
| TC-P02 | Level for XP just below | xp=99 | levelForXp | 1 |
| TC-P03 | World locked | profile.level < world.unlockAtLevel | isWorldUnlocked | false |
| TC-P04 | Level locked (prev unfinished) | prev level stars=0 | isLevelUnlocked | false |
| TC-P05 | Next level resolution | last level of world | nextLevel | null |
| TC-B01 | First-rescue badge | first success in history | checkBadges | includes 'first-rescue' |
| TC-B02 | 5-streak badge | bestStreak≥5 | checkBadges | includes streak badge |
| TC-B03 | No duplicate badge | badge already earned | checkBadges | excluded |

---

## 4. Detailed Test Cases — Component & Integration

| TC-ID | Title | Steps | Expected |
|-------|-------|-------|----------|
| TC-C01 | PromptText renders states | render cells [correct,current,incorrect,pending] | correct color classes per state, caret on current |
| TC-C02 | CountdownRing warning | remaining/total < 0.25 | warning style applied |
| TC-C03 | StarRating value | value=2 | 2 filled, 1 empty |
| TC-C04 | Name field validation | submit empty | VAL-01 message shown, CTA disabled |
| TC-C05 | Name too long | type 20 chars | VAL-02 message |
| TC-I01 | Full success round | start → type all prompts correctly | outcome=success, RoundSession recorded, Result shows ≥1 star |
| TC-I02 | Timeout fail | start → let timer expire | outcome=fail, supportive message, no XP loss |
| TC-I03 | Persist across reload | create profile → reload app | profile restored, activeProfileId retained |
| TC-I04 | History append | complete round | history length +1 with correct fields |
| TC-I05 | Level unlock flow | pass level 1 | level 2 becomes unlocked on World Map |
| TC-I06 | Level-up celebration | round crosses XP threshold | level-up overlay fires |
| TC-I07 | Storage blocked | mock localStorage throw | app runs, in-memory fallback, no crash |
| TC-I08 | History cap | record 201 rounds | oldest trimmed, length=200 |
| TC-I09 | Car Exploration Speed | steer car in 3D/2D map using W/S/A/D | Acceleration speed sets to 15.0+ and Max Velocity sets to 9.0+ cells/sec (2x increase) |
| TC-I10 | Dynamic Weather Cycles | render map for 15+ seconds | Cycle loops sunny -> rainy -> snowy -> windy; particle system starts |
| TC-I11 | Headlights Night Trigger | transition time state to 'night' | Spotlights activate projecting front cones and enabling shadow maps |
| TC-I12 | Checkpoint Billboards | render 3D checkpoints | Flag titles bob smoothly via sine cycle; text maps auto-dispose on exit |
| TC-I13 | Avatar Mixer Customizer | select customized features and save | Profile avatar id matches DiceBear seed configuration query parameters |
| TC-I14 | Autoplay BGM Gesture | boot app first time & select level | Muted state resolved via first gesture click, auto-starting loopable BGM |
| TC-I15 | Consent cookie gating | toggle parental consent setting | Setting consent to granted mounts GTM/gtag script; denied blocks tags completely |

---

## 5. Accessibility Test Cases

| TC-ID | Title | Expected |
|-------|-------|----------|
| TC-A01 | Keyboard-only navigation | All screens reachable & operable via keyboard |
| TC-A02 | Focus visible | Visible focus ring on every interactive element |
| TC-A03 | axe scan per screen | 0 critical/serious violations |
| TC-A04 | Reduced motion | prefers-reduced-motion → no large motion, instant states |
| TC-A05 | Color independence | Correct/incorrect distinguishable without color (icon/shape) |
| TC-A06 | aria-live updates | Streak/score announced politely |
| TC-A07 | 200% zoom | Layout usable, no clipping |

---

## 6. Manual / Exploratory Checklist (per release)
- [ ] First-run onboarding is obvious to a child (no instructions needed)
- [ ] Win celebration feels rewarding; fail feels safe/encouraging
- [ ] Typing feedback feels instant (<50ms perceived)
- [ ] Each world's theme reads clearly; contrast OK on busy backgrounds
- [ ] Mobile soft keyboard stays open during gameplay
- [ ] No console errors across the full loop
- [ ] Long hero name / emoji name doesn't break layout
- [ ] Rapid mashing doesn't desync highlight or crash

---

## 7. Acceptance ↔ Test Traceability (sample)
| Story | AC | Test case(s) |
|-------|----|--------------|
| US-08 | AC-01 live highlight | TC-C01, TC-V03/04, TC-I01 |
| US-08 | AC-02 streak | TC-S04, TC-B02 |
| US-08 | AC-03 success | TC-I01, TC-St02 |
| US-08 | AC-04 fail supportive | TC-I02 |
| US-08 | AC-05 div-by-zero | TC-M01, TC-M06 |
| US-12 | persistence | TC-I03, TC-I07, TC-I08 |

> Full story↔test mapping completed during backlog grooming (see `08-backlog-and-wbs.md`).
