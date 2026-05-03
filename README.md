# SERAPHAE
*A letter, in thirteen chapters.*

---

## What this is

A multi-chapter interactive React website. Each chapter has:
- Its own song playing in the background (crossfading between chapters)
- Its own visual aesthetic
- Smooth cinematic transitions between pages

**Chapter 1 ("Seraphae" — title card)** is fully built. The other 12 are placeholders waiting for you to describe each one.

---

## How to run it locally

```bash
npm install
npm run dev
```

Then open `http://localhost:5173` in your browser.

---

## How to build for deployment

```bash
npm run build
```

This produces a `dist/` folder. Drag that folder onto **netlify.com/drop** to publish in 30 seconds (same as you did with the previous project).

---

## Controls

- **← →** arrow keys or Page Up/Down — previous / next chapter
- **Space** — pause / resume
- **M** — mute / unmute
- **STAY** button (top right) — pauses auto-advance so you can sit with a chapter
- **NEXT / PREV** buttons (bottom center) — manual navigation
- Each chapter auto-advances when its song ends

---

## Chapter 1 — how to use it

1. Click **ENTER** on the gate (this unlocks audio in the browser)
2. The screen is dark. Move your mouse — it becomes a lantern.
3. Explore the Swedish village by carrying the lantern around. Hover over different parts of the map to discover whispered fragments.
4. Hidden somewhere on the path leading toward the lake is a **frozen footprint**. Find it. Linger on it for ~2 seconds.
5. The world dissolves into snow, and **SERAPHAE** rises.
6. Click **BEGIN →** to move to chapter 2.

---

## What's left to build

Chapters 2–13 are placeholders. Describe each one to me:
- What you want to say / show
- The visual mood (you've already chosen the song for each)
- Any specific interaction you want her to do

I'll build them one at a time.

---

## File structure

```
seraphae/
├── src/
│   ├── App.jsx                       # main state machine
│   ├── chapters.js                   # chapter config + audio URLs
│   ├── chapters/
│   │   ├── ChapterTitle.jsx          # ★ Chapter 1 (Seraphae title card)
│   │   └── ChapterPlaceholder.jsx    # placeholder for 2-13
│   ├── components/
│   │   ├── EntranceGate.jsx          # the "ENTER" gate
│   │   └── NavOverlay.jsx            # top/bottom UI controls
│   ├── hooks/
│   │   ├── useAudioManager.js        # audio crossfade logic
│   │   └── useKeyboardNav.js         # keyboard shortcuts
│   ├── index.css                     # global styles
│   └── main.jsx                      # entry point
├── index.html
├── package.json
├── vite.config.js
├── tailwind.config.js
└── postcss.config.js
```

---

## Audio note

The Dropbox URLs are auto-converted from `dl=0` to `raw=1` so they stream directly. If Dropbox ever throttles, we can move the files to a CDN.
