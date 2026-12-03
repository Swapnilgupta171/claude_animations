# Soft Paper Cut — Style Prompt

> A gentle, handcrafted world built from soft felt and matte cardstock (柔软纸雕): one warm hue family fills the frame, a simple character in profile sits at its centre framed by swaying leaf branches, and soft drop shadows between the sheets give it depth. Calm, dreamy, cozy, heartwarming: a quiet moment in a paper world.
> References (grammar only): contemporary felt and paper-cut editorial illustration (layered sheets, scored leaves, monochrome-warm palettes), stop-frame felt animation (soft grain, slow drift), picture-book profile portraits. Take the layering, the restraint and the warmth; never copy a specific artist's character, composition or palette.

## 1. Essence, and what it is not

Every frame reads in one glance as **soft sheets of felt and paper stacked on a textured wall**:

1. **One hue family.** Wall, leaves and scarf are 4–5 values of the same hue; the character's coat and hair are earthy neutrals; one cream (skin, sun/moon disc, caption tag) is the brightest thing on screen.
2. **Soft cut sheets.** Every shape is a flat cut sheet with felt grain, a light rim on the key side, a soft shadow on the other. No outlines anywhere.
3. **Centred, framed subject.** A simple faceless-ish character in profile (dot eye or closed lash curve, blush circle, tiny nose) sits in the middle third; leaf branches enter from the frame edges and overlap the body, never the face.
4. **Depth by value and softness.** Back layers are lighter and faded toward the wall with short shadows; front leaves are darkest, biggest and sharpest with long shadows.
5. **Calm drift.** Leaves sway from the stem, hair and scarf flow, the character breathes and blinks; nothing snaps.

Not **Moonlit Papercut Diorama** (that is a night shadow-box: cool ground, one warm light through punched holes, a tiny figure in vast scenery; here the world is warm and monochrome and the character is close and large). Not **Red Paper-cut** (symmetrical folded window-flower cuts in one red on white; here sheets are soft felt in several values with shadows). Not **Paper Pop-up Book** (folding 3D mechanics; here everything stays flat and parallel to the wall). Not flat vector illustration (no strokes, no flat fills without grain and shadow).

## 2. Materials & rendering

- **Canvas2D sheets.** Each shape is a `Path2D` drawn through one function, `sheet(path, fill, {z, tex, grain, rim})`: drop shadow → flat fill → grain clipped to the shape → lit rim (translate +d, stroke inside the clip) and shaded rim (translate −d). The grain is anchored to the sheet (it moves and scales with it), never a screen overlay.
- **Two grain tiles, generated once, seamless (512 px):** heavy *felt* (white noise + multi-scale periodic value noise + fibre pills and short fibres) for wall, leaves, coat, scarf; fine *paper* tooth for skin and caption tags. Each is split into a darkening tile and a lightening tile so grain works on any hue without blend modes.
- **One soft key light, top-left.** Shadows fall down-right, offset and blur scale with depth z (0 = wall, 1 = closest): `dx = 2 + 9z`, `dy = 3 + 13z`, `blur = 6 + 26z`, alpha `0.26 + 0.24z`. Shadow colour is a deep version of the wall, never black.
- **Leaves are folded felt:** pointed ovals (two Béziers, slightly asymmetric), the half below the vein in shade, a scored vein (a light crease line beside a dark one), 2–3 faint side veins. Smaller toward the branch tip.
- **Dye, not light:** the only soft colour is `softSpot` (a radial dye) for blush on the cheek and a warm glow on the wall. No lens effects, no bloom.
- **Far layers fade toward the wall colour** (`mix(colour, wall, 0.3–0.4)`) instead of blurring.

## 3. Colour logic

- **One hue family in 4–5 values** for wall, leaves, foliage bands and the scarf; **earthy neutrals** (olive-charcoal, warm brown, sand) for coat and hair; **one cream** for skin, the disc, frost and caption tags. Nothing else.
- **Value order:** wall mid; background foliage lighter than the wall; mid leaves faded; front leaves the darkest values of the family. The cream is always the lightest; the hair is always the darkest mass.
- **The blush** is a mid value of the family, dyed softly, and is the emotional accent: it may grow, never flash.
- **Variations swap the hue, never the structure:** red (warm, love, winter), plum (dreamy, night thoughts), olive (nature, calm), dusk blue (sleep, quiet). Example red: wall `#C94C50`, leaves `#A52F38 #C94C50 #E47769 #F2A18A`, cream `#F6D9C5`, coat `#554B3E`, hair `#4B3431`, earth `#B7A18B`.
- Never: green leaves in a red film, pure white, pure black, neon, a second hue family as decoration.

## 4. Type & subtitles

