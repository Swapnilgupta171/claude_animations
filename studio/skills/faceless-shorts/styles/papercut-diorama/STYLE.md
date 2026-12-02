# Moonlit Papercut Diorama (`papercut-diorama`): layered paper shadow-box shorts, 9:16

Night-time shadow-box dioramas built from stacked sheets of cut cardstock seen through an organic aperture. Cool, deep blues and indigos dominate; one warm light source (moon, flame, lantern, or lit windows) is the emotional focal point; a tiny figure gives immense scale. Everything must read as **real paper with real thickness and real shadows**, never as a flat vector illustration.

Example to study and copy: `example/` (45 s, 10 scenes, 12 fps stepped stop-motion). Style sheet: `style-sheet.png`.
Reference images: `assets/reference-images/` (`ref1-ember-teal-castle.png`, `ref2-slate-dusk-clouds.jpg`, `ref3-cobalt-violet-forest.png`).

---

## 1. The look & non-negotiables (do not break them)

1. **Layers, not gradients.** Depth comes from 6–9 separate sheets, each with its own silhouette, value, shadow and parallax speed.
2. **Value ladder.** Non-accent layers get progressively darker toward the camera. Maintain a visible lightness step of roughly 8–12% between neighbouring layers. Grayscale squint test must show every layer cleanly separated.
3. **One light source.** One warm key (moon, flame, lantern). All cast shadows fall in the same direction (default: down-right, key from upper-left). No second sun, no arbitrary rim-light from nowhere.
4. **Accent budget.** The warm accent covers <= 15% of the frame, in one hue family (amber → orange → coral). Windows and embers are the smallest accents, moon or bonfire the largest.
5. **Cut-ability.** Every shape must be physically cuttable from cardstock. No floating islands without a bridge. Smallest feature is ~6 px at 1080 wide. No hairlines and no strokes/outlines (paper has no outlines).
6. **Visible thickness.** Each sheet gets a 1.5–3 px bevel: a lighter rim on the lit edge, a darker 1 px rim opposite.
7. **Shadows between layers.** Every sheet casts a soft shadow onto the layer behind it, with shadow blur and offset scaling with depth $z$.
8. **Aperture framing.** The foreground is an organic opening (arch, filigree, tree cave, or torn deckled rim) framing the scene. Open center, dense edges.
9. **Scale figure.** Include one tiny silhouette figure (<= 6% of frame height) or a deliberate poignant absence. Never a close-up face.
10. **No photorealism.** No lens flare, no glossy 3D shaders, no neon, no text inside the diorama (captions are overlaid separately).

---

## 2. Format

- **1080×1920, 9:16 vertical.**
- **Motion cadence:** 30 fps camera drift, **12 fps stepped stop-motion** for hand-moved elements (figure, flame, leaves, water).
  ```js
  const ts = Math.floor(t * 12) / 12; // stepped 12 fps evaluation
  ```
- **Stillness:** >= 30% of the timeline is dead-still rest (only micro-sway and paper grain move).
- **Target length:** 25–45 s. Cuts spaced every 1.5–3.5 s.
- **Carry Principle:** Every scene boundary has a surviving element (aperture iris, moon handoff, cardstock curtain, layer peel). No plain fades or cross-dissolves.

---

## 3. Palettes (pick ONE per film)

### A. Ember Teal (Ref 1: crisp, hard-cut, ornate)
| Token | Hex | Role |
|---|---|---|
| `void` | `#081A2B` | Deepest background void, shadow base |
| `sky` | `['#1B4B68', '#245B7A']` | Back plate gradient |
| `ridge` | `['#2C5F80', '#1F4768', '#15324D']` | Mountain ridge stack (far → near) |
| `front` | `#0C2036` | Foreground filigree occluders |
| `light.key` / `light.glow` | `#F4DDA6` / `#FFC45E` | Moon disc, window warm backing paper |
| `accent` | `['#E2573F', '#F07C5A', '#F2A64B']` | Autumn canopies, bonfire sheets |

### B. Slate Dusk (Ref 2: soft pulp, near-monochrome)
| Token | Hex | Role |
|---|---|---|
| `void` / `sky` | `#1C2740` / `#2B3664` | Cool slate background |
| `cloud1` → `cloud4` | `#E3E9F4`, `#C3CDE1`, `#9AA8C3`, `#6E7C99` | Scalloped cloud layers |
| `cliff` / `cliffDark` | `#4B5B77` / `#2F3C57` | Rock ledges |
| `light.key` | `#D9CFB5` | Pale cream paper cutout moon |
| `accent` | `['#7CC6C8', '#8E5FB0']` | Micro-accents (figure cloak / tiny flower <= 1%) |

