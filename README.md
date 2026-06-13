# TypeQuest — Kids Typing Adventure 🚀

> Repo: `typer-racing` · Status: **Planning (pre-implementation)** · Owner: Joe · Last updated: 13-Jun-2026

A story-driven, gamified typing-learning web app for kids aged **6–12**. The player is a young hero
who completes missions by typing correctly — rescuing space pets, repairing rockets, crossing jungle
bridges, calming baby dragons. Every screen feels like part of a game world, not a school worksheet.

This is also a **benchmark exercise for Fable 5** — building a complete, polished, typed web app from a
single rich product brief.

---

## 📚 Document Index (read in order)

| # | Document | Purpose | Audience |
|---|----------|---------|----------|
| 00 | [Product Requirement Prompt](docs/00-product-requirement-prompt.md) | The refined, structured build prompt (PRP) derived from the raw brief | Engineer / AI agent |
| 01 | [Product Requirements (PRD)](docs/01-prd.md) | Why we're building it, scope, personas, functional + non-functional requirements, screen specs | Product + Eng |
| 02 | [Technical Specs](docs/02-specs.md) | Data model (TS types), game-loop logic, scoring & metric formulas, mock content, design tokens | Engineering |
| 03 | [Delivery Plan](docs/03-delivery-plan.md) | WBS, epic→story decomposition, Gantt, RAID log — for review before implementation | Delivery |
| 04 | [System Design](docs/04-system-design.md) | Architecture, layered + component diagrams, FE/BE decision, caching, persistence, integrations, deployment models | Architecture + Eng |
| 05 | [UI/UX Spec](docs/05-ui-ux-spec.md) | Component library, per-screen layout + states, UX flows, interaction/motion, a11y, responsive, microcopy | Design + FE |
| 06 | [Data Dictionary](docs/06-data-dictionary.md) | Field-level definitions, enums, validation rules, persistence schema + migration | Eng + QA |
| 07 | [Test Plan](docs/07-test-plan.md) | Test strategy, scenarios, detailed test cases, a11y tests, traceability | QA + Eng |
| 08 | [Backlog & WBS](docs/08-backlog-and-wbs.md) | Granular task WBS, full backlog, Given/When/Then ACs, implementation-splitting | Delivery + Eng |
| 09 | [Legal, Compliance & Privacy](docs/09-legal-compliance-privacy.md) | Children's-privacy regulatory map, data classification, consent model, parental gate, ready-to-use legal copy, logging/encryption/auth posture, compliance checklist | Product + Legal + Eng |

---

## 🧱 Tech Stack (decided)

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Language | **TypeScript** (strict) | Brief requirement; no `any` |
| Framework | **React 18 + Vite** | Fast static frontend, brief-preferred |
| Styling | **Tailwind CSS** + design tokens | Rapid, consistent, game-like polish |
| Icons | **lucide-react** | Playful, rounded, large hit areas |
| Animation | **Framer Motion** | Delightful celebratory motion |
| State | **Zustand** | Minimal, typed global store |
| Persistence | **localStorage** (browser-safe) | No backend; multi-profile mock data |
| Charts | **lightweight SVG / Recharts** | Kid-friendly trend visuals |
| Routing | **React Router** | 7-screen IA |
| Test | **Vitest + Testing Library** | Unit + component coverage |

## 📁 Planned Source Structure (implemented later)

```
src/
├── app/                # App shell, routing, providers
├── components/         # Reusable UI (Button, Card, Badge, ProgressBar, StarRating…)
├── features/
│   ├── home/           # Home screen
│   ├── profile/        # Profile create/select
│   ├── worldmap/       # World + level selection
│   ├── gameplay/       # Typing challenge engine + screen
│   ├── result/         # Round result screen
│   ├── history/        # History + metrics dashboard
│   └── achievements/   # Badges + rewards
├── engine/             # Pure game logic (no React): scoring, metrics, validation, progression
├── content/            # Mock data: worlds, missions, prompts, avatars, badges
├── store/              # Zustand stores (game state, profiles)
├── types/              # Domain models + UI-state types
├── styles/             # Tailwind config, design tokens
└── utils/              # Helpers (safe-divide, timers, formatters)
```

## ▶️ Run Locally (after implementation)

```powershell
npm install
npm run dev      # Vite dev server → http://localhost:5173
npm run build    # production build
npm run test     # unit tests
```

> Implementation has **not** started — this repo currently holds planning artifacts only.
