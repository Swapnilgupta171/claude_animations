# Next Word: house style (3D engine, default from 2026-11-24)

The approved reference is **S28 v4.1** (`engine\out\S28_preview_v4.1.mp4`). Every new Next Word video follows this sheet
unless the user says otherwise. The old HTML-canvas engine (`D:\ytvideos\engine`) still works and stays as it is. Use it
only when the user asks for it, or for a picture this engine cannot make yet.

## 1. World and characters
- **3D world, 2D people.** The sets are low-poly toon geometry with ink outlines. The characters are flat cut-out cards (`chars/rig.tsx`).
- **Every character has a cast role** (`videos/<id>/cast.ts`, rules in `chars/cast.ts`):
  - `you` is the viewer's stand-in. Their face carries the fear and is always readable.
  - `loved` is the one at risk. Usually unaware.
  - `entity` is the threat: too tall, pale and faceless until the one scare.
  - `witness` and `extra`.
- **The entity shows its face once**, at the scare, inside its `faceWindow`. That face is the **horror head** (`chars/horror.ts`):
  - a sketched charcoal-grey head;
  - huge hollow white eyes in soot-black sockets, uneven sizes, no pupils;
  - an ear-to-ear stitched grin;
  - scratches and dark-red blood specks.

  The look comes from the user's references. Never use a cartoon expression for the scare.

## 2. Camera and editing
- **Few cuts, a camera that moves.** Aim for about 1–4 hard cuts per minute, with dissolves between beats. The camera should be moving most of the time (the reference is about 77 %).
- A hard cut must be **motivated**: a hook payoff, a head turn, the scare in, the scare out.
- **The hook is seconds 0–3.** The threat is in frame from frame 1, and the premise is shown in a single picture (S28: the runner beside the truck, then a side-on chase shot).
- Use the gates before every render: `npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts`. Any waiver needs the user's OK.

## 3. Light (the light layer: `engine/light/`, design notes in `docs/lighting-design.md`)
- **A shadow is a colour,** violet-blue at night, never muddy grey or black.
- **Faces stay readable.** `you` and `loved` keep a bright floor. The entity sits darker (floor about .4–.5), so it never quite belongs to the light.
- **Each video writes `videos/<id>/light.ts`:** one preset plus a key-light direction for every take, frozen for that take.
  - az 0 = backlight, a silhouette (good for reveals).
  - az 90 = side light (cab, faces).
  - Avoid az 180 (flat front light).
- **Suspense builds through the light, not through the brightness knob.** `videos/<id>/intensity.ts` slides every preset from *calm* to *dread*. Darkness only ever grows. A false relief can lift the light briefly.
- Presets so far: `night-moon`, `night-dashcam`, `night-cab`, `night-relief`, `scare-red`. A day or interior story adds its own preset to `engine/light/presets.ts`.

## 4. Grade and overlays (`set.tsx`)
- The grade only adds contrast, a violet cast in the shadows and a closing vignette. No global brightness or saturation crush: headlights, eyes and screens stay bright.
- **Scare frames** are grey and black with a blood-red vignette, film grain, and **no captions or stamps** over the face.
- **Captions:** karaoke style, yellow on the active word, at about 70 % of the frame height. Rule stamps sit at the top (about 8.5 %).
- In-world footage (dash cam, trail cam, baby monitor) gets its own HUD layer.

## 5. Sound (cue sheet: `videos/<id>/sound.json`, mixer: `tools/mix.py`)
- **Pick sounds from `sfx/CATALOG.md`** (every sound in the library, with what it is and when to use it). Reference a sound by its prefix: `L:` the ytvideos sound library, `W:` the Wyzowl CC0 kit, `N:` Night Atlas, `E:` the old engine.
- Every on-screen action has a sound: footsteps, the vehicle, doors and handles, breathing.
- Beds follow the listener's perspective: interior sounds are muffled, exterior sounds are louder.
- One intensity curve drives both the grade and the mix. Music sits at least 12 dB under the voice. Effects sit about 8 dB under.
- **Silence before the hit.** Drop to near silence for about 0.2 s, then play the jumpscare stack, which is the loudest moment of the video. Use false-relief silences.
- Master to -14 LUFS.

## 6. Versions and review
- Never delete a version. Each render saves a new numbered file (`<id>_preview_vN.mp4`).
- Look at stills before rendering: `node tools/stills.mjs <id> <dir> t1,t2,...`, then `python -I tools/montage.py <dir> <sheet.jpg>`.
- The user is the final judge. Send the video and wait for notes.