- **Text lives on paper:** subtitles and titles sit on a cream felt tag with a hand-cut wobbly edge and a soft shadow, slightly rotated, popping in with a small settle (`eob`, ~0.25 s); they never fade.
- **Type:** a soft serif (Fraunces 700, OFL) for words on tags, ~60–72 px at 1080 wide; Instrument Serif (OFL) for small notes. Chinese: Noto Serif SC (OFL), same tag.
- **One highlighted word per line**: in the deep accent value, on a small blush-coloured paper strip under the word.
- **Bilingual subtitles** (library demos): one Chinese line above one English line on the same tag, never wrapped.
- Tags stay in the lower band (vertical: y 1250–1550 at 1080×1920), over the coat or foliage, never over the face.
- Reading hold ≥ max(1.8 s, speech + 0.6 s).

## 5. Motion quality

- **Smooth 30 fps**, slow sine drift; nothing stepped, nothing snaps. ≥ 40% of each shot is near-still (only sway, breathing, dust).
- **Leaves sway from the stem base** (0.02–0.04 rad, two sines at ~0.6 Hz and ~1.5 Hz), each leaf flutters ±0.07 rad. A wind beat adds a `gust` lean and more falling leaves.
- **Character:** breathing ~4.2 s (shoulders 2–3 px), blink every ~4.3 s, the head drifts ±0.012 rad; hair edge and scarf tail wave with `flow`, the tips moving most. A hopeful line lifts the head a few degrees.
- **Changes ramp:** blush, glow, a window opening use `eo` over 0.6–1 s; `eob` only for small settles (a caption tag, a valve opening).
- **Particles:** 3–6 falling leaves idle, 8–12 on a gust; felt dust only on warm beats.
- **Never moves:** the wall, the light direction, the disc (except for a slow rise/set).

## 6. Camera grammar

A lens resting in front of a felt wall: slow, close, breathing (a ±3 px float).

| Move | What it expresses | Can serve |
|---|---|---|
| Slow push toward the face | attention turning inward | a feeling; a realisation; a question to the viewer |
| Lateral drift over foliage bands (parallax) | time passing, a journey | seasons; walking home; a list of small moments |
| Close-up on the cheek or the eye (zoom 1.6–1.8) | intimacy | a body reaction; a tear; a smile |
| Locked wide with falling leaves | stillness, acceptance | an ending; a pause; letting go |
| Window into the wall (cutaway) | looking inside something | how the body works; what a feeling is made of; how a plant drinks |

Framing: the subject in the middle third, branches from the edges, the face zone always clear. Transitions: **leaf sweep** (a dark branch crosses the lens and the cut happens behind its leaves), **iris window** grown from a meaningful point (the blush, the disc, a lit window), plain hard cut to a closer/wider framing of the same world. A dissolve only between two framings of the same composition (otherwise it ghosts). No whip pans, no shake, no flashes.

## 7. Sound palette

- **Instruments:** felt piano, music box, soft celesta, a low warm pad; major or Lydian colour, slow (60–72 bpm feel), rolled chords, no drums.
- **Foley of the matter:** dry leaves brushing (`rustle`), soft paper slides (`swish`), small felt taps (`tap`), a felt-wrapped bell (`chime`, at most three per film), a soft air `whoosh` on iris windows, a muffled `heartbeat` for body or feeling beats.
- **Silence:** a held breath with only room tone and one rustle is allowed and good.
- **Mix:** voice close and warm, music ducked 8–10 dB under it, master −14 LUFS, −1 dBFS peak. No risers, booms or glitches.

## 8. Native moves

- **Blush bloom.** The cheek's dyed blush grows softly on a word. *Fits content like:* embarrassment; love; cold air; a compliment; shy courage.
- **Wind through the world.** A gust: branches lean, hair and scarf stream, leaves fall in a flurry, then everything settles. *Fits content like:* change arriving; a memory passing; autumn; letting go.
- **Window in the wall.** A round felt-rimmed window opens (iris) into a cutaway built from stacked strata and ribbons that change on their words. *Fits content like:* how skin keeps warm; what happens in the gut when nervous; how a seed sprouts; how tears form.
- **Leaf sweep.** A dark foreground branch crosses the lens; the next place is behind it. *Fits content like:* a new season; a new chapter; going outside.
- **Eyes close, small smile.** The dot eye becomes a lash curve, the head lifts slightly, the world goes still. *Fits content like:* acceptance; rest; gratitude; the last line.
- **Palette turn.** The same world re-dyed in another hue family (red → dusk) across a leaf sweep. *Fits content like:* day to night; warmth to sadness; summer to winter.

## 9. Pitfalls of the medium

- **Outlines and strokes** on shapes turn it into flat vector art: edges come only from rims and shadows.
- **Black or grey shadows** kill the warmth: shadows are a deep version of the wall.
- **Branches over the face** destroy the portrait: re-route them (lower angle, shorter length), don't shrink the leaves.
- **Grain as a screen overlay** swims when the camera moves: grain is clipped to each sheet.
- **Grain too strong** reads as dirt: keep it soft (amount 0.5–0.9) and seamless.
- **Off-family colours** for story props (a green leaf, a blue cup in the red world): choose props inside the family or change palette.
- **Fast cutting and big moves** break the mood: hold a picture across two lines rather than cutting on every phrase.
- **Dissolves between different compositions** produce double exposures: use a leaf sweep or a hard cut instead.

