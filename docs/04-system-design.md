# System Design — TypeQuest

**Version:** 1.0 · **Date:** 13-Jun-2026 · **Status:** Draft for review

Answers the architecture questions: do we need a backend? how do the pieces talk? where does data live?
how do we cache, persist, and deploy? Decisions use the format **Option / Pros / Cons / Recommended**.

---

## 1. Architecture Principles

| # | Principle | Implication |
|---|-----------|-------------|
| P1 | **Frontend-only, offline-capable** | No server round-trips in the play loop; works on flaky/no network |
| P2 | **Pure domain core** | All rules (scoring, metrics, progression) in `engine/` — zero React, fully testable |
| P3 | **Unidirectional data flow** | UI → action → store → engine → store → UI; no hidden mutation |
| P4 | **Content as data** | Worlds/missions/prompts are typed data, not code — easy to expand |
| P5 | **Progressive enhancement** | Core loop works without audio, without animation (reduced-motion), without storage |
| P6 | **Strict typing** | No `any`; domain types are the contract between layers |

---

## 2. Do We Need a Backend? — Decision

| Option | Pros | Cons | Verdict |
|--------|------|------|---------|
| **A. Frontend-only (localStorage)** | Zero infra/cost, instant, offline, private (no kids' PII leaves device), brief-aligned | No cross-device sync, no online leaderboard, data lost if cache cleared | ✅ **v1** |
| B. FE + lightweight BaaS (Supabase/Firebase) | Cross-device profiles, parent portal, leaderboards | Auth complexity, COPPA/child-privacy obligations, cost, online dependency | Phase 2 (optional) |
| C. FE + custom Node/REST + DB | Full control, custom analytics | Heavy for a kids game; over-engineered for v1 | ❌ |

📌 **Decision (DEC-005): v1 is a single static frontend with no backend.** Persistence is local. A backend
is only justified when **cross-device sync, an online parent dashboard, or shared leaderboards** become
requirements — at which point Option B (BaaS) is preferred and child-privacy (COPPA / Australian Privacy
Act / Vietnam PDPD) review is mandatory before storing any child data server-side.

**No FE/BE split needed for v1.** Internally we still separate *presentation* (React) from *domain*
(`engine/`) so a future BFF/API can reuse the same domain types and formulas.

---

## 3. Layered Architecture

```mermaid
flowchart TB
    subgraph Presentation["Presentation Layer (React + WebGL)"]
        SCR[Screens: Home/Profile/WorldMap/Gameplay/Result/History/Achievements]
        CMP[UI Components: Button, Card, PromptText, StarRating, TrendChart, AvatarBubble...]
        THREE[Three.js Engine: ThreeWorldMap, text Sprites, particle systems, lighting]
        CAN2D[2D Canvas Fallback: InteractiveMap]
    end
    subgraph Application["Application Layer"]
        HOOKS[Hooks: useTypingRound, useCountdown, useProfile]
        STORE[Zustand Stores: gameStore, profileStore]
        ANA[Analytics Module: google-analytics, gtag consent check]
    end
    subgraph Domain["Domain Layer (pure, no React)"]
        ENG[engine/: scoring · metrics · validation · progression · badges · result]
        TYP[types/: domain models]
    end
    subgraph Content["Content Layer"]
        MOCK[content/: worlds, missions, prompt bank, avatars, achievements, locales]
    end
    subgraph Infra["Infrastructure Layer"]
        PERS[persistence adapter]
        LS[(localStorage / in-memory fallback)]
        SW[Service Worker / PWA cache - optional]
    end

    SCR --> CMP
    SCR --> THREE
    SCR --> CAN2D
    SCR --> HOOKS
    HOOKS --> STORE
    STORE --> ENG
    ENG --> TYP
    MOCK --> STORE
    STORE --> PERS
    PERS --> LS
    SCR --> ANA
    SW -.caches.-> Presentation
```

**Dependency rule:** arrows point downward only. Domain never imports Application/Presentation. Content is
data consumed by the store. Infrastructure is hidden behind the `persistence` adapter interface.

---

## 4. Component / Module Diagram

```mermaid
flowchart LR
    subgraph stores
        gameStore[gameStore<br/>screen, activeRound]
        profileStore[profileStore<br/>profiles, active, history]
    end

    subgraph engine
        validation
        scoring
        metrics
        progression
        badges
        result[result builder]
    end

    GameplayScreen --> useTypingRound
    useTypingRound --> useCountdown
    useTypingRound --> gameStore
    useTypingRound --> validation
    gameStore --> result
    result --> scoring
    result --> metrics
    result --> badges
    result --> profileStore
    profileStore --> persistence
    progression --> profileStore
    WorldMapScreen --> progression
    content[(content/*)] --> gameStore
    content --> WorldMapScreen
```

**Module ownership:**
| Module | Responsibility | Depends on |
|--------|----------------|------------|
| `engine/validation` | classify keystroke, apply to round state | types |
| `engine/scoring` | ScoreBreakdown, stars | types, metrics |
| `engine/metrics` | PerformanceMetrics, safeDiv | types |
| `engine/progression` | xp→level, unlock gating | types |
| `engine/badges` | evaluate achievement predicates | types |
| `engine/result` | assemble RoundSession, apply to profile | scoring, metrics, badges |
| `store/gameStore` | active screen + active round runtime state | engine, content |
| `store/profileStore` | profiles, history, persistence | engine, persistence |
| `store/persistence` | load/save with fallback | — |

---

## 5. Runtime Data Flow & Rendering Cycles

### 5.1 Gameplay Loop Sequence

```mermaid
sequenceDiagram
    actor Kid
    participant UI as GameplayScreen
    participant H as useTypingRound
    participant V as engine/validation
    participant GS as gameStore
    participant R as engine/result
    participant PS as profileStore
    participant DB as persistence

    Kid->>UI: open mission
    UI->>GS: startRound(mission)
    GS->>UI: ActiveRoundState (briefing→active)
    loop each keystroke
        Kid->>UI: keydown
        UI->>H: onKey(key)
        H->>V: classifyKeystroke(expected, key)
        V-->>H: correct | incorrect
        H->>GS: applyKeystroke(state, key)
        GS-->>UI: updated cells/tally/streak (highlight)
    end
    alt target reached
        GS->>R: buildRoundSession(success)
    else timer hits 0
        GS->>R: buildRoundSession(fail)
    end
    R->>R: calcMetrics + calcScore + calcStars + checkBadges
    R->>PS: applyRoundToProfile(profile, session)
    PS->>DB: saveState()
    R-->>UI: navigate → ResultScreen(session)
```

### 5.2 3D WebGL Map Lifecycle & Driving Inputs

```mermaid
sequenceDiagram
    actor Kid
    participant WM as WorldMapScreen
    participant T3 as ThreeWorldMap
    participant SC as THREE.Scene
    participant PX as Physics Engine
    participant GA as google-analytics

    WM->>T3: mount (profile, avatar)
    T3->>SC: init Scene, Camera, Light, and Grid Tiles (grass fallback)
    T3->>T3: createTextSprite(labels) & add checkpoints
    loop animation tick (~60fps)
        T3->>PX: update car position (apply acceleration, friction, borders)
        T3->>T3: update weather particles (rain/snow) & cycle time-of-day
        T3->>T3: animate checkpoint tooltips bobbing (sine wave)
        T3->>SC: render frame
    end
    Kid->>T3: WASD / Arrows driving controls
    PX-->>T3: update car mesh translation & rotation
    Kid->>T3: Space/Tab parking near checkpoint
    T3->>WM: onSelectLevel(level)
    T3->>GA: trackEvent('screen_view', level_briefing)
    WM->>T3: unmount
    T3->>SC: dispose geometries, textures, materials, and canvas context
```

---

## 6. State Management Design (Zustand)

| Store | Holds | Persisted? | Key selectors |
|-------|-------|-----------|---------------|
| `profileStore` | profiles[], activeProfileId, history[] | ✅ localStorage | `activeProfile`, `recentRounds(n)`, `levelStars(levelId)` |
| `gameStore` | screen, activeRound (runtime only) | ❌ ephemeral | `activeRound`, `isRoundActive` |
| `uiStore` | modal/toast flags, reducedMotion, theme(world) | partial | `toast`, `reducedMotion` |

- `activeRound` is **runtime-only** — never persisted (mid-round reload abandons the round, PRD edge case #5).
- Persisted slice is exactly `{ profiles, activeProfileId, history }` (Specs §8 contract).
- Selectors keep components from over-subscribing (perf: NFR-P1).

---

## 7. Caching Strategy

| Cache layer | What | Mechanism | Invalidation |
|-------------|------|-----------|--------------|
| **Bundle/static** | JS, CSS, fonts, images | Vite content-hash + CDN immutable cache | New deploy = new hash |
| **Content** | worlds/missions/prompts | Bundled as JS modules (no fetch) | Rebuild only |
| **Computed** | metrics/score during round | `useMemo` / derived selectors | Per keystroke |
| **Prompt prefetch** | next prompt in round | Pre-resolved at round start (whole mission loaded once) | Per round |
| **Persistence** | profiles/history | localStorage (sync read on boot, debounced write) | Version migration |
| **Offline shell (opt.)** | app shell + assets | Service Worker (PWA, Workbox) | SW update flow |

Write to localStorage is **debounced (~300ms)** to avoid thrashing on rapid state changes; a final flush on
round completion and on `visibilitychange: hidden`.

---

## 8. Persistence / "Database" Design

No SQL DB in v1. localStorage acts as the store. If history grows large (>~1000 rounds) migrate to
**IndexedDB** (via `idb-keyval`) — chosen because history is append-heavy and localStorage is size-capped (~5MB).

```
localStorage
└── key: "typequest:v1"        // namespaced + versioned
    └── value: JSON {
          schemaVersion: 1,
          activeProfileId: string|null,
          profiles: UserProfile[],
          history: RoundSession[]      // capped to last N (e.g. 200) for size
        }
```

**Versioning/migration:** on load, read `schemaVersion`; if older, run `migrate[v→v+1]` transforms before
hydrating the store. Unknown/corrupt JSON → discard + start fresh (never crash). See Data Dictionary §4.

---

## 9. Integrations

| Integration | Implementation | Notes / Compliance |
|-------------|----|-------|
| **Audio / Sound FX** | Loopable BGM & custom SFX player with HTML5 Audio | Bypass browser autoplay locks via parent gesture. Dynamic volume sliders and mute toggles. Themes: lofi, nintendo, sunny, cozy. |
| **Google Analytics** | GA4 gtag.js tracking with Measurement Protocol POST API | Strict parent consent check. Only loads third-party tags and stores tracking cookies if `analyticsConsent === 'granted'`. COPPA-compliant. |
| **Auth / accounts** | ❌ (No backend) | Local profile storage within localStorage schema |
| **External APIs** | DiceBear Avatar API | Fetch avatar SVG configurations dynamically via secure HTTPS endpoints |
| **PWA / installable** | Optional | `manifest.json` + Service Worker for "add to home screen" + offline asset caching |

---

## 10. Deployment Models

| Option | Best for | Pros | Cons |
|--------|----------|------|------|
| **Static host — Vercel / Netlify / Cloudflare Pages** | This app | Git push → build → CDN, free tier, preview URLs, HTTPS | Vendor config |
| GitHub Pages | Simple public demo | Free, trivial | No preview envs, manual-ish |
| Self-host (Nginx static) | Corp/intranet | Full control | You run infra |

📌 **Recommended: Cloudflare Pages or Vercel** — static SPA, global CDN (good APAC/Vietnam latency), automatic
preview deploys per PR.

**Pipeline:**
```mermaid
flowchart LR
    Dev[git push] --> CI{CI}
    CI -->|lint + typecheck| L[tsc --noEmit + eslint]
    CI -->|test| T[vitest run]
    CI -->|build| B[vite build → dist/]
    B --> Preview[Preview deploy per PR]
    Preview -->|merge main| Prod[Production CDN]
```

**Environments:** `local` (vite dev) → `preview` (per-PR) → `production`. No secrets needed (no backend).
Cache headers: `index.html` = no-cache; hashed assets = `immutable, max-age=31536000`.

---

## 11. NFR → Design Traceability

| NFR | Design mechanism |
|-----|------------------|
| NFR-P1 (<50ms feedback) | Local validation, memoized selectors, no network in loop |
| NFR-P2 (<3s load) | Code-split routes, hashed assets on CDN, lazy-load charts |
| NFR-Rel1 (graceful storage failure) | persistence adapter try/catch → in-memory fallback |
| NFR-M1 (maintainable, no any) | Layered deps, pure engine, strict tsconfig |
| NFR-A1 (a11y) | Semantic HTML, ARIA, keyboard nav (see UI/UX spec) |

---

## 12. Future Backend Contract (Phase 2 sketch — not built)

If/when Option B is adopted, the domain types already define the contract:
```
POST /profiles                  → create profile (sync)
GET  /profiles/:id              → fetch profile + progress
POST /sessions                  → record RoundSession (idempotent on session.id)
GET  /sessions?profileId=&limit → history
GET  /leaderboards/:worldId     → top scores (aggregate, anonymized)
```
The same `RoundSession` / `UserProfile` types serialize directly — no remodeling needed.
