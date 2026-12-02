# stick-lab: memory

**What it is:** a just-for-fun experiment (asked 2026-11-26): Felt Sense reels in a **stick-man style**, built on the
downloaded *animated-shorts-kit* (Three.js + React Three Fiber + Remotion).
**Rules from the user:** never change the original files. The kit stays untouched in `D:\downloads\animated-shorts-kit`;
everything here is a copy. Studio / insta-animation / ytvideos are only read from.

## Layout
- `kit/` = full copy of the kit (SKILL.md, references, library, code).
- `kit/code/node_modules` = copied from `D:\ytvideos\engine3d\engine\node_modules` (same deps + drei; no npm download).
- Engine changes in the copy:
  - `src/engine/chars/charparts.ts`: `STICK = true` → spine-line body, ink stick limbs, shoulders/hips at the spine, no hats; `scarf` colour on a Look (heroine blue scarf). Cast: `youngwoman` = heroine (dark bob, blue scarf), `youngman` = the liar, `baker` = the honest friend.
  - `src/engine/chars/rig.tsx`: no big arms.
  - `src/engine/look/look.ts`: cream paper background.
  - NEW `src/engine/kits/stick/paper.tsx`: paper floor + wall, café table, home (sofa, lamp, window), pin board with icon cards + red threads, phone with texts/typed reply/face-down, speech bubbles + paper tag (red strike-through), gold dots.
- Video `src/videos/02_overthinker/` ("You Can't Fool an Overthinker"): reuses the Felt Sense voice from `insta-animation/projects/F_overthinker/data` (narration.wav + words.json → `timeline.ts` via `tools/timeline.py`, markers in `script.txt`). Audio `public/02_overthinker/mix.wav` = voice + sad bed + 22 cues timed to the symbols (made with insta-animation's mix.py on a scratch copy).

## Run (from kit/code, PowerShell or bash)
- `VIDEO=02_overthinker npx tsx --tsconfig src/videos/02_overthinker/tsconfig.json src/engine/check/gates.ts`
- still: `VIDEO=02_overthinker npx remotion still src/index.ts Preview out/x.png --frame=80`
- preview: `VIDEO=02_overthinker npx remotion render src/index.ts Preview out/02_overthinker_preview.mp4 --codec h264 --concurrency=2` (composition `Video` = 1080x1920)

## Log
- 2026-11-26: lab created, stick style + paper kit built, gates PASS (0 warnings after framing fixes). Full HD render: videos/2026-11-26_02_overthinker/stick_overthinker.mp4. Known nits: TRUST ME / I'LL TELL YOU bubbles graze the right edge for ~1 s; sofa legs hidden in the seat.
