# FOR IMMEDIATE RELEASE

# TypeQuest: The Next-Gen Gamified Typing Odyssey for Kids 🚀
*Bridging the gap between educational gaming and modern visual design, TypeQuest turns typing drills into an immersive, story-driven 3D exploration adventure.*

---

**HO CHI MINH CITY, HCMC** — TypeQuest announces its complete web application feature suite, redesigning traditional typing lessons into a premium, gamified adventure. Built specifically for children aged **6–12**, TypeQuest transports young learners into a lively multi-biome universe where every correct keystroke rescues lost space pets, bridges raging jungle rivers, and hacks central AI cores. 

No more sterile school sheets — TypeQuest is educational gamification rebuilt from the ground up for the next generation of digital creators.

---

```
  _______                   ____                  _   
 |__   __|                 / __ \                | |  
    | |_   _ _ __   ___   | |  | |_   _  ___  ___| |_ 
    | | | | | '_ \ / _ \  | |  | | | | |/ _ \/ __| __|
    | | |_| | |_) |  __/  | |__| | |_| |  __/\__ \ |_ 
    |_|\__, | .__/ \___|   \___\_\\__,_|\___||___/\__|
        __/ | |                                       
       |___/|_|                                       
```

---

## 🌟 The Feature Showcase

### 1. Immersive 3D Exploration World Map (New!)
Steer your custom adventurer vehicle across a 3D WebGL continent, connecting 6 thematic biomes. Drive off-road through sandy coasts, volcanic ash mounds, dense forests, and neon sci-fi plazas.
* **Flexible Driving Mechanics**: Roam freely across the open-world map without grid constraints. Ocean waters, craters, and boiling lava fields form natural borders.
* **Procedural 3D Scenery**: Experience dense low-poly pine forests, cozy medieval towns, scrapers with neon piping, and ancient alien pod domes.
* **Animated Coastal Waves**: Marvel at moving coastal wave meshes that physically rise and fall, and bubbling volcanic lava pools that change glow temperatures.
* **Pulsing Target Rings**: Park near unlocked level flags to watch visual checkpoint indicators glow and pulse, indicating high-tolerance interaction fields (1.5 cells) for easy play.

### 2. Live Time-of-Day & Weather Cycles (New!)
Experience a living atmosphere with 16 dynamic combinations of weather (Sunny, Rainy, Snowy, Windy) and times of day (Sunrise, Sunset, Daytime, Nighttime).
* **Atmospheric Light & Fog Lerping**: Smoothly transitions fog densities, ambient lighting, and sun positions to change map moods organically.
* **Nighttime Headlights**: The player car automatically turns on dual bright spotlights at night, during sunset, and in dark rainy storms.
* **Pre-allocated Particle Pools**: Watch snowflakes drift and sway, rain streaks pour down, and wind dust lines fly past without any performance degradation.

### 3. Dynamic Adventurer Avatar Mixer
Children can express their unique identities in the **Hero Dashboard** using our direct integration with the DiceBear Adventurer API.
* **Custom Mix Creator**: Mix and match skin tones, hair styles, hair colors, glasses, mouth smiles, and eye expressions.
* **Live Preview**: See your character update instantly inside a premium round bubble before saving the configuration to your profile.
* **20 Standard Avatars**: Progression-locked emoji cards reward children as they rank up their hero level.

### 4. Retro Parallax Typing HUD
Step into an intense, arcade-style typing dashboard built for maximum focus and accessibility.
* **Frosted Legibility Overlay**: Parallax scrolling scenery slides smoothly behind a legibility-protected text container, ensuring the text remains highly readable.
* **Keyboard Minimap**: A glowing virtual QWERTY keyboard in the bottom-right highlights and scales the next key to press, normalizing Vietnamese diacritics.
* **HUD Progress Bar**: The timer counts down dynamically, transitioning colors from healthy green, warning yellow, to pulsing alarm red.

### 5. Streaks, Audio Selector, and Heatmaps
* **Flying Emoji Celebrations**: Fun emojis (😱, 🙀, 🤪, 🥳, 🚀, 🦄) float up dynamically when achieving typing streaks.
* **Integrated BGM Panel**: Select loopable local BGM tracks, including cozy Vietnamese acoustic themes and retro synth loops.
* **16-Week Heatmap Dashboard**: Track daily typing activity logs with a visual grid matching active custom themes (Peach, Meadow, Bubblegum, Mint, Lavender).

---

## 🧱 The Technical Architecture

TypeQuest is engineered for lightning-fast loading times and zero frame drops on school chromebooks:

| Layer | Technology | Rationale |
|---|---|---|
| **Core Framework** | React 19 + TypeScript | Direct type-safety and declarative screen layouts |
| **Graphics Engine** | Three.js (WebGL) | Hardware-accelerated 3D world map rendering |
| **UI Design System** | Tailwind CSS v4.0 | Modern utility layout, smooth transitions & glassmorphism |
| **State Management** | Zustand 5.0 | High-performance reactive local profile and game loops |
| **Persistence** | Web localStorage | Instant client-side save state, profile switching, and history |
| **Analytics Engine** | Google Analytics v4 | Consent-aware event tracking for educational research |

---

## 📁 Repository Layout

```
src/
├── components/         # Reusable HUD, 3D maps, Heatmaps, and Keyboards
├── content/            # Localized texts (EN/VI), world levels, and prompt packs
├── engine/             # Score calculators, word checkers, and progress logic
├── screens/            # Home, Profile, World Map, Gameplay, Results, History
├── store/              # State stores (gameplay progression, user profiles)
├── styles/             # Tailwind imports & CSS theme configuration
└── utils/              # Diacritic normalizers, audio unlock loops, analytics
```

---

## ▶️ Setup and Play Locally

Launch TypeQuest on your machine in under a minute:

```powershell
# 1. Install dependencies
npm install

# 2. Start the Vite local development server
npm run dev

# 3. Run the Vitest unit test suites
powershell -ExecutionPolicy Bypass -Command "npm run test"

# 4. Compile static build assets
npm run build
```

---

*For media inquiries, school integrations, or educational studies, please consult the product dashboard or visit the repository at `typer-racing`.*
