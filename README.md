# Cat Cup Shuffle — Auto-Play Video Mode

A **hands-free** shell game built for **YouTube Shorts screen recording** (9:16). One click starts an endless auto-play loop — no interaction needed.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) → click **Start Video Sequence** → screen record.

## Auto-Play Flow

1. **Reveal (2s)** — Neon orange ball shown under a red inverted cup
2. **Shuffle (5–8s)** — Cups swap with spring animations + click sounds
3. **Countdown (5s)** — Numbered cups + giant **"WHERE IS THE BALL? Comment below! 👇"** headline + tick-tock tension
4. **Auto-Reveal (3s)** — Winning cup lifts, victory sound, cat celebrates
5. **Level Up (2s)** — Transitions to next difficulty, loops forever

## Infinite 3-Stage Cycle

**Easy → Medium → Hard → Easy → …** (never stops)

| Stage  | Cups | Shuffles   | Speed  |
|--------|------|------------|--------|
| Easy   | 3    | 4–6 (rand) | Slow   |
| Medium | 3    | 6–9 (rand) | Medium |
| Hard   | 4    | 8–12 (rand)| Fast   |

Every round generates a **unique shuffle plan** — randomized swap paths, per-move speeds, spring physics, and pauses. Recent patterns are tracked so cycles never feel repetitive.

## Features

- **Single start button** — hides all controls for clean recording
- **Dealer cat** — sits behind table with paws on the edge, reacts to shuffle/reveal
- **Red inverted cups** + **neon orange ball** for max contrast
- **Web Audio API** — shuffle, lift, tick-tock, victory sounds
- **Framer Motion** — glitch-free spring swaps at high speed
