# Rig notes (2026-12-22)

Internal only. The reference sheet's artist and licence are still unconfirmed.

## What I built
- **Split layers from the flat art, not redrawn.**
  - The nine poses share the master hood, so I took the union of every pose's black face void and used it as one canonical void.
  - Everything cream inside the void is a face feature: eye whites, brow and lid strokes, the mouth. Everything else is body.
  - `body.png` is the master with the void inked solid. Poses whose void outline differs (a brow stroke that reaches the void edge) get their own `poses/<pose>/body.png`, baked at full resolution so there is no seam after scaling.
  - The tail is cut at y=880 into `tail.png` and swayed with a travelling-wave warp that is zero at the cut, so the join never shows.
- **Eyes.**
  - The eye white is the convex hull of the cream eye shape, which removes the baked pupil. It keeps the drawing's own anti-aliased edge.
  - The pupil is an ellipse sized from the pose's measured pupil. It moves with `look`, is clipped to the white, and is foreshortened a little when looking sideways.
  - Upper and lower lids are curved ink masks. When the eye is closed, a cream lash line is drawn.
  - Brows are the pose's own strokes and move with `brow`, clipped to the void.
  - The pose's baked glance is kept as the default; `look='viewer'` overrides it.
  - The new `front` pose has centred pupils, a closed neutral mouth and symmetric mouths.
- **Mouths.** There are 9 vector shapes in the character's own grammar: flat cream shapes cut into the black void, crescent tapers, and a few ink detail lines (tongue, teeth gap).
  - The shapes are closed, mbp, small, wide, O, smile, frown, teeth and fv.
  - Each comes in a 3/4 version (tilted, far corner compressed) and a front version.
  - The pose's original drawn mouth is kept as `rest`.
  - **mbp** is a flat pressed line with little `)(` cheek tucks, so the closure on M, B and P reads differently from a plain closed mouth.
- **Hands.**
  - Pose hands are extracted per pose: black components that are new compared with the master, re-cut as clean silhouettes with a 7 px cream rim.
  - The 8 D-hands form a library. The stick was removed from `grip` by a morphological opening, and its centre is the grip point.
  - Each library hand knows which screen side it was drawn for, and is mirrored on the other side.
- **Wardrobe.**
  - Anchor table for all 16 items, with slot, offset, width, rotation, pivot and z.
  - The lei, swim ring and scarf are split into back and front halves at the hole's centre line, with a 6 px blend.
  - The props have measured grip points and handle axes.
  - The beard punches a mouth hole, so lip-sync shows through it.
- **Lip sync.** Whisper gives word timing. Each word's time is shared out over its espeak phonemes by weight. Phonemes map to visemes, and M/B/P get a hard closure of at least 2 frames. It works on Kokoro lines or on any existing wav, such as the owner's clone later.
- **Presenter mode**, added after the owner's direction that the mascot is usually small at the bottom of the frame and sometimes absent:
  - Slots: bottom-left, bottom-right and bottom-centre.
  - Height as a fraction of the frame, with a 5% safe margin, and an optional peek where the frame bottom crops the figure.
  - Enter by slide or pop; exit by drop or pop; absent outside those times.
  - Cream rim and soft drop shadow.
  - Scene-to-canvas eye aim at content-area points.
  - Auto mouth boost below scale 0.4.
  - Shown in `presenter-proof.mp4` (6.8 s). I kept it separate so `rig-proof.mp4` stays within the 10–12 s brief.

## Collision report (from `sheets/wardrobe_each.png`, `outfits.png`, `hats_on_poses.png`)
- **Hats** (fedora, top hat, cap, sun hat) sit on the hood in all nine poses with one shared anchor. There are no collisions, because the hood never moves.
- **Headphones collide with the eyes.** The left cup overlaps the left eye's outer edge, and the right cup covers part of the right eye in thinking and reveal. The hood is only slightly wider than the face, so cups drawn at this size cannot sit beside it. Needs a redraw (see below) or a narrower pair.
- **Beard covers the mouth area and the chin hand.** The mouth is solved by the punched hole. The chin hands in curious and thinking still go under the beard, so don't combine the beard with those poses.
- **Sunglasses** hide the eyes completely, so `look` and blinks do nothing. That is fine for a gag, but don't put them on during an eye-direction beat.
- **Foam finger and megaphone** sit next to the face on the right side. With `aha` or `whisper` the pose's own R hand is replaced, which is expected. The megaphone bell touches the hood edge, which reads fine.
- **Umbrella** is drawn behind the body, held in the L hand. Its canopy overlaps the hood's left side, but it reads as being held behind.
- **Pointing hand (library)** points up and outward. It cannot point down or across the body without `rot`. Use `rot` from −40 to 40.
- **Skeptical** has its crossed arms as one layer. Any hand override removes the crossed arms entirely.

