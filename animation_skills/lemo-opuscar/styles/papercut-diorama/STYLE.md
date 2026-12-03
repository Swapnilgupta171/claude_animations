# Moonlit Papercut Diorama — Style Prompt

> A layered paper-cut shadow-box diorama (纸雕微缩景观) lit by cool night tones and one warm key light source: 6–9 sheets of cut cardstock stacked in a shallow box, seen through an organic aperture (filigree arch, tree cave, or deckled torn rim). Soft physical shadows fall between sheets, warm backlight bleeds through punched holes, and a tiny human figure provides scale.
> References (grammar only): Ref 1 Ember Teal (crisp, hard-cut, ornate filigree frame, faceted ridges, amber/teal complementary contrast); Ref 2 Slate Dusk (soft pulp, scalloped cloud stack, large soft shadows, near-monochrome with micro-accents); Ref 3 Cobalt Violet (painterly washes on paper, deckled torn-paper rim, dark silhouette ruins against peach horizon glow). Use principles only; never copy their exact subjects or compositions.

## 1. Essence, and what it is not

Every shot is built as a **night-time shadow box assembled from physical sheets of cut cardstock**. Cool, deep blues and indigos dominate the ground; one warm key light source (moon, bonfire, lantern, or lit arched windows) forms the emotional center; and an organic aperture frames the scene. Everything reads as *real paper with real thickness and real shadows*.

Three defining traits:
1. **6–9 separate paper sheets**: each with its own cut silhouette, luminance value, parallax drift rate, and depth-scaled drop shadow.
2. **Backlight through cut holes**: warm light radiates *behind* sheets and shines through punched openings (windows, moons, arches); it is never an additive glow painted over opaque paper.
3. **Scale contrast**: a tiny silhouette figure (<= 6% of frame height) walking or resting in vast mountain ridges, ruined arches, or cloud shelves.

Not flat vector illustration (here: physical sheet thickness, depth ladder, and drop shadows), not a 3D polygonal diorama (all elements are flat planes parallel to the front aperture), not rainbow decorative paper (strictly one cool family + <= 15% warm accent).

## 2. Materials & rendering

- **Units in metres, y up.** Sheets stacked along depth $z \approx -0.16\text{ m}$ (sky plate) to $0.0\text{ m}$ (foreground aperture). Camera at $z \approx 0.35\text{ m}$, fov ~28°.
- **Canvas2D layer plates:** Each layer is drawn into metre-space and mapped to a card plane; openings are punched using `destination-out`.
- **Visible paper edge:** Each sheet receives a 1.5–3 px bevel—a lighter rim on the edge facing the key light and a darker 1 px shade on the opposing edge.
- **Physical drop shadows:** Every sheet casts a soft shadow on the sheet behind it. Shadow blur and offset scale with depth $z$:
  $$\text{dx} = 3 + 6z, \quad \text{dy} = 5 + 10z, \quad \text{blur} = 4 + 18z$$
- **Paper texture & grain:** Procedural paper grain (`applyPaperGrain`, alpha 0.08–0.12, `soft-light`) is applied camera-locked at the end of the compositing pass to preserve authentic tactile cardstock tooth without swimming.
- **Backlight bleed shader:** `drawAmberBacklight(x, y, r, intensity, t)` emits warm radial light behind occluding sheets so only cut openings burn and bloom.

## 3. Colour logic

- **Cool night ground + warm key focal point:** Cool blues, teals, slates, or violets cover >= 85% of the frame.
- **Monotonic value ladder:** Far layers are lighter and cooler; near layers step progressively darker toward the camera (8–12% lightness step between adjacent sheets). Squint/grayscale test must show every layer separable.
- **Strict accent budget:** Warm accent (amber, orange, coral) is capped at <= 15% of the frame in one hue family. Windows and embers are small; the moon or bonfire is largest.
- **Three curated presets:**
  - *Ember Teal (crisp, ornate):* Void `#081A2B`, sky `#1B4B68` → `#245B7A`, mountains `#2C5F80` → `#1F4768` → `#15324D`, front `#0C2036`, moon `#F4DDA6`, accents `#E2573F` / `#F07C5A` / `#F2A64B`.
  - *Slate Dusk (soft pulp, scalloped clouds):* Sky `#2B3664`, cloud stack `#E3E9F4` → `#C3CDE1` → `#9AA8C3` → `#6E7C99`, cliff `#4B5B77`, front `#1C2740`, moon `#D9CFB5`, micro-accents `#7CC6C8` / `#8E5FB0`.
  - *Cobalt Violet (painterly, torn deckled rim):* Void `#070D26`, sky wash `#0F1F6B` → `#2547D0` → `#4F7BF2`, violet ridges `#6B55C2` → `#2B2F7E`, horizon wash `#D9A08A`, crescent `#CFE0FA`.