## 10. Engine

In `demo/src/`:
- `core/paper.js`: `PALETTES` (red, plum, olive, dusk), `setPalette`, `initPaper()` (grain tiles), **`sheet(path, fill, {z, tex, grain, seed, rim, noShadow, shadowScale, alpha})`**, `shadowFor(z)`, `wall(t)`, `softSpot(x, y, r, colour, a)`, path helpers `ribbon(pts, width)`, `closedSmooth(pts)`, `circlePath`, colour helpers `mix`, `shade`.
- `core/kit.js`: `leaf(x, y, ang, L, w, {z, colour, seed, fade})`, `branch({x, y, ang, len, leaves, leafL, leafW, bend, sway, gust, seed, z, fade, colors}, t)`, `disc`, `birds`, `foliageBand(y, {colour, r, shift, z})`, **`girl(x, y, s, t, {blink, closed, smile, blush, flow, tilt, breathe})`**, `fallingLeaves`, `dust`, `skinCutaway(cx, cy, R, t, {open, heat, cells})`, `heart`, `frost`.
- `core/people.js`: **`person(x, y, s, t, { preset, ...pose })`**, one profile rig with presets `girl`, `bob`, `woman`, `man`, `boy`, `bearded`, `child`, `elder`, `figure`. The men and boy use layered felt-tuft hair, a small felt mustache and a collared button shirt. Poses include `sad`, `tear`, `closed`/`smile`, `facing: -1` and `muted`; colours are palette tokens. `girl()` is the `girl` preset.
- `core/intuition.js`: feeling symbols (`thread`, `innerLight`, `moodCloud`, `boundaryRing`, `moth`, `insetWindow`), props (`windowFrame`, `lamp`, `table`, `mug`, `phone`, `books`, `plant`, `chair`, `floor`) and sets (`cafeSet`, `librarySet`, `classroomSet`, `bedroomSet`). `kitsheet.js` draws them all ([`kit-sheet.png`](kit-sheet.png)). `paper.js` `lerpPalette(a, b, k)` drives the palette turn.
- `shots.js`: three compositions, `portrait(t, o)`, `wide(t, o)`, `cutaway(t, o)`, and the demo timeline.
- `main.js`: player, camera float, transitions (`leaves`, `iris`, `soft`); `sheet.js` draws the style sheet.

Minimal example (a mug of tea on a felt wall, not in the demo):
```js
import { wall, P, softSpot } from './core/kit.js';
import { sheet, closedSmooth, ribbon } from './core/paper.js';
wall(t);
sheet(closedSmooth([[400, 1000], [680, 1000], [660, 1300], [420, 1300]]), P.cream, { z: 0.5, seed: 1 });        // mug
sheet(ribbon([[680, 1060], [760, 1100], [740, 1200], [665, 1230]], 26), P.cream, { z: 0.5, seed: 2 });           // handle
for (let k = 0; k < 3; k++) {                                                                                     // steam
  const pts = [...Array(8)].map((_, i) => [470 + k * 70 + Math.sin(t * 1.2 + i * 0.8 + k) * 18, 960 - i * 40]);
  sheet(ribbon(pts, (u) => 18 * (1 - u)), P.leaf[3], { z: 0.3, seed: 10 + k, alpha: 0.85 });
}
softSpot(540, 1150, 260, P.blush, 0.25);
```

## 11. Variation space

You decide the topic's world: the character's journey or stillness, the props (all built from sheets in the family), the palette within the colour logic, how often the window cutaway is used, the opening and the ending. The character can change (a boy, an old woman, a cat) as long as it stays simple, in profile and faceless-ish.

Three structures:
- **One portrait, many weathers:** the same framing held through the film while wind, light and palette change around the character.
- **Outside → inside → outside:** a wide world, a window into how something works, back to the character changed by it.
- **A small walk:** lateral drift through foliage bands from one place to another, one small discovery per band.

Three openings:
- The wall alone; sheets slide in one by one (back to front) and settle with soft taps.
- A single leaf falls across an empty felt wall and lands on the character's shoulder as she appears.
- Extreme close-up of the closed eye; it opens, and the camera drifts back to the full portrait.

Three endings:
- The character closes her eyes and smiles; leaves keep falling in a still frame.
- A leaf sweep that never reveals a new place: the wall goes plain and the cream disc rises.
- The palette turns (red to dusk) and the disc becomes the moon.

---

How our demo was made (story, shots, score, end card, build): [DEMO.md](DEMO.md). Read it after your treatment exists.
