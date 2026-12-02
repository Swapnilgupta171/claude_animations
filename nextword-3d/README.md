> **MOVED (2026-11-24):** the live copy of this engine is now `D:\ytvideos\engine3d\` (the primary Next Word engine). This folder is a frozen archive of how it was built: don't develop here.

# Next Word 3D

The Next Word 3D engine: a Remotion 4 + Three.js project built on the animated-shorts-kit, used to rebuild story S28.
A story is a folder in `engine\src\videos\<ID>\`; the env var `VIDEO=<ID>` (alias `@story`) picks it.

## Folder map
- `engine\` - the project (npm, Remotion). `render.ps1` / `render.bat` render; `tools\stills.mjs`, `tools\montage.py` for quick review.
- `engine\src\engine\camera` - camera solver and take timeline (`camAt`, `EDITS`, `TAKE_SPANS`).
- `engine\src\engine\chars` - rig, character parts, `cast.ts` (cast categories).
- `engine\src\engine\kits\nightroad` - night road world: `NightEnv`, `Road`, `Forest`, `Truck`.
- `engine\src\engine\check` - `gates.ts` (hard pass/fail) and `report.ts` (numbers report).
- `engine\src\engine\render` - `Video.tsx`, the composition.
- `engine\src\engine\tools` - `sheet.py` (contact sheets + CUT/POP/FREEZE log), `timeline.py`, `sbs.py`, `align.py`.
- `engine\src\videos\S28` - the S28 story (takes.ts, set.tsx, cast.ts, stage.ts, solids.ts...).
- `source\S28` - read-only copies of the originals from D:\ytvideos. Never edit.
- `review\` - contact sheets, reports (`<ID>_report.json`). Never delete old versions.
- `kit-docs\` - the original kit documentation.

## Workflow (run from `engine\`)
1. Director writes `takes.ts`.
2. Gates: `npx tsx --tsconfig src/videos/S28/tsconfig.json src/engine/check/gates.ts` (exit 0 = pass). Also `npm run gates`.
3. Numbers: `npx tsx --tsconfig src/videos/S28/tsconfig.json src/engine/check/report.ts` (or `npm run report`) - cuts/min, take length, motion vs reference; writes `review\S28_report.json`. The npm scripts are fixed to S28; edit the path for another story.
4. Quick look: `node tools/stills.mjs S28 <outdir> t1,t2,...` then `python -I tools/montage.py <outdir> <out.jpg>`.
5. `.\render.ps1 -Video S28` (preview; `-Full` for 1080x1920; `-SkipGates` to bypass). Output is `out\S28_preview_vN.mp4`, N auto-increments, nothing is overwritten. Contact sheets go to `review\S28_vN_sheets`.
6. Read the sheets, fix, render a new version. Never delete a version.

## New vs the kit
- Raw camera keys: `Setup.raw = {p, l}` fixes camera position and look point; `push` creeps forward, `arc`/`crane` rotate the view.
- Take transitions: a take has `into: 'cut' | 'dissolve'` (and `dis` frames); dissolves render the scene twice and blend.
- Night road kit: `NightEnv` (moon/headlight/dash/red light, fog), `Road`, `Forest`, `Truck` with dash screen and hood handprint.
- Cast categories (`chars\cast.ts`): each character is `you`, `loved`, `entity`, `witness` or `extra`, which sets palette, allowed expressions/acts, shot sizes and lens rules, checked by the corrector.
- Story hooks in `render\Video.tsx`, exported from the story's `set.tsx`: `Env` (3D lights/sky/world, replaces the day rig), `Overlay` (DOM layer: HUD, grading; `NO_CAPTIONS` hides kit captions), `Top` (layer above everything), `charTint(rt, take)` (colour multiplied into every character).
