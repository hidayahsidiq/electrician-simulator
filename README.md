# ⚡ Electrician Simulator

A browser-based **3D electrician training simulator** built with React Three Fiber. Learn residential wiring, distribution panels, **PLN (Indonesian) metering standards**, and fault diagnosis in an interactive first-person environment.

> Educational use — PUIL 2011 / SPLN / IEC 60364 conventions.

---

## 📑 Table of Contents

1. [Features](#-features)
2. [Requirements](#-requirements)
3. [Installation & Quick Start](#-installation--quick-start)
4. [Using the Simulator](#-using-the-simulator)
5. [Controls Reference](#-controls-reference)
6. [The Five Levels](#-the-five-levels)
7. [Components & Wiring Rules](#-components--wiring-rules)
8. [Tools & Measurement](#-tools--measurement)
9. [Money, XP, Shop & Career](#-money-xp-shop--career)
10. [Saving & Progress](#-saving--progress)
11. [Standards & Color Code](#-standards--color-code)
12. [Building for Production](#-building-for-production)
13. [Deployment](#-deployment)
14. [Project Structure](#-project-structure)
15. [Troubleshooting](#-troubleshooting)
16. [License](#-license)

---

## ✨ Features

- **3D first-person workshop** with WASD movement and pointer-lock camera
- **Component placement** on walls and floors (lamps, switches, outlets, MCBs, RCCB, meter, busbars, ground rod…)
- **Wire-by-wire wiring** — click a terminal, then click the target terminal; pick the correct conductor type (L / N / PE)
- **Live circuit simulation** — Ohm's law applied in real time, lamps light up, faults raise alerts
- **Multimeter / Clamp meter / Voltage tester** — probe wires to diagnose circuits
- **Fault-finding scenario** with open-circuit, short-circuit, ground-fault and reversed-polarity seeds
- **PLN (Indonesian) meter installation** level with the correct sequence Utility → Meter → MCB → Loads
- **Career board** with paid jobs, **shop** to buy components/cables/tools with in-game money
- **Auto-save** to IndexedDB every 15 s

---

## 🛠 Requirements

| Tool   | Version             | Notes                              |
|--------|---------------------|------------------------------------|
| Node.js | **≥ 18** (tested on 24) | https://nodejs.org/             |
| npm   | ≥ 9 (bundled)       | or pnpm/yarn                       |
| Browser | Any modern Chromium / Firefox / Safari | WebGL 2 required |

> No GPU server, no backend. Everything runs in the browser.

---

## 🚀 Installation & Quick Start

### Option A — `start.bat` (Windows, easiest)

Double-click `app/start.bat`. It will:
1. Check that `node` is installed
2. Install dependencies if `node_modules` is missing
3. Launch the dev server at **http://localhost:5173**

### Option B — Manual

```bash
cd app
npm install
npm run dev
```

Then open **http://localhost:5173** in your browser.

### Option C — PowerShell

If PowerShell blocks the `.bat` script (execution policy), run:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
cd "app"
npm run dev
```

---

## 🎮 Using the Simulator

### First time you open the app

1. **Main Menu** loads. Pick **New Game** (or load a saved one).
2. Choose **Level Select** to pick a scenario, or **Career** to accept paid jobs.
3. Click **Start** — you enter the 3D scene in **First-Person** mode.

### The 3 main HUD panels

| Panel | Location | Purpose |
|-------|----------|---------|
| **Top bar** | top | Level name, money (Rp), XP, session timer, camera switcher |
| **Job panel** | top-left under top bar | List of objectives with ✅ / ⭕ checkmarks + *Complete Level* button |
| **Component tray + Tool palette** | bottom | Click a component to start placing; click a tool to probe |
| **Measurements** | right side | Live readings from your multimeter / clamp meter / tester |

### Core gameplay loop

1. **Place components** — click an item in the bottom tray, then click on a wall/floor to place it. Press `R` to rotate the last placed item, `Esc` to cancel.
2. **Wire them** — left-click on a terminal (the small ring on a component) to start a wire, then click on the destination terminal. Pick the conductor type when prompted (L = red/brown, N = blue, PE = green-yellow).
3. **Power on** — once all required wires are in place, the simulation energizes automatically. Lamps glow, the meter increments.
4. **Complete objectives** — the **Job Panel** tracks each requirement. When all are checked, click **Complete Level** to claim your reward (Rp + XP).
5. **Diagnose** (Level 5) — use the multimeter / clamp meter / tester on wires to find hidden faults, then repair them.

### Camera modes

Switch with `Tab` or the **1st / 3rd / Free** buttons in the top-right:

- **1st person** — pointer-lock, full immersion. Click the canvas to capture the mouse.
- **3rd person** — orbit camera around the room.
- **Free** — free-flying camera for inspection (no pointer lock).

---

## ⌨️ Controls Reference

| Key / Input | Action |
|-------------|--------|
| **W A S D** | Move forward / left / back / right |
| **Mouse** | Look around (after clicking the canvas to lock pointer) |
| **E** | Interact / place selected component / probe wire |
| **R** | Rotate the last placed component |
| **Tab** | Cycle camera (1st → 3rd → Free → 1st) |
| **Esc** | Cancel placement / unlock pointer / close modal |
| **Click** on a terminal | Start or complete a wire connection |
| **Delete** | Delete the last placed component |

---

## 🎯 The Five Levels

| # | Level | Difficulty | Reward | Goal |
|---|-------|------------|--------|------|
| 1 | **Basic House Wiring** | Apprentice | Rp 250 | Install 1 lamp, 1 switch, 1 outlet. Wire them correctly and energize. |
| 2 | **Complete Room Installation** | Apprentice | Rp 600 | Wire a full room: 4 lamps, 2 switches, 4 outlets. Balance load < 16 A. |
| 3 | **Distribution Panel** | Journeyman | Rp 900 | Build a distribution board: main MCB, ≥3 branch MCBs, N+PE bars, RCCB. |
| 4 | **PLN Meter Installation** 🇮🇩 | Journeyman | Rp 1 200 | Install the kWh meter with the correct Utility → Meter → MCB → Loads sequence. Verify polarity. |
| 5 | **Fault Finding** | Master | Rp 1 500 | Diagnose and repair open circuit, short circuit, ground fault, reversed polarity. |

> Levels unlock sequentially. Completing a level also unlocks the **Career Board**, where you can take on paid jobs at higher pay.

---

## 🔌 Components & Wiring Rules

All components live in `src/data/index.ts`. Each has a `kind`, voltage/current rating, and description.

### Available components

| Kind | Name | Notes |
|------|------|-------|
| `source` | Power Source 220 V | 1-phase PLN 220 V AC 50 Hz |
| `meter` | Electric Meter (kWh) | Energy meter — increments while energized |
| `mainMcb` | Main MCB 32 A | Incomer breaker |
| `branchMcb` | Branch MCB 16 A | Branch protection |
| `rccb` | RCCB / ELCB 30 mA | Residual-current device |
| `nBar` | Neutral Bar | Neutral busbar |
| `gBar` | Ground Bar | PE busbar |
| `lamp` | Lamp 60 W | Incandescent load |
| `led` | LED Lamp 10 W | Low-power load |
| `outlet` | Socket 16 A | Wall outlet |
| `switch` | SPST Switch | Single-pole switch |
| `twoWay` | 2-Way Switch | Staircase / hallway wiring |
| `junction` | Junction Box | Splice |
| `fuse` | Fuse 10 A | Cartridge fuse |
| `ground` | Ground Rod | Earth electrode |

### Wiring rules the simulator enforces

- **Switch must interrupt the Line conductor** — L → Switch → Lamp → N
- **Outlets** need both L and N; **metal-bodied devices** also need PE
- **RCCB** sits between main MCB and branch MCBs
- **Sequence for PLN meter**: Utility Source → Meter → Main MCB → Branch MCBs → Loads
- **Polarity**: L (phase) and N (neutral) cannot be reversed at any outlet or lamp — the simulator flags `reversed` faults
- **Balance**: total load current must stay below the rating of the upstream MCB

---

## 🧰 Tools & Measurement

Tools are bought from the shop (or appear in your tool palette). Click a tool to arm it, then click a wire or terminal.

| Tool | What it does | How to read it |
|------|--------------|----------------|
| **Digital Multimeter** | Measures V, A, Ω between two points | Read V across L–N, Ω to check continuity, A in series with a load |
| **Clamp Meter** | Non-contact current on a single conductor | Clamp around one wire (L or N) — reads the current in that branch |
| **Neon Voltage Tester** | Lights up if AC voltage is present | Touch the probe to a conductor — beep/light = live |
| **Insulated Screwdriver** | Required for tightening terminals safely | Used implicitly when you place a component |
| **Wire Cutter / Stripper** | Cut and strip NYA/NYM cables | Used implicitly when wiring |

> Probing a wire during the **Fault Finding** level logs the diagnosis (open / short / ground / reversed). All four must be diagnosed and repaired to complete the level.

---

## 💰 Money, XP, Shop & Career

- **Reward** for completing a level = `level.reward` (in Rupiah)
- **XP** for completing a level = reward value (1:1)
- **Shop** (`ShopModal`) lets you spend money on:
  - Components (lamps, MCBs, RCCB, meter, bars)
  - Cables (NYM 2×1.5 mm, etc.)
  - Tools (clamp meter, neon tester)
- **Career Board** lists paid jobs (e.g. *Replace Damaged MCB — Rp 450*, *New House Full Wiring — Rp 3 500*). Jobs require a minimum unlocked level.

---

## 💾 Saving & Progress

- Progress is stored in **IndexedDB** under the store key in `src/lib/idb.ts`
- **Auto-save** every 15 s while in-game
- Manual save is triggered automatically when you complete a level
- Clear site data in DevTools to start fresh

---

## 🎨 Standards & Color Code

| Code | Conductor | Color (PUIL/IEC) | Notes |
|------|-----------|-------------------|-------|
| **L** | Phase / Line | Red, Brown or Black | Carries 220 V to the load |
| **N** | Neutral | Blue | Returns current to source |
| **PE** | Protective Earth | Green-Yellow | Safety grounding only |

- **220 V** single-phase / **380 V** three-phase
- Standards followed: **PUIL 2011** (Indonesia), **SPLN**, **IEC 60364** / NEC

---

## 📦 Building for Production

```bash
cd app
npm run build      # outputs to app/dist
npm run preview    # serve the production build locally
```

The build runs `tsc -b && vite build`. Any TypeScript errors will block the build.

---

## 🌐 Deployment

The app is a **static site**. It works on:

- **Vercel** — `vercel.json` is included
- **Netlify** — drag-drop the `app/dist` folder after `npm run build`
- **Cloudflare Pages** — point to `app/` with build command `npm run build` and output `dist`
- **GitHub Pages** — push `app/dist` to a `gh-pages` branch

No environment variables are required.

---

## 🗂 Project Structure

```
app/
├── index.html              # Vite entry HTML
├── package.json            # Dependencies & scripts
├── start.bat               # Windows quick-start launcher
├── vite.config.ts          # Vite config (alias @ → src)
├── tailwind.config.js      # Tailwind theme
├── postcss.config.js       # PostCSS pipeline
├── tsconfig*.json          # TypeScript configs (app + node)
├── vercel.json             # Vercel static-site config
└── src/
    ├── main.tsx            # React root
    ├── App.tsx             # Screen router (menu / level / game / …)
    ├── index.css           # Tailwind layers + globals
    ├── store/
    │   └── useGame.ts      # Zustand store (components, wires, money, …)
    ├── data/
    │   └── index.ts        # Components, levels, jobs, shop, PLN tiers
    ├── engine/
    │   └── circuit.ts      # Ohm's law, fault detection, simulation tick
    ├── screens/
    │   ├── MainMenu.tsx
    │   ├── LevelSelect.tsx
    │   ├── CareerBoard.tsx
    │   └── Credits.tsx
    ├── components/
    │   ├── Game.tsx        # HUD composer
    │   ├── scene/          # 3D scene (Scene, Room, Player, PlacedComp, WireMesh, CurrentFlow)
    │   └── ui/             # TopBar, Inventory, Measurements, Modals
    ├── hooks/
    │   ├── useKeyboard.ts
    │   └── usePointerLock.ts
    ├── lib/
    │   ├── format.ts
    │   └── idb.ts          # IndexedDB wrapper
    └── types/
        └── index.ts        # Shared TypeScript types
```

---

## 🩺 Troubleshooting

| Symptom | Cause | Fix |
|---------|-------|-----|
| `npm` is not recognized | Node.js not installed / not on PATH | Install from https://nodejs.org/ and reopen the terminal |
| PowerShell: *running scripts is disabled on this system* | Execution policy | Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` once, or use `cmd.exe` |
| Blank page at http://localhost:5173 | Stale build cache | Stop the dev server, delete `app/node_modules/.vite`, run `npm run dev` again |
| Port 5173 already in use | Another Vite instance running | Stop it or change `server.port` in `vite.config.ts` |
| Lamps don't light up after wiring | Open circuit or reversed polarity | Use the multimeter on each segment — check L–N at the lamp terminals |
| "Cannot find module '@/…'" | TS path alias not picked up | Restart the dev server; alias is set in both `vite.config.ts` and `tsconfig.app.json` |
| WebGL warning in the console | Old browser / GPU disabled | Update the browser or enable hardware acceleration |

---

## 📝 License

Educational use. Not a substitute for hands-on training under a licensed electrician and current **PUIL** / **SPLN** regulations.