### C. Cobalt Violet (Ref 3: painterly, deckled torn paper)
| Token | Hex | Role |
|---|---|---|
| `void` | `#070D26` | Outer aperture rim & deepest frame |
| `sky` | `['#0F1F6B', '#2547D0', '#4F7BF2']` | Cobalt sky wash |
| `ridge` | `['#6B55C2', '#4D3B9E', '#2B2F7E']` | Violet ruins and silhouettes |
| `light.key` / `glow` | `#CFE0FA` / `#D9A08A` | Cool pale crescent + peach horizon wash |
| `accent` | `['#D9A08A', '#9A8BE0', '#1E3A9A']` | Horizon glow, torn rim fibers |

`PAL` shape in `src/core/kit.js`:
```js
export const PAL = {
  preset: 'ember-teal', // 'ember-teal' | 'slate-dusk' | 'cobalt-violet'
  void: '#081A2B',
  sky: ['#1B4B68', '#245B7A'],
  ridge: ['#2C5F80', '#1F4768', '#15324D'],
  front: '#0C2036',
  light: { key: '#F4DDA6', rim: '#F2A65A', glow: '#FFC45E' },
  accent: ['#E2573F', '#F07C5A', '#F2A64B'],
  paper: { grain: 0.10, edgeLight: 0.35, edgeDark: 0.25 }
};
```

---

## 4. The layer stack (depth ladder)

Ordered back-to-front. `p` = parallax speed (0 = locked to camera, 1.2 = rushes past). `z` = normalized depth for drop shadow scaling ($0 \to 1$).

| ID | Layer | Content Examples | `p` | `z` | Shadow Spec |
|---|---|---|---|---|---|
| **L0** | Sky plate | Flat or gradient card, star cutouts | 0.00–0.02 | 0.00 | None |
| **L1** | Celestial disc | Moon (inlaid cut cloud texture), stars | 0.02 | 0.10 | 2 px, blur 3, a=0.20 |
| **L2** | Far ridge / clouds | Distant mountain facets, scalloped clouds | 0.08 | 0.25 | Offset (5, 8), blur 6, a=0.25 |
| **L3** | Hero midground | Castle silhouette, cliff, ruined tower | 0.18 | 0.40 | Offset (5, 9), blur 8, a=0.30 |
| **L4** | Mid mass | Faceted ridges, mid forest, waterfall | 0.30 | 0.55 | Offset (6, 11), blur 11, a=0.32 |
| **L5** | Near slopes & canopy | Coral/amber foliage, boulder ledges | 0.50 | 0.70 | Offset (7, 12), blur 15, a=0.36 |
| **L6** | Aperture frame | Filigree arch, tree cave, torn paper rim | 0.80 | 0.85 | Offset (8, 14), blur 19, a=0.40 |
| **L7** | Foreground occluder | Darkest leaves/vines, partial off-edge | 1.20 | 1.00 | Offset (9, 15), blur 24, a=0.45 |

Shadow offset formula: `dx = 3 + 6 * z`, `dy = 5 + 10 * z`, `blur = 4 + 18 * z`.

---

## 5. Engine map & component zoo (`kit.js`)

| Component / Function | Purpose |
|---|---|
| `drawDiorama(ctx, layers, cam, t)` | The master layer compositor. Iterates L0..L7, applies parallax translation `p`, independent organic sway, depth drop shadows, and final camera-locked paper grain. |
| `setPaperShadow(z, col)` | Configures canvas shadow parameters proportional to layer depth `z`. |
| `clearPaperShadow()` | Resets shadow properties to transparent. |
| `applyPaperGrain(alpha)` | Composites procedural paper-fiber tooth and mottle onto canvas using `source-atop` or `soft-light`. |
| `drawAmberBacklight(x, y, r, intensity, t)` | Renders warm radial backlight bleeding through punched holes and windows. |
| `drawPaperHero(x, y, scale, pose, t)` | Jointed Lotte Reiniger silhouette figure with stepped 12 fps limbs, brass pin rivets, lantern, and cloak. |
| `drawLayerStack(config)` | Alternative declarative sheet-stack renderer supporting `wall`, destination-out cuts, and rim lighting. |

---

## 6. Motion language & carry transitions

