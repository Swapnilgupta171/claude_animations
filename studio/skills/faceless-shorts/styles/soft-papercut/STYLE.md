# Soft Paper Cut (`soft-papercut`): gentle felt-paper shorts, 9:16

A calm, handcrafted world built from soft felt and matte cardstock. One warm hue family fills the frame (wall, leaves, scarf); a faceless-simple girl in profile sits at its centre, framed by swaying leaf branches; soft drop shadows give the layers depth. It should feel **cozy, dreamy and heartwarming**: a quiet moment in a paper world, never loud.

Example to study and copy: `example/` (*Why Your Cheeks Turn Red in the Cold*, 35 s, voice `af_heart`, 7 shots). Style sheet: `style-sheet.png` (drawn by the style's own code: `node tools/style_sheet.mjs` in `example/`).

Best for: gentle science ("why does your body…"), feelings and self-care, cozy seasonal facts, quiet psychology, short poems and affirmations, bedtime-calm storytime. Not for: horror, hype, fast listicles, true crime (use another style).

---

## 1. The look: non-negotiables

1. **Everything is a cut sheet.** Every shape goes through `sheet()` (paper.js): soft drop shadow → flat fill → felt grain → a lit rim top-left and a shaded rim bottom-right. No flat vector fills, **no outlines**, no gradients on shapes (the only soft colour is the dyed blush/glow `softSpot`).
2. **Felt texture everywhere.** Wall, leaves, coat and scarf carry the heavy `felt` grain; skin and the caption tag carry the finer `paper` tooth. Grain belongs to the sheet (it moves with it), never a screen overlay.
3. **One soft key light, top-left.** Shadows fall down-right, and get longer, softer and a little darker the closer the sheet is (`shadowFor(z)`: dx = 2+9z, dy = 3+13z, blur = 6+26z). Shadow colour is a deep version of the wall (`P.shadow`), never black.
4. **Analogous palette.** One hue family in 4–5 values for wall, leaves and scarf + the earthy neutrals (coat, hair) + one cream (skin, disc, caption tag). Nothing outside it: no green leaves in the red palette, no neon, no pure white, no pure black.
5. **Depth = value + softness, not blur.** Back layers are lighter and faded toward the wall (`fade` 0.3–0.4) with short shadows; front leaves are the darkest, biggest and sharpest with the longest shadows.
6. **The subject is centred and framed.** Character in the middle third; branches enter from the edges and overlap the coat and hair, **never the face**. Face zone stays clear.
7. **Simple, faceless-ish character.** Profile only, facing right: dot eye (or closed lash curve), tiny brow, blush circle, small nose and lips. No mouth expressions, no front view, no hands unless needed.
8. **Leaves are folded felt.** Pointed oval leaves with a scored centre vein: one half lit, one half shaded, 2–3 faint side veins. Smaller toward the branch tip.
9. **Calm motion.** Everything drifts; nothing snaps. ≥ 40% of each shot is near-still (only sway, breathing, dust).

## 2. Format

- **1080×1920, 30 fps**, smooth (not stepped) motion.
- **Length 25–45 s.** A new picture every 2–4 s (slower than other styles). One shot can carry two lines when the picture keeps changing inside it.
- **Captions** in the band y 1250–1550 (default `CAPLOOK.y` 1470; shots can pass `capY`).
- **Music:** `"music": "felt"` in `script.json` (felt piano + music box, F major, 66 bpm), ducked under the voice.
- **Voices that fit:** `af_heart` (default here), `af_nicole`, `bf_emma`, `bm_fable`. `speed` 0.92–0.98.

## 3. Palettes (pick ONE per short: `"palette"` in `script.json`, or `?palette=` in the URL)

| Token | red (default) | plum | olive | dusk |
|---|---|---|---|---|
| `wall` / `wallDeep` | `#C94C50` / `#A52F38` | `#8F4E8E` / `#6C3470` | `#8A8A45` / `#6B6C31` | `#3F6AA3` / `#2C4E84` |
| `leaf[0..3]` dark→light | `#A52F38 #C94C50 #E47769 #F2A18A` | `#5E2D66 #844690 #B477B4 #D9A6CF` | `#55602A #7A8636 #A3A957 #CBCB8C` | `#22407A #3A62A6 #6E92CE #AFC5E8` |
| `leafFront` | `#8E2630` | `#4E2356` | `#454F22` | `#1C3466` |
| `cream` / `skin` / `blush` | `#F6D9C5` / `#F4D3BE` / `#E47769` | `#F4DDE6` / `#F2D5CF` / `#D67A9A` | `#F1E7C8` / `#F2D8BE` / `#D98A6A` | `#E6EEF8` / `#F2D8C8` / `#E08A8E` |
| `hair` / `coat` / `earth` | `#4B3431` / `#554B3E` / `#B7A18B` | `#3E2C36` / `#4E4552` / `#A8939F` | `#45362A` / `#5B4E3C` / `#B7A18B` | `#2C2A3A` / `#3E4A58` / `#9AA6B8` |
| `scarf` / `scarfDark` | `#C73E40` / `#A52F38` | `#B04C8E` / `#86386E` | `#A4A23C` / `#7E7D2C` | `#3D65AA` / `#2C4E84` |

Match palette to mood: red = warm, cozy, love, winter; plum = dreamy, night thoughts; olive = nature, growth, calm; dusk = sleep, sadness, quiet. A new palette keeps the same structure (one hue in 4–5 values, earthy neutrals, a cream) and goes in `PALETTES` in `src/core/paper.js`.

## 4. The layer stack (back → front)

| # | Layer | Kit call | `z` | Notes |
|---|---|---|---|---|
| 1 | Wall | `wall(t)` | 0 | plain felt + soft top-left light + vignette |
| 2 | Disc + birds | `disc(x,y,r)`, `birds(x,y,n,t)` | 0.12–0.15 | sun or moon, always cream; 3–5 birds max |
| 3 | Background foliage | `foliageBand(y, {color, r, shift, z})` | 0.2–0.35 | rolling clump bands, lightest at the back |
| 4 | Mid leaves (soft) | `branch({…, fade: 0.3, z: 0.3})` | 0.3 | behind the character, faded toward the wall |
| 5 | Character | `girl(x, y, s, t, pose)` | 0.45–0.65 | hair back → coat → neck → scarf tail → head → hair → scarf wraps |
| 6 | Front leaves (sharp) | `branch({…, z: 0.85–0.95})` | 0.85–0.95 | darkest, biggest; from the frame edges |
| 7 | Particles | `fallingLeaves(t, {n, wind})`, `dust(t)` | 0.7–0.8 | a few, slow; more only on a wind beat |
| 8 | Caption tag | `drawCaption` (captions.js) | 0.85 | cream felt tag, one underlined word |

## 5. Engine & kit map (`example/src/`)

| File | What it holds |
|---|---|
| `core/paper.js` | `PALETTES`, `P`, `setPalette(name)`, `initPaper()` (felt + paper grain tiles), **`sheet(path, fill, {z, tex, grain, seed, rim, noShadow, shadowScale, alpha})`**, `shadowFor(z)`, `wall(t)`, `softSpot(x,y,r,color,a)`, path helpers `ribbon(pts, width)`, `closedSmooth(pts)`, `circlePath`, colour helpers `mix`, `shade` |
| `core/kit.js` | `leafPath`, `leaf(x,y,ang,L,w,{z,color,seed,fade})`, `branch(spec, t)`, `disc`, `birds`, `foliageBand`, **`girl(x,y,s,t,pose)`**, `blinkAt(t)`, `fallingLeaves`, `dust`, `skinCutaway(cx,cy,R,t,{open,heat,cells})`, `heart`, `frost` |
| `shots.js` | the three reusable compositions **`portrait(t, o)`**, **`wide(t, o)`**, **`cutaway(t, o)`** + the example's timeline in `buildShots()` |
| `main.js` | player, camera float, transitions (`leaves`, `iris`, `soft`), `window.OP` capture API |
| `core/captions.js` | caption chunks (from `caps`) and the felt-tag look (`CAPLOOK`) |
| `sheet.js` + `sheet.html` + `tools/style_sheet.mjs` | the style sheet |
| `tools/mix.py` | voice + `felt` score + cues: `rustle`, `chime`, `swish`, `whoosh`, `tap`, `snip`, `heartbeat`, `thud`, `gong` |

**`girl` pose:** `{ blink 0..1, closed bool, smile 0..1, blush 0..1.6, flow 0..2 (wind in hair and scarf), tilt (rad, + looks up), breathe 0..1, z }`. Origin = where the jaw meets the neck; at `s = 1` the head is ~290 px tall. Portrait: `s ≈ 1.15–1.25` at (610, 820). Wide: `s ≈ 0.6–0.75`, with a foliage band drawn after her so she sits *in* the landscape.

**`branch` spec:** `{ x, y, ang, len, leaves, leafL, leafW, bend, sway, gust, thick, seed, z, fade, colors }`. The base sits off-frame; `sway` 0.02–0.04 rad; `gust` adds a lean on wind beats. Use a different `seed` per branch.

**New components** go in `kit.js`, built only from `sheet()` and the path helpers, in the palette tokens. Examples worth adding when a topic needs them: a felt mug with steam ribbons, a paper house with lit windows, a cat silhouette, raindrops, a book, a cut-paper sun with rays.

### 5b. Cast & intuition kit (`core/people.js`, `core/intuition.js`; overview in `kit-sheet.png`)

Rendered with `node tools/style_sheet.mjs kitsheet.html ../kit-sheet.png`. Use it for feelings, intuition, empathy and self-care shorts (example: `D:\cluade-animations\you-just-know`).

**Cast:** `person(x, y, s, t, { preset, ...pose })`. Presets: `girl`, `bob`, `woman` (bun), `man`, `boy`, `bearded`, `child` (big head, beanie), `elder` (light bun, glasses), `figure` (muted background person).
- `man` / `boy` / `bearded` follow the felt-character reference: layered leaf-shaped felt hair tufts (`hair: 'tufts'`), a soft round face, a small felt `mustache` (man), and a collared button `shirt` in a light palette value with a cream collar. `boy` is `young` (bigger head, shorter body). `bearded` adds a felt beard.
- Pose fields: `sad 0..1` (brow lifts at the front end), `tear 0..1` (a drop slides down the cheek), `closed` + `smile`, `tilt`, `flow`, `facing: -1` (mirror), `muted 0..1` (fade toward the wall), `phase` (offsets the blink and breathing so a crowd doesn't move in sync).
- Look fields: `hair` (`long`, `bob`, `bun`, `short`, `tufts`), `tuft`, `hairColor`, `mustache`, `beard`, `glasses`, `beanie`, `collar`, `shirt`, `collarColor`, `scarf`, `scarfColor`, `coat`, `jaw`, `nose`, `browW`, `headK`, `bodyK`, `broad`, `child`, `young`, `elder`.
- Colours are palette tokens (`'coat'`, `'leaf2'`, `'earth'` or a function of `P`), so people re-dye with the palette.

**Symbols:**

| Call | Meaning |
|---|---|
| `thread(a, b, t, { sag, tangle, progress, glow })` | The feeling that travels between two people. Calm when untangled, knotted (`tangle`) for overwhelm, drawn on with `progress`. |
| `innerLight(x, y, r, t, k)` | Her intuition, as a cream felt star in the chest |
| `moodCloud(x, y, s, t, { heavy, rain, light })` | Someone's mood. It can follow a person home; `light` eases and lifts it. |
| `boundaryRing(x, y, r, t, k, { warm })` | A gentle boundary: a halo behind her, not a wall |
| `moth(x, y, s, t)` | A sign, a quiet knowing |
| `insetWindow(cx, cy, R, t, fn, { open })` | A round window into an inner world or a detail (a cue close-up). It iris-opens with `open`. |

**Props:** `windowFrame`, `lamp`, `table`, `mug`, `phone` (face down / up), `books`, `plant`, `chair`, `floor`.

**Sets (backgrounds only):** `cafeSet({ wx, wy, shelf, lamp })`, `librarySet`, `classroomSet`, `bedroomSet`.

**Palette turn:** `setPalette(lerpPalette('dusk', 'red', k))` inside a shot's draw, with `k` ramped over the resolution lines. Pain lives in dusk/plum and the warm ending in red. Captions follow the palette automatically.

**Grammar for these shorts:**
1. Open on a recognisable everyday scene (café, class, library) where she notices someone.
2. Show the cues in `insetWindow`s on their words.
3. Show the cost: `moodCloud` following her home, `thread` tangling.
4. Reframe (research or meaning).
5. Boundary halo plus the palette turning warm.
6. Close on the warm version of the opening scene, which loops.

Frame claims as lived experience or "psychologists think…", never as proven supernatural fact.

## 6. Motion language

| Motion | Spec |
|---|---|
| Leaf sway | branch rotates from its base, two sines (0.55–0.8 Hz and 1.3–1.7 Hz), each leaf flutters ±0.07 rad |
| Hair & scarf flow | `flow` 0.5 idle, 1.0–2.0 on a wind beat; back hair edge and scarf tail wave, tips move most |
| Character | breathing 4.2 s (shoulders 2–3 px), blink every ~4.3 s, head drifts ±0.012 rad; `tilt` 0.05–0.12 to look up on hopeful lines |
| Blush | `blush` ramps over 0.6–1 s on its word (`eo`), never pops |
| Particles | 3–6 falling leaves idle, 8–12 on a gust; dust only on warm/glow beats |
| Camera | slow push or drift, 3–8% per shot (`keyframeCamera`, zoom ≥ 1), plus the built-in float (±3 px); close-ups go to zoom 1.6–1.8 on the face |
| Easing | `eio` for camera, `eo` for reveals, `eob` only for small "settling" pops (a window opening, a caption tag) |

## 7. Transitions (carry, never flashy)

- **Leaf sweep** (`transitionIn: { type: 'leaves', dur: 0.8 }`): a dense dark branch crosses the lens; the cut happens behind its leaves. Use for scene/location changes. + `swish` cue.
- **Iris window** (`{ type: 'iris', cx, cy, dur: 0.75 }`): the next shot grows in a round window from a meaningful point: the blush on the cheek, the disc, a lit window. + `whoosh` cue.
- **Hard cut** (no `transitionIn`): for a closer or wider framing of the same world.
- `soft` dissolve exists but ghosts two compositions on top of each other: only between two shots with the **same** composition and camera.

## 8. Sound

Quiet, close and soft. Music `felt` (ducked under voice). Cues: `rustle` on wind and leaf gusts, `chime` on a warm reveal (max 3 per short), `swish` on leaf sweeps, `whoosh` (soft) on iris, `tap` or `snip` on a small physical action, `heartbeat` for body/feeling beats. No booms, risers or glitches.

## 9. Captions

Cream felt tag (`P.card`) with a hand-cut wobbly edge and a soft shadow, text `P.text` in Fraunces 700 ~70 px, uppercase, 1–3 words per chunk. **One highlighted word per line** (the `*` word in `caps`): `P.textHi` with a small blush-coloured paper strip under it. Chunks without a `*` word have no highlight (that's intended in this style). The tag pops in with `eob` (0.26 s), slightly rotated, never fades.

## 10. Shot anatomy (how a short is built)

1. **Hook:** the signature `portrait` and one visible change on the hook word (blush, wind, eyes open/close, a leaf falls in front).
2. **Context:** `wide` (disc, birds, bands, the girl small among them) or a new prop composition.
3. **Explain:** `cutaway` window (or a prop close-up) for the mechanism: a few cut-paper parts that change on their words (vessels squeeze/open, cells flow, a heart beats).
4. **Return:** back to her, close on the face, the change now stronger.
5. **End:** a calm `wide` or portrait with closed eyes and a small smile, settling into a still hold; the last line loops to the hook.

## 11. QA (on top of SKILL.md §4)

- [ ] Every shape is a sheet: shadows down-right, felt grain visible, no outlines, no flat vector fills.
- [ ] Only palette colours; the cream appears only on skin, disc, frost and the caption tag.
- [ ] Face zone clear in every portrait frame: no branch or particle crosses the eye, nose or mouth.
- [ ] Back layers lighter/faded, front leaves darkest and largest; grayscale squint shows 4+ separate depths.
- [ ] Motion is calm: no shake, no snap, ≥ 40% near-still time per shot; blink and breathing alive.
- [ ] No `soft` dissolve between different compositions (look for double exposures on the contact sheet).
- [ ] Captions inside y 1250–1550, readable on the tag, one highlight per line.
- [ ] Deterministic: only `rnd(i)` and functions of `t` (no `Math.random`, no `Date.now`).

## 12. Pitfalls

- **Outlines/strokes on shapes** turn it into flat vector art. Edges come only from the rims and shadows.
- **Black shadows** kill the warmth: always `shadowRGBA` from the palette.
- **Too many leaves on the face**: re-route branches (lower `ang`, shorter `len`) rather than shrinking leaves.
- **Grain too strong** looks like noise/dirt: keep `grain` 0.5–0.9; the tiles are 512 px and seamless, don't scale them up.
- **Fast cuts and big moves** break the mood: if a line is short, hold the shot across two lines.
- **Off-palette story colours** (a green leaf in the red palette): pick a topic and props that live inside one hue family, or switch palette.