## 4. Type & subtitles

- **Text belongs to the paper world:** Titles and inscriptions are cut card strips or swallowtail ribbons (燕尾), revealed by edge unrolling.
- **Bilingual subtitles:** One CJK line (~40 px, Noto Serif SC) above one Latin line (~42 px, Cormorant Garamond), warm off-white, placed in the dark foreground band (~64 px from screen bottom).
- **Subtitles never cross lit openings:** Keep the subtitle zone clear of the lantern, moon, or glowing windows.
- **Reading holds:** Hold every subtitle cue $\ge \max(1.8\text{ s}, \text{speech} + 0.6\text{ s})$.

## 5. Motion quality

- **12 fps stepped stop-motion:** Hand-moved elements (hero silhouette joints, lantern flame flicker, falling leaves, cascading water ribbons) update at **12 fps** stepped:
  $$t_s = \frac{\lfloor 12t \rfloor}{12}$$
- **Smooth camera drift:** The operated camera pans and pushes smoothly at 30 fps (4–6% total zoom per shot, `eio` cubic ease).
- **>= 30% still time:** Timeline incorporates dead-still rest holds between actions; only micro-sway and paper tooth stay alive.
- **Cardstock landings:** Sheet intros and dropped cards land with `eob` (ease-out bounce) spring settling.

## 6. Camera grammar

A macro lens inside a shallow light box. Moves are deliberate, short, and rhythmic.

| Move | What it expresses | Can serve |
|---|---|---|
| **Slow dolly-in through aperture** | Being drawn into a nocturnal world | A memory; discovering the wanderer; approaching the castle |
| **Lateral travel with depth parallax** | Journey across vast terrain | Crossing mountain passes; following the river valley |
| **Aperture iris expand** | Crossing a spatial threshold | Transitioning between interior cave and exterior night sky |
| **Curtain card wipe** | A chapter boundary or time skip | Changing seasons; morning arrival |
| **Dolly-through occluder** | Intimate immersion | Passing through dense foliage into an open clearing |
| **Locked hold with flame flicker** | Contemplation and silence | A night vigil; resting by the bonfire |

Allowed transitions: Carry handoffs (moon or lantern stays in place across the cut), aperture iris expansions, and cardstock curtain wipes. No digital cross-fades or whip pans.

## 7. Sound palette

- **Room tone:** A small, dry, close-miked acoustic chamber.
- **Foley materials (5 archetypes):**
  - Paper: `swish` (sheets sliding), `tap` (card landing), `snip` (scissor cut).
  - Air: `whoosh` (aperture iris expansion), gentle night wind.
  - Glass / Metal: `gong` or delicate crystal chime (epiphany / moon reveal, once per film).
  - Wood: `thud` (heavy foreground frame placement).
- **Music:** Felt piano, music box, or slow pentatonic zither plucks. Ducked 6–10 dB under narration. Master at -14 LUFS / -1 dBFS peak.

## 8. Native moves

- **Aperture Iris (`lanternIrisOpen`):** The circular or arched opening in the foreground frame expands outward past the viewport boundaries, smoothly transforming into the frame of the next scene. *Fits content like:* Entering a sacred shrine; opening a diary; passing through a castle gate.
- **Moon / Lantern Handoff:** The glowing moon or amber lantern remains fixed at identical screen coordinates across a cut, becoming a window, lighthouse, or campfire. *Fits content like:* A long journey; memories linking two distant places; a guidepost through dark lands.
- **Curtain of Cardstock (`curtainWipe`):** A physical cardstock sheet slides across the frame; its trailing deckled edge reveals the new diorama stack. *Fits content like:* Turning the page of a fairy tale; day turning to night; moving to another realm.
- **Staggered Sheet Assembly:** Sheets drop into the box one by one from back to front with `eob` bounce landings and synchronized `swish` and `tap` foley. *Fits content like:* The opening title sequence; building a home; explaining layer architecture.