1. **Parallax Drift:** Camera smoothly pans or pushes ($4\%\text{--}6\%$ total zoom per shot, `eio` easing). Each layer shifts by its `p` factor.
2. **Idle Sway:** Each sheet experiences subtle sinusoidal sway ($0.3\text{--}1.2\text{ px}$, period 4–9 s, phase seeded by `rnd(i)`).
3. **12 fps Stepped Motion:** Hero joints, lantern flame jitter, falling leaves, and water ribbons update stepped at 12 fps: `Math.floor(t * 12) / 12`.
4. **Carry Principle Transitions:**
   - **Aperture Iris (`lanternIrisOpen`):** The frame opening scales up past the screen edge, becoming the next scene's aperture.
   - **Moon / Lantern Handoff:** The glowing moon disc or lantern remains fixed in screen coordinates across the cut, transforming into a window, eye, or new light source.
   - **Curtain of Cardstock (`curtainWipe`):** A foreground card slides horizontally across the screen; its trailing edge reveals the next diorama.
   - **Dolly-Through:** The camera pushes directly into an aperture or between foreground branches until the screen is dark, then emerges in the next stack.
   - **Layer Peel:** Front sheets slide away one by one with `eob` spring landing to uncover the next layer.

---

## 7. Sound design & Foley

A dry, intimate, close-miked room tone. Use the 5 physical material archetypes: paper, wood, glass, sub, air.

| Event | Foley Cue |
|---|---|
| Cardstock sliding | `swish` / `slide` |
| Sheet landing / settling | `tap` (+ `thud` for foreground card) |
| Reveal / scissor snip | `snip` |
| Iris / sheet peel | `whoosh` (air, short) |
| Moon reveal / epiphany | `gong` or glass chime (once per film) |
| Bonfire / lantern | Low continuous crackle (`air`), ducked under narration |

Music: Felt piano, music box, or slow pentatonic plucks. Duck 6–10 dB under voice. Mix master at -14 LUFS.

---

## 8. Captions

Captions appear on cut-paper cards in the safe caption band ($y \approx 1250\text{--}1550$):
- **Ember Teal:** `cardFill`: `#0C2036`, `paperEdge`: `rgba(242,166,90,0.80)`, text: `#F1E6D0`, highlight: `#FFC45E`.
- **Slate Dusk:** `cardFill`: `#1C2740`, `paperEdge`: `rgba(217,207,181,0.75)`, text: `#E3E9F4`, highlight: `#D9CFB5`.
- **Cobalt Violet:** `cardFill`: `#070D26`, `paperEdge`: `rgba(217,160,138,0.80)`, text: `#E6E8FA`, highlight: `#D9A08A`.

---

## 9. QA checklist (run before delivery)

- [ ] **6–9 distinct layers visible**; grayscale squint test confirms each layer is clearly separable.
- [ ] **Value ladder monotonic**: background lighter $\to$ foreground darker (warm light accents excepted).
- [ ] **Warm accent <= 15% of frame**, strictly within one hue family.
- [ ] **Single light direction**: shadows fall down-right across all sheets.
- [ ] **Shadows scale with depth $z$**; no layer without drop shadow (except L0 sky).
- [ ] **Physical cut-ability**: no floating islands, no hairlines under ~6 px, no strokes or outlines.
- [ ] **Safe zones**: hero and key objects kept above $y = 1250$; caption band clear.
- [ ] **>= 30% still time**: holds between movements; hand elements stepped at 12 fps; camera smooth.
- [ ] **Deterministic**: strictly uses `rnd(i)` and pure functions of $t$ (no `Math.random()` or `Date.now()`).
- [ ] **Carry transition verified**: every cut keeps a surviving visual element.

---

## 10. AI keyframe & layer plate workflows

### Route A: Pure Procedural (Default)
Author every layer path procedurally in `src/core/kit.js`. Fully deterministic, lightweight, and perfectly re-renderable.

### Route B: AI Layer Plates (Hybrid)
1. **Gate 1 Concept:** Text description of subject, palette preset, and L0–L7 breakdown approved.
2. **Gate 2 Keyframe:** Generate still using the prompt below. User approves composition.
3. **Gate 3 Layer Plates:** Generate individual cut sheets on a pure flat `#FF00FF` key background. Strip baked shadows, load into `kit.js`, and composite with `drawDiorama`.

**Keyframe Prompt Template:**
```
Layered paper-cut shadow box diorama, vertical 9:16, {SCENE_SUBJECT}.
Built from 7 stacked sheets of cut cardstock with visible paper thickness
and soft drop shadows between layers. Palette: {PALETTE_HEX_LIST}.
One warm light source ({moon | bonfire | lit windows}) glowing through cut
openings. Ornate {foliage filigree | arched | torn-paper} frame in the
foreground, faceted mountain ridges, scalloped cloud layers, a tiny
{cloaked wanderer | silhouette figure} for scale. Matte paper grain, handcrafted,
macro photograph of a real papercraft light box.

Negative: photo, 3D render, plastic, glossy, outlines, flat vector,
text, watermark, UI, multiple suns, neon, lens flare, face close-up.
```
