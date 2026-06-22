# ⚡ Electrician Simulator

A modern browser-based 3D electrician training simulator. Learn residential wiring, distribution panels, PLN (Indonesian) metering standards, and fault diagnosis.

## Tech Stack

- **Vite 5** + **React 19** + **TypeScript**
- **Tailwind CSS 3**
- **React Three Fiber** + **drei** (Three.js)
- **Zustand** (state)
- **Framer Motion** (animations)
- **Lucide React** (icons)

## Quick Start

```bash
npm install
npm run dev
```

Open http://localhost:5173

## Build

```bash
npm run build
npm run preview
```

## Controls

- **WASD** — move
- **Mouse** — look (click the canvas to lock the pointer)
- **E** — interact / place component / probe wire
- **R** — rotate the last placed component
- **Tab** — cycle camera (1st / 3rd / Free)
- **Esc** — cancel / unlock pointer
- **Click** on terminal — start / complete a wire connection

## Levels

1. Basic House Wiring (Apprentice)
2. Complete Room Installation (Apprentice)
3. Distribution Panel (Journeyman)
4. PLN Meter Installation (Journeyman) 🇮🇩
5. Fault Finding (Master)

## Standards

- PUIL 2011 (Indonesia), SPLN
- IEC 60364 / NEC
- Wire colors: L = Red/Brown/Black, N = Blue, PE = Green-Yellow
- 220V single-phase / 380V three-phase

## Deployment

Static site — works on **Vercel**, **Netlify**, **Cloudflare Pages**.

## License

Educational use.