## 9. Pitfalls of the medium

- **Outlines and strokes:** Paper has cut edges, never black ink stroke outlines. Use solid silhouette shapes and edge bevels only.
- **Glow painted on top of cardstock:** Light exists *behind* paper. Never draw additive radial glow overlays over solid card; punch holes with `destination-out` and let backlight bleed through.
- **Uniform drop shadow:** Flat drop shadows destroy depth. Blur and offset must scale strictly with layer depth $z$.
- **Breaking the value ladder:** A bright foreground sheet immediately flattens the diorama into a 2D poster. Maintain monotonic descent to deep indigo/black in the front.
- **Mirrored symmetry:** Real handcrafted papercraft is subtly asymmetrical. Avoid mathematically identical left-right filigree.

## 10. Engine

In `demo/src/`:
- `kit.js`: `PAL` palette definitions (`ember-teal`, `slate-dusk`, `cobalt-violet`), `drawDiorama(ctx, layers, cam, t)`, `setPaperShadow(z, col)`, `clearPaperShadow()`, `applyPaperGrain(alpha)`, `drawAmberBacklight(x, y, r, intensity, t)`, `drawPaperHero(x, y, s, pose, t)`.
- `main.js`: Master timeline playback, camera easing, and frame capture hooks.
- `shots.js`: Scene choreographies with spoken word bindings (`Wd`) and audio cues (`cue`).

Minimal layer compositor snippet:
```js
// layers: [{ p, z, draw(ctx, t), swayAmp }], ordered back -> front
export function drawDiorama(ctx, layers, cam, t) {
  layers.forEach((L, i) => {
    const sx = Math.sin(t * 0.9 + rnd(i) * 6.28) * (L.swayAmp ?? 0.8) * (0.3 + L.z);
    const sy = Math.cos(t * 0.7 + rnd(i + 50) * 6.28) * (L.swayAmp ?? 0.8) * 0.6 * (0.3 + L.z);
    const s  = 1 + (cam.zoom ?? 0.05) * (0.25 + 0.75 * L.p);

    ctx.save();
    ctx.translate(540, 960);
    ctx.scale(s, s);
    ctx.translate(-540 - (cam.x - 540) * L.p + sx,
                  -960 - (cam.y - 960) * L.p * 0.6 + sy);

    setPaperShadow(L.z, PAL.void);
    L.draw(ctx, t);
    clearPaperShadow();
    ctx.restore();
  });
  applyPaperGrain(PAL.paper?.grain ?? 0.10);
}
```

## 11. Variation space

You decide the environments, the palette preset, the wanderer figure's journey, the aperture architecture, and the lighting source. Stay clear of copying our demo's specific shots.

Three structures:
- **The Nocturnal Pilgrimage:** A solitary wanderer ascends through three distinct elevation stages (valley forest $\to$ craggy mountain pass $\to$ ruined sky citadel), each stage illuminated by a different phase of the moon.
- **The Hearth in the Deep:** A storm outside a mountain cave viewed through layered jagged rocks, contrasting freezing slate blues outside with a tiny warm firelit interior.
- **The Stargazer's Tower:** A locked vertical diorama where celestial wheels, constellation cutouts, and cloud banks slowly rotate around an ancient observatory tower.

Three openings:
- **Sheet Assembly:** Sheets slide into the shadow box with soft tactile taps, completing the mountain pass just as the wanderer's lantern lights up.
- **Through the Aperture:** The camera starts inches away from dark foreground vines and slowly pushes through into the moonlit valley.
- **Single Pinprick:** A pitch-black frame where one needle hole of warm light expands into a crescent moon that illuminates the surrounding paper ridges.

Three endings:
- **Aperture Closure:** The foreground filigree vines grow inward to cover the frame, leaving only the glowing moon visible through a central opening before fading to dark cardstock.
- **Pull Back to Box:** The camera dollies back beyond the aperture to reveal the entire shadow-box lamp resting on a wooden desk with soft ambient spill.
- **Lantern Extinguish:** The tiny wanderer reaches a mountaintop shrine; the lantern closes and the scene settles into a calm monochrome starlight silhouette.

---

How our demo was made (story, shots, score, end card, build): [DEMO.md](DEMO.md).
