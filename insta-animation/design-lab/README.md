# Design lab: new visuals for Felt Sense (opened 19 Dec 2026)

A sandbox where 3 designer agents make **new graphics in our Soft Paper Cut style**. Nothing here is live.
The art director (the main session) compares the work and brings the owner a pick list. Merging into
`insta-animation/engine-lab/` happens later, only after the owner picks.

## Folders
- `engine/`: a **snapshot copy** of `engine-lab/engine` (19 Dec). Read it, import from it, **never edit it**.
  If you need a changed version of an engine function, copy it into your own folder and change the copy.
- `harness/`: shared tools (do not edit). `plate.html` + `plate.js` show one plate; `shoot.mjs` renders it; `sheet.py` makes contact sheets.
- `d1-faces/`, `d2-frames/`, `d3-objects/`: one folder per designer. Each holds `plates/`, `parts/` (reusable drawing modules), `review/` (renders), `NOTES.md`.
- `review/`: the art director's comparisons and the owner pack.

## A plate
A plate is one ES module = one composed moment, 1080x1920, a few seconds long, gently moving (calm drift, breathing, blinks).
```js
import { wall, sheet, P } from '/engine/core/paper.js';      // always absolute /engine/... or /d1-faces/... paths
export const meta = { title: 'Wren front, window', palette: 'dusk', dur: 6, times: [1.5, 4], caption: 'YOU NOTICE EVERYTHING.' };
export function draw(t) { wall(t); /* ... */ }
// optional: export function palette(t) { return warmTurn('dusk', 'amber', k) }   // a palette that changes over time
```
`meta.caption` draws a sample caption card at the reel's caption height (y ~1470) so the frame is judged with the text in place. Leave it out for a clean frame, or pass `--nocap`.

## Render (run from `design-lab/`; one render at a time per designer)
```
node harness/shoot.mjs d1-faces/plates/front_window.js check
node harness/shoot.mjs d1-faces/plates/front_window.js stills d1-faces/review          # meta.times
node harness/shoot.mjs d1-faces/plates/front_window.js stills d1-faces/review 0.5,3,5
node harness/shoot.mjs d1-faces/plates/front_window.js clip d1-faces/review/front_window.mp4 0 6
python harness/sheet.py d1-faces/review/sheet.jpg "Label=d1-faces/review/a.jpg" "Label 2=d1-faces/review/b.jpg" --cols 4
```
Live preview in a browser: serve the folder any way you like and open `/harness/plate.html?plate=/d1-faces/plates/x.js`.
Never kill chrome.exe by name (it closes the owner's browser); the shooter cleans up its own Chrome.

## What keeps repeating now (the art director's read of 19 Dec)
Looked at: `star-states-compare.jpg`, the review sheets of R02, RM01, GF03 and others, the catalog, `people.js`.
1. **One angle for every person.** `people.js` has one rig: a profile facing right, one dot eye. Every person in every reel is this cut. When two people "talk", they stand side by side as two profiles looking the same way, so nobody ever looks at anybody, and the viewer never gets a look back.
2. **No arms, no hands.** The body is one tall rounded coat sheet. People can't hold a cup, touch their chest, cover their face, reach or hug. All action is done by props floating next to them (tags, bubbles, scales). This is a big part of the "weird".
3. **Odd proportions.** A small head on a long stalk of neck over a huge coat that fills half the frame. The head floats. It reads as a chess piece more than a person.
4. **One framing.** A standing figure, waist up, centred, camera at chest height, about the same size in every shot. No top-down, no over-the-shoulder, no close-up on hands, no wide shot where she is small. Nobody sits, lies down or leans on anything.
5. **The same set dressing everywhere.** Arched window with a moon, a pendant lamp top-right, a leafy branch from a corner, a bench and hedge, a round side table with a mug and a phone, a door. The story changes; the room doesn't.
6. **Few scenes in use.** The catalog has 27 scenes, but most reels lean on portrait, cafe, circle, room and bench.
7. **Emotion lives only in the eye.** Open, closed, a tear, a tag. The body never changes shape, so every feeling looks the same at phone size.
8. **Grey palettes flatten.** In ink/dusk reels the figures melt into the wall (RM01 is almost one grey).

## The one hard rule: our style only
Free hand means freedom in **what** is drawn, never in **how** it looks. Everything goes through `sheet()` (felt/cardstock grain, soft rim, soft drop shadow tinted from the wall). See `engine/core/paper.js`, `people.js`, and `../engine-lab/MAKE-A-VIDEO.md`.
- **Material:** no flat fills, no outlines, no strokes as drawing, no digital-looking gradients (soft light spots via `softSpot` are fine). Shadows come from `sheet()`, never black.
- **Layers:** stacked paper planes with visible depth; far layers paler.
- **Colour:** one palette from `paper.js` per moment (+ earthy neutrals). **Brand red only on Wren's scarf** (and the caption key word). No other red objects. Coats a value step darker than the wall. The warm turn moves to rose/amber (`warmTurn`).
- **People:** rounded paper shapes, cream skin, soft blush, dot eyes, tiny or no mouth, no detailed nose (none, or at most a faint felt shade), no anatomy, no skin/fabric texture beyond the felt grain. Emotion from eyes, brows, head tilt, shoulders, hands, posture.
- **Wren** stays instantly recognisable: long dark hair, brand-red scarf, the small star of light in her chest.
- **Mood:** calm, soft, a little melancholic, warm. Never cute-cartoon, never anime (no big shiny eyes), never 3D-render shading, never photo-real.
- **Phone read:** it must read on a phone at arm's length. Big simple shapes, one idea per frame, the face never under the caption band (y ~1380-1560).
