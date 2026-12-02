# NW3D lighting design (from the lighting.md study, adapted to our engine)

## What the study really says (the 6 ideas worth taking)
1. **Shadows are a colour, not a darker grey.** Shade = lit × a per-mood colour (warm by day, violet-blue at sunset/night). Light intensities alone can't do it; a shader mixes a lit colour and a shade colour.
2. **Faces never go grey.** Reference heads stay bright (V ≥ .86) in every light and only take the light's *tint* plus a soft ~14 % side gradient toward the key.
3. **The key light is placed per shot, relative to the camera,** and frozen for the shot. Sunset = backlight. Ours are mostly front-lit = flat.
4. **Ground contact = soft blobs** + ink line. No SSAO, no rim lines.
5. **Night is violet, not black.** Ref night: L* p2 8 / p50 32 / p98 84, dark band hue ~300° (violet), vivid .45. Darkness with colour, with bright highlights kept.
6. **Measure, then tune** (a calibration loop with numeric targets).

## Where our engine stands today
| Part | Now | Problem |
|---|---|---|
| World (`look/look.ts`) | MeshToon with a 3-step **grey** ramp (110/190/255) | every shadow turns grey; the kit says the "premium light layer is NOT included" - this is that missing layer |
| Characters (`chars/rig.tsx`) | MeshBasic (unlit), one global `charTint` | cards ignore headlights / dash glow / moon side; they look pasted on |
| Night darkening (`S28/set.tsx`) | lights scaled down + CSS brightness/contrast | suspense = muddier black, colour dies, faces dim |
| Contact | black blob, opacity .26 | ok, just needs the mood colour |

## The redesign

### A. Lighting is data, one file per video: `src/videos/<id>/light.ts`
Each story writes its own light logic; the engine only provides the shader, presets and checks.
```ts
export const LIGHT: LightPlan = {
  base: 'night-moon',                       // preset from engine/light/presets.ts
  takes: {                                  // per-take key + mood, frozen per take
    dash:  {preset: 'night-dashcam', keyAz: 10,  keyEl: 25},          // moon ahead: entity = silhouette
    cab:   {preset: 'night-cab',     keyAz: 95,  keyEl: 20},          // side key: half-lit faces
    relief:{preset: 'night-moon',    keyAz: 140, keyEl: 30, lift: .3},// false relief: a bit more open
    scare: {preset: 'scare-red',     keyAz: 0,   keyEl: -10},         // under/back light, red
  },
  dread: 'intensity',                       // which curve drives calm -> dread (intensity.ts)
};
```
Each preset has a **calm** and a **dread** version; the intensity curve interpolates between them. That's how every video gets its own arc without new code.

### B. Engine pieces (new `engine/light/`)
1. **`shade.ts` - two-tone toon.** Patch `MeshToonMaterial` (the grey ramp goes): `albedo × mix(shadeCol, litCol, keyTerm) + local lights`. Headlight/dash/red point lights stay additive on top, so pools of light are warm "colour patches" like the reference. (The study's GLSL targets three r175; we're on 0.170 - same chunk names, guarded with a throw if the chunk text differs.)
2. **`card.ts` - character card shader.** Replaces MeshBasic: scene tint + side gradient toward the key (head 14 %, torso 22 %) + lavender far-side crescent + receives the nearby point lights (headlight spill on the runner, dash glow on the driver). Floor per **cast role**:
   - `you` / `loved` / `witness`: head floor .86 (always readable - already a rule in cast.ts)
   - `entity`: floor .45, no gradient toward the key = it never quite belongs to the light (reads as *wrong*)
3. **`presets.ts`** - night-moon, night-dashcam, night-cab, scare-red, day, golden, interior-lamp. Night values to start:

| Preset | lit (moon) | shade | fog | head tint |
|---|---|---|---|---|
| night-moon calm | #c9d4f2 | #3a3a6e (violet) | #1c1d3a | #b1ace7 |
| night-moon dread | #8f9ad0 | #1e1840 | #0d0b1e | #9a92d0 |
| night-cab | dash warm #ffcf9a on faces, moon side cool | #2c2852 | - | #e8c9a6 |
| scare-red | red under-key #ff2238 | #20000a | #0a0004 | - |

4. **Grade change (`set.tsx` Grade).** Dread no longer = lower brightness. It = shade colour deepens toward violet, fog closes in, mid-tones drop (p50 32 → ~22) **while highlights stay** (headlights, eyes, the dash screen). Darker, but still colourful and readable.
5. **Blobs** take the preset's blob colour (violet at night) instead of black; one long blob under the truck.
6. **No SSAO, no rim lines** (the reference has neither).

### C. Corrector: a light check (`check/light.py` on stills)
Per take, against the preset's targets - soft warnings at first, a gate later:
- head V ≥ .86 for `you`/`loved` (entity exempt)
- night dark-band hue 260-320°, chroma ≥ 15 (not grey)
- p98 ≥ 75 (highlights not crushed)
- key direction: warn when a reveal of the entity is front-lit

### D. Order of work
1. shade.ts + presets (biggest change: every frame) → 2. card.ts with role floors → 3. per-take keys in S28 light.ts → 4. grade rewrite → 5. blobs → 6. light check + one calibration round on stills.
Estimated: one focused session. Render v4 after step 4.
