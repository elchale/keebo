# Keebo — a friendly typing playground

A playful Next.js app for learning to touch-type correctly, guided by **Keebo**,
a keycap mascot whose face reacts as you type. Built with Next 16 (App Router),
React 19, and TypeScript.

## The core idea

Keebo only moves you forward when you press the **correct** key. A wrong key
never lands — the centre tile wobbles, Keebo looks surprised, and you try
again. You can never practise a mistake, so every keystroke your fingers learn
is a good one.

The challenge itself is always **centred and focused**: the character you must
type next sits dead in the middle of the screen, with everything else scrolling
past it through a soft-edged window.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
```

## What's inside

| Area | Route | What it does |
|------|-------|--------------|
| **The Trail** | `/practice` | 13 colourful "stops" that teach the keyboard one finger at a time. Glowing on-screen keyboard + finger map. Clear a stop to earn a ⭐. |
| **Sprint** | `/test` | Timed bursts (15/30/60/120s) or fixed word counts. Live WPM, accuracy, and miss count. |
| **Showdown** | `/race` | Race a passage against three rival creatures with a 3·2·1 countdown. |
| **Stats** | `/progress` | Best WPM, accuracy, a recent-speed chart, 8 unlockable badges, and run history — all saved to `localStorage`. |

## How typing is scored

- **WPM** = (correct characters ÷ 5) ÷ minutes elapsed
- **Raw WPM** = all keypresses, including rejected ones
- **Accuracy** = correct keypresses ÷ total keypresses
- **Oops / misses** = wrong keys that bounced off

## Architecture

- `lib/useTyping.ts` — the engine. A global keydown listener where **only the
  correct key advances**; wrong keys raise a miss + flash. Optional countdown.
- `components/FocusStrip.tsx` — the centred character scroller (windowed render,
  measures the active tile and pins it to screen centre).
- `components/Keebo.tsx` — the SVG mascot with `idle`/`happy`/`oops`/`cheer` moods.
- `lib/keys.ts` — QWERTY layout + key→finger + shift mapping.
- `lib/lessons.ts` — cumulative Trail stops + passage generator.
- `lib/words.ts` / `lib/quotes.ts` — word bank and race passages.
- `lib/stats.ts` — `localStorage` persistence for runs and stop bests.

No backend, no database — everything runs in the browser.
