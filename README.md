# TypeQuest — Kids Typing Adventure 🚀

> Repo: `typer-racing` · Status: **Completed (Features Implemented & Verified)** · Owner: Joe · Last updated: 13-Jun-2026

A story-driven, gamified typing-learning web app for kids aged **6–12**. The player is a young hero who completes missions by typing correctly — rescuing space pets, repairing rockets, crossing jungle bridges, calming baby dragons. Every screen feels like part of a game world, not a school worksheet.

---

## 🌟 Core Features Implemented

### 1. Retro Typing Gameplay Interface
- **Parallax Side-Scrolling Backgrounds**: Dynamic horizontal scrolling backgrounds utilizing inline SVGs that scale and repeat. Features custom themes matching the 5 worlds (Space, Jungle, Ocean, Castle, Dino).
- **Legibility-Protected Text Container**: Frosted glassmorphic prompt overlay (`bg-white/90 backdrop-blur-md`) ensuring typing prompts are perfectly legible against active parallax layers.
- **Interactive QWERTY Keyboard Minimap**: A miniature virtual keyboard displayed in the bottom-right corner. The key for the next required character pulses and scales up. Supports numbers, punctuation, spacebar, and normalizes accented Vietnamese vowels (e.g., `ế` → `E`, `Đ` → `D`).
- **XP-Style Timer Progress Bar**: Horizontal HUD bar that shrinks leftward. Centered text displays remaining seconds, changing color dynamically from Green (>50%) to Yellow (25% - 50%) to a pulsing warning Red (<25%).

### 2. Multi-Profile & Customization Settings
- **Playful Color Themes**: Switch between 5 bright, playground-themed color palettes (Peach, Meadow, Bubblegum, Mint, and Lavender) with root CSS variables that update the entire UI instantly.
- **Custom Keyboard Emoji Avatars**: Select from 20 avatars (including 14 custom emoji icons like 👺, 🤖, 👿, 👽, 🐶, 🐵, 🐭, 🐸, 🦓, 🐲) linked to profile levels (e.g., locking avatars until Level 2, 3, 4, or 5).

### 3. Kids Reward & Celebration Mechanics
- **Flying Streak Emojis**: Staggered clusters of funny animated emojis (e.g., 😱, 🙀, 🤪, 🥳, 🚀, 🦄, 🦖, 💥) float and spin up from the bottom of the screen when a child hits typing streak milestones (every 10 correct keypresses).
- **Sound Settings & BGM Themes**: Playful dropdown panel on the Home Screen to toggle sound effects (SFX) and background music (BGM). Includes 4 local loopable tracks:
  - 👾 **Retro**: `/assets/Cartridge_Afternoon.mp3`
  - 🎧 **Lofi**: `/assets/Seven_Minutes_Past_Sunset.mp3`
  - ☀️ **Sunny**: `/assets/Sunny_Side_Quest.mp3`
  - 🏡 **Cozy**: `/assets/Nắng_Nghiêng_Trên_Phím.mp3`
- **Autoplay Security Resolution**: Binds a one-time global user interaction handler to unlock the audio context as soon as the child first clicks or types.

### 4. Practice Heatmap Dashboard
- **16-Week Contribution Heatmap**: Visual grid representing daily typing activity logs. Intensities light up using variations of the selected theme's brand color. Detailed session statistics (total practice days, total minutes, daily average) are shown in cards below.

---

## 📚 Document Index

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
| 09 | [Legal, Compliance & Privacy](docs/09-legal-compliance-privacy.md) | Children's-privacy regulatory map, data classification consent model | Product + Legal + Eng |

---

## 🧱 Tech Stack

| Layer | Choice | Rationale |
|-------|--------|-----------|
| Language | **TypeScript** (strict) | Strict type safety; no explicit `any` |
| Framework | **React 18 + Vite** | Lightweight reactive client bundle |
| Styling | **Tailwind CSS** + design tokens | Responsive utility layout styling |
| Icons | **lucide-react** | SVG icon set |
| State | **Zustand** | Global client stores (profiles, gameplay) |
| Persistence | **localStorage** | Local JSON profile mapping persistence |
| Test | **Vitest** | Fast component + logic test runner |

---

## 📁 Source Directory Layout

```
src/
├── App.tsx             # App routing, boot hooks, global handlers
├── components/         # Reusable UI & overlays (AvatarBubble, Card, PracticeHeatmap, KeyboardMinimap...)
├── content/            # Localized prompt packs, world templates, achievements
├── engine/             # Logic: scoring, metrics calculations, key validation
├── screens/            # Home, Profile, World Map, Gameplay, Results, History, Achievements
├── store/              # Zustand stores (gameStore, profileStore)
├── styles/             # globals.css, theme configuration
├── types/              # TS interface structures
└── utils/              # audio.ts manager, keyboard.ts normalizer
```

---

## ▶️ Run Locally

```powershell
# Install dependencies
npm install

# Run the local Vite dev server
npm run dev

# Run unit test suites
npm run test

# Compile production assets
npm run build
```