## Readability (small sizes)
From `sheets/small_sizes_1to1.png` (1:1 pixels, over a mid-grey "footage" background, with cream rim):
- The rhythm of open and closed mouths reads at **15% of frame height** (162 px).
- Shape identity reads from **22–25%**: O versus wide versus teeth.
- mbp versus closed only reads from about **30%**.
- So: use ≥ 25% for lines that matter, 18–20% for reactions, and don't go below 15%.
- Eyes and pupil direction read well even at 15%, because the whites are big. Eye direction is the strongest small-size tool.

## What is still weak (honest)
1. **Brows in surprised and aha.** The left brow touches the void edge, so it became part of that pose's static body and does not move with `brow`. Brow motion there is right side only.
2. **The grip hand's** fist edge is a little ragged where the stick was removed (small notches between the knuckles at 1:1, close up). Fine at 0.5 scale, visible on a close-up.
3. **The 'front' pose is only half new.** Its eye shapes are the neutral 3/4 eye whites, so the left eye keeps a slightly heavy lid. A true symmetric face needs new art.
4. **Poses still swap, they do not blend.** Eyes, mouth and hands are continuous across a pose change only when the two poses have similar eye shapes. Eye-white shapes jump at a pose change. The bounce in the proof hides it. A real fix needs in-between eye shapes or morphing hull polygons, which would be possible because the whites are now convex shapes.
5. **Mouth shapes are clean vectors**, which is closer to the art than the preview's code blobs, but they have no line-weight wobble. The art has none either, but its curves are hand-drawn. They read as on-model at normal size.
6. **The lip-sync is phoneme-proportional within Whisper word spans, not true forced alignment.** Long words can drift by a frame or two. Whisper word boundaries on Kokoro audio were good in all 4 test lines. The first try hallucinated repeated words when given the text as a prompt; that is fixed by trimming to the script's word count.
7. **The poof** in the proof is functional but simple. Its fading puffs leave faint ring outlines for a few frames.
8. **Library hands have no wrist or arm.** That is in the style, since the pose hands also float. Fast hand moves will still look like floating mittens, so animate them with eases and overshoot, not linear.
9. **The tail sway is a horizontal shear only**, with no secondary squash. It reads as a lazy wave, fine for idle but not for a whip.

## What I'd regenerate with an image model (prompts)
Keep the same style lock as `gen/prompts.md`: thick black ink outline, flat cream (#FDECD6) hood, black face void, no shading, transparent PNG, 1254×1254, same origin as `A-master/master.png`.
1. **Front-facing eye set**, the biggest win for direct address. "Hooded ghost from the attached master, face void only, two symmetric oval cream eye whites with NO pupils and NO brows, looking straight at the camera, same void outline and position as the master, transparent background." I would hull-extract these exactly like the others, and the rig draws the pupils.
2. **Headphones that wrap the hood.** "Yellow over-ear headphones sized to sit on the OUTSIDE of the attached hood, band following the hood's top curve, cups below the hood's widest point, drawn as a back half (band) and a front half (cups)."
3. **Clean grip hand without a stick.** "The attached black mitten hand gripping, empty fist with a round tunnel through it, no stick, cream finger lines as in the original."
4. **Brow strokes as separate layers** for surprised and aha. "Same face, eye whites removed, only the cream brow strokes" would let them move.
5. **Optional: in-between eye shapes** (half-surprised, half-skeptical) to soften pose swaps.
6. **Optional: a longer-handled magnifier.** CHECK.md #6 says it reads as a hand mirror.

## Packages
Nothing new was installed. Runtime is Pillow plus numpy (system Python 3.14). `lipsync.py` uses the existing venv (kokoro_onnx, faster_whisper, scipy, espeak via phonemizer) and the local Whisper model at `D:\cluade-animations\models`. If scipy were in system Python, the build tools could use it, but I wrote a small run-length labeller (`tools/cc.py`) instead.
