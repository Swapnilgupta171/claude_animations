# Making a new Next Word video with the 3D engine

The look and the rules are in `docs/STYLE.md`, and the sounds are in `sfx/CATALOG.md`. The worked example is
`engine/src/videos/S28/`: copy its patterns, not its numbers.

Every command below runs from the engine folder.

## 0. Script and voice (still made in the channel pipeline)
- The script, narration and word timings come from the ytvideos pipeline (`D:\ytvideos\videos\shorts\<id>\`): `script.json`, the narration wav and `words.json`.
- Copy the files this engine needs into `source/<id>/` (that copy is read-only) and the narration into `engine/public/<id>/`.

## 1. Story folder
Copy `engine/src/videos/_template/` to `engine/src/videos/<id>/`. Its files:

| File | What it holds |
|---|---|
| `timeline.ts` | Generated. Write `beats.txt` (the narration with `[shot]` markers), then run `python engine/src/engine/tools/timeline.py beats.txt words.json voice.wav src/videos/<id>/timeline.ts`. |
| `cast.ts` | Each character, with its role (`you` / `loved` / `entity` / `witness` / `extra`). The entity gets a `faceWindow` (the scare). |
| `stage.ts` | Who stands where and does what at each moment (word-time table `TT`, tracks, acts, expressions). The entity's scare uses `expr: 'creep'`, which draws the horror head. |
| `takes.ts` | The director's camera takes. Keep hard cuts few and motivated; use dissolves between beats; the hook comes first. |
| `light.ts` | One preset and key direction per take (see STYLE §3). |
| `intensity.ts` | The suspense curve (0 calm → 1 scare). It drives both the grade and the sound. |
| `set.tsx` | The world kit (for example `nightroad`), plus `Env` (light, through the light layer), `Overlay` (grade + HUD) and `Top` (captions, stamps). |
| `solids.ts` | Solid objects for the occlusion checks, and `GATE_WAIVERS` (every waiver needs the user's OK). |
| `sound.json` | The cue sheet: beds and cues with times, gains and refs from `sfx/CATALOG.md`. |
| `VERSION` | The current version label. |

A world this engine doesn't have yet (a house, a tent, a forest trail…) becomes a new kit in `engine/src/engine/kits/<name>/`, built the way `nightroad/world.tsx` is: toon materials through `twoTone()` from `light/shade.ts`, plus ink outlines.

## 2. Check, look, render
1. Gates: `npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts`. It must PASS.
2. Stills: `node tools/stills.mjs <id> ../review/<id>-vN t1,t2,...`, then `python -I tools/montage.py ../review/<id>-vN ../review/<id>-vN.jpg`. Look at the sheet.
3. Sound: `python -I tools/mix.py src/videos/<id>/sound.json public/<id>/mix.wav`, then set `AUDIO = {mix: '<id>/mix.wav'}` in `set.tsx`.
4. Render: `.\render.ps1 -Video <id>` (a preview; add `-Full` for 1080x1920). The output version number goes up by itself, so nothing is overwritten.
5. Send the video to the user and wait for notes. Each round of notes means a new version; never delete an old one.

## 3. Cheaper models
Easy, well-defined work can go to a cheaper model (the user asked to save tokens): cataloguing, stills sheets, sound cue lists, docs.
Camera direction, staging, lighting choices and the scare stay with the main model.
