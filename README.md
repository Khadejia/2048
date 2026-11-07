<div align="center">

# 2048

**A from-scratch web implementation of 2048 with an indigo gradient aesthetic, frosted-glass panels, glowing tiles, and an 11-segment progress ring.**

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-5-6E9F18?logo=vitest&logoColor=white)

[**Live demo**](#) · [Report a bug](../../issues)

![Gameplay Preview](docs/screenshot-gameplay.png)

</div>

## Table of Contents

* [About the Project](#about-the-project)
* [Features](#features)
* [Screenshots](#screenshots)
* [Tech Stack](#tech-stack)
* [Getting Started](#getting-started)
* [Repository Structure](#repository-structure)
* [How It Works](#how-it-works)
* [Accessibility & Sound](#accessibility--sound)
* [Tile Sets](#tile-sets)
* [Testing](#testing)
* [Future Improvements](#future-improvements)
* [Limitations](#limitations)
* [Author](#author)

## About the Project

2048 was built to reimagine the classic sliding-tile puzzle game through modern web standards, an elevated visual presentation, and robust pure functional architecture. 

While many web implementations rely heavily on external state or physics libraries, this project explores keeping game logic completely separated from presentation. Plain TypeScript functions manage game state transitions, CSS transitions handle tile animations, and custom hooks manage input handling across desktop and mobile devices.

## Features

* **Custom Grid Dimensions:** Play on 3×3 up to 6×6 boards with confirmation prompts before resetting state.
* **Score & State Tracking:** Real-time score calculation, high score tracking per grid size, move counter, and multi-step undo support (up to 3 moves back).
* **Smooth Animations:** Tiles slide seamlessly, merge with visual feedback, and pop when spawned using pure CSS transitions tied to stable tile identifiers.
* **Visual Progress Ring:** Segmented arc display tracking milestone tiles ($2 \rightarrow 2048$), dynamically matching current theme palettes.
* **Multiple Visual Themes:** Four distinct tile sets (Classic, Travel, Foods, Animals) altering shapes, palettes, and board textures.
* **Universal Input:** Full control mapping for keyboard (Arrows/WASD), pointer drag, and touch gestures.
* **Adaptive Persistence:** Preserves game session across tab refreshes while isolating games to individual tab lifecycles via `sessionStorage`.

## Screenshots

### Tile Sets
![Tile Sets Preview](docs/screenshot-tilesets.png)

### Settings
![Settings Preview](docs/screenshot-settings.png)

## Tech Stack

| Layer | Technology | Usage |
| --- | --- | --- |
| **UI Framework** | React 18 | Component tree, custom hooks, dynamic rendering |
| **Language** | TypeScript | Strict type safety, domain model definitions |
| **Build System** | Vite 8 | Fast HMR dev server and bundle production |
| **Testing** | Vitest 5 | Unit tests for state updates and game rule evaluation |
| **Styling** | Plain CSS3 | CSS Variables, responsive layout, CSS keyframes & transitions |

## Getting Started

### Prerequisites
* Node.js version `22.12` or newer (check version with `node -v`).

### Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/khadejia/2048.git
cd 2048

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

Open your browser to the local server address (typically `http://localhost:5173`).

### Available Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Starts dev server with hot module replacement |
| `npm test` | Runs pure logic test suite using Vitest |
| `npm run typecheck` | Validates TypeScript types across source files |
| `npm run build` | Compiles production assets into `dist/` |
| `npm run preview` | Runs local server against compiled build assets |

## Repository Structure

```text
2048/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
├── docs/                   # Screenshot and preview assets
│   ├── screenshot-gameplay.png
│   ├── screenshot-tilesets.png
│   └── screenshot-settings.png
└── src/
    ├── main.tsx
    ├── App.tsx             # Main layout, dialogue integration, speech synthesis
    ├── styles.css          # Design system, CSS variables, layout & animations
    ├── game/
    │   ├── types.ts        # Tile, GameState, MoveResult domain interfaces
    │   ├── logic.ts        # Pure logic functions (move, spawn, merge, win check)
    │   ├── logic.test.ts   # Test suites for state mutations & game mechanics
    │   ├── testUtils.ts    # Fixtures for matrix state generation
    │   ├── storage.ts      # Storage abstraction layer
    │   └── settings.ts     # Configuration defaults and theme definitions
    ├── hooks/
    │   ├── useGame.ts      # Core state controller hook with undo history
    │   ├── useInput.ts     # Keyboard, pointer drag, and swipe handlers
    │   └── useSettings.ts  # Settings context interface
    └── components/
        ├── Board.tsx       # Grid renderer and interaction target
        ├── TileView.tsx    # Tile element with CSS transform bindings
        ├── ScoreRing.tsx   # Visual milestone ring display
        └── Dialog.tsx      # Modal controls and modal focus management
```

## How It Works

### Pure Functional Engine
All core mechanics live inside `src/game/logic.ts`. Pure functions like `move(state, direction, rng)` take an existing game state and return an updated state object. The random number generator (RNG) is injected, allowing deterministic tests covering merges, scoring, sliding, and game-over checks without touching the DOM.

### Stable Tile Identity & CSS Transitions
To achieve smooth tile movement without external animation libraries, every tile receives a unique tracking ID. When tiles move, React keeps the underlying DOM node, allowing plain CSS `transform` properties to slide it. When two tiles merge, the combined tile gets a fresh ID while the old tiles render briefly as ghosts sliding into place.

## Accessibility & Sound

* **Screen Reader Support:** Move outcomes push update text to live regions (e.g., *"Moved left. Merged 8 and 8 into 16. Score 1,240."*).
* **Speech Synthesis:** Optional browser speech cues read tile milestones or slide directions aloud.
* **Colorblind Support:** Geometric pattern overlays accompany each tile number so color is never the only visual cue.
* **Reduced Motion:** Respects `prefers-reduced-motion` settings by bypassing slide and spawn transitions.
* **Accessible Modals:** Built using native `<dialog>` elements for natural keyboard focus trapping and Escape key closing.

## Tile Sets

Selectable via Settings, each tile set changes board styling, icons, and progress ring colors:

| Set | Theme Style | Progression ($2 \rightarrow 2048$) |
| --- | --- | --- |
| **Classic** | Pastel rounded glowing blocks | Numeric values only |
| **Travel** | Postage stamps & map patterns | Toronto $\rightarrow$ Rio de Janeiro $\rightarrow$ Milan |
| **Foods** | Plates on checkered pattern | Apple $\rightarrow$ Ice cream $\rightarrow$ Cake |
| **Animals** | Vibrant sticker pills & paw patterns | Mouse $\rightarrow$ Elephant $\rightarrow$ Unicorn |

## Testing

Run unit tests via Vitest:

```bash
npm test
```

The test suite covers:
* Sliding and merge logic across all directions without double merges.
* Immutability checks during undo pushes.
* Win state ($2048$) and game over detection.
* Accessibility live region text generation.

## Future Improvements

* [ ] Add visual history log for past moves.
* [ ] Add end-to-end user interaction tests using Playwright.
* [ ] Implement seeded daily challenges using the deterministic RNG engine.
* [ ] Add audio effects using Web Audio API.

## Limitations

* Active game state is stored in `sessionStorage`, meaning active games clear when closing the tab unless changed to `localStorage`.
* Browser speech synthesis depends on system speech engines, which vary across platforms.

## Author

**Khadejia Viveros** · [Portfolio](#) · [LinkedIn](https://www.linkedin.com/in/khadejiaviveros/)