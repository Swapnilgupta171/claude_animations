# Hooded-ghost rig: how to use it

This is a layered rig for the mascot. It runs on Pillow and numpy only, under system Python 3.14. It is for internal use until the source and licence of the reference sheet are confirmed.

| File | What it is |
|---|---|
| `rig.json` | **The data file.** It holds the pose table, eye/pupil/brow/mouth data per pose, hand library with grip points, the wardrobe anchor table, outfits and the stage margins. Coordinates are in **canvas units**: the 1254×1254 art canvas of `gen/`, with y pointing down. |
| `rig.py` | **The API.** `Rig.render_frame(...)`, `Presenter` (small character in a corner, enter/exit), `Sequence` / `render_sequence` (timed spec → frames), `place` / `canvas_to_scene` / `scene_to_canvas`, plus the CLI. |
| `lipsync.py` | Voice and viseme timing. It synthesises Kokoro lines **or** aligns an existing take, then writes `visemes.json`. Run it in the venv `D:\faceless-shorts-home\venv`. |
| `layers/` | All the split parts as transparent PNGs: `body.png` and `tail.png`, `poses/<pose>/` (per-pose body, eye whites, brows, rest mouth, hands), `mouths/3q|front/`, `hands/`, `wardrobe/` (rings come with `_back`/`_front`). |
| `tools/` | Build scripts in order: `build_layers.py` → `mouths.py` → `build_hands_wardrobe.py` → `make_rigjson.py`. `sheets.py` makes the check sheets in `sheets/`. |
| `proof/` | `proof.py` → `rig-proof.mp4` and `presenter_proof.py` → `presenter-proof.mp4`. `seq_example.json` is a sample timed spec. |

## One frame
```python
from rig import Rig
R = Rig(scale=0.6)                      # output px per canvas unit (0.6 ≈ 690 px tall figure)
im = R.render_frame(
    pose='neutral',                     # neutral curious confused skeptical surprised thinking whisper aha reveal front
    mouth='wide',                       # None/'rest' = the pose's own drawn mouth; or closed mbp small wide O smile frown teeth fv
    eyes=dict(look='viewer',            # None = pose default glance | 'viewer' | (x, y) in -1..1 | {'at': (cx, cy)} canvas point
              blink=0.0, lid_u=0, lid_l=0, squint=0,
              brow=0.3),                # -1..1, or (L, R)
    costume='detective',                # outfit name, item key or list: ['fedora', 'magnifier']
    hands={'R': 'pointing'},            # see Hands below
    t=1.25,                             # seconds: drives the tail sway and hand drift
    sticker=False)                      # cream outline round the whole silhouette
# im is an RGBA "stage" image. R.canvas_to_stage(x, y) maps canvas coords into it.
```
`front` is the new straight-to-camera pose. Its pupils are centred, it has no smirk, and its mouths are symmetric.

## Putting it in a 1920×1080 scene
```python
from rig import place, scene_to_canvas
place(scene, im, R, x=600, y=1040, rot=0, scale=1.0)        # canvas point (640, 1180), near the tail tip, lands on (x, y)
look_at = scene_to_canvas(R, 1400, 450, 600, 1040)            # card on screen -> canvas point for eyes={'look': {'at': look_at}}
```

## Presenter mode (small at the bottom, with cutaways)
```python
from rig import Rig, Presenter
pr = Presenter(slot='bottom-right', height=0.28, peek=0.0, margin=0.05)   # bottom-left | bottom-right | bottom-centre
R = Rig(scale=pr.rig_scale)                                               # render at the final size
im = R.render_frame('neutral', mouth=m, eyes=dict(look={'at': pr.scene_to_canvas(R, 760, 430)}), t=t)
pr.composite(scene, im, R, t, enter=(0.7, 'slide'), exit=(3.0, 'drop'))   # enter: slide|pop  exit: drop|pop
pr.visible(t, enter, exit)                                                # False = absent: draw nothing
```
- `peek` (0 to 0.6) hides that fraction of the figure below the frame edge.
- `composite` adds the cream rim and a soft drop shadow.
- Below scale 0.4 the talking mouths grow automatically so lip-sync stays readable. Override this with `render_frame(mouth_boost=...)`.

**Smallest readable size** (from `sheets/small_sizes_1to1.png`, at 1:1 pixels):
- Open and closed rhythm still reads at **15% of frame height** (≈160 px).
- The difference between mouth shapes (O, wide, teeth) reads from about **22–25%**.
- Keep presenter shots at **≥ 25%** when the line matters. 18–20% is fine for reactions.

## Hands
Each side (`L` and `R` = screen left and right) takes one of these:
- `None`: the pose's own drawn hand, if the pose has one. Otherwise no hand.
- `'none'`: no hand.
- A library shape: `relaxed presenting pointing fist whisper chin shrug grip`.
- A dict: `dict(shape, at=(cx, cy), rot, scale, flip, dxy, prop)`.

Library hands are mirrored automatically for the other side (`faces` in `rig.json`). Every hand has a cream rim.

A **held prop** is any wardrobe item with `slot: hand` (magnifier, wand, megaphone, umbrella, foamfinger) in the costume. It goes to its default side and switches that hand to `grip`. The prop's grip point is placed on the hand's grip point. The umbrella is drawn behind the body, and the foam finger replaces the hand.

`skeptical` has crossed arms baked into one layer (`hands.R`). If you give it a library hand, the arms are replaced.

## Wardrobe
Each item in `rig.json → wardrobe` has these fields:
- `slot`: `head`, `eyes`, `mouth`, `neck`, `waist` or `hand`.
- `off`: offset from the slot anchor.
- `w`: width in canvas units.
- `rot`: rotation in degrees, counter-clockwise.
- `pivot`: as a fraction of the item image.
- `z`: one of these layers:
  - `back`: behind the body.
  - `face`: over the face, under the mouth.
  - `neck`.
  - `ring`: back half behind the body, front half in front.
  - `head`.
  - `prop` / `prop_back`: held.
  - `hand`: replaces the hand.

Head, neck and waist anchors are shared, because the hood never moves. Eyes and mouth anchors are set per pose. The beard punches a mouth hole, so the talking mouth stays visible.

Outfits: `plain detective magician beach fan dj announcer oldtimer pool`.

## Lip sync from timed dialogue
```
D:\faceless-shorts-home\venv\Scripts\python.exe lipsync.py lines.json OUT_DIR
```
- `lines.json` is a list of `{"id", "text", "speed", "voice"}` to synthesise with Kokoro, or `{"id", "text", "wav"}` to align an existing take, for example the owner's clone.
- It writes `OUT_DIR/visemes.json` with per-line `words` and `visemes` (`[t0, t1, shape]` in seconds from the start of that line's wav).
- Whisper base.en (local, `D:\cluade-animations\models`) supplies the word timing. espeak supplies the phonemes. M, B and P always close the lips for at least 2 frames.

## Timed sequences (what a pipeline agent should use)
```
python rig.py sequence proof/seq_example.json OUT_FRAMES_DIR --scale 0.5                 # transparent PNG frames
python rig.py sequence spec.json OUT --scale 0.5 --plate plate.png --mp4 out.mp4          # quick check over a plate
```
In the spec, `keys` set pose, costume, look, hands and brow from time `t` onward. `look` eases over `look_ease` seconds. `blinks` is `"auto"` or a list. `lines` places voice lines from `visemes.json`. See the `Sequence` docstring.

## CLI
```
python rig.py list
python rig.py frame out.png --pose aha --mouth wide --look at:1500,400 --costume magician --handL fist --sticker
```

## Rebuilding
Rebuild only if the `gen/` art changes. It takes about 2 minutes and runs on system Python:
```
python tools/build_layers.py ; python tools/mouths.py ; python tools/build_hands_wardrobe.py ; python tools/make_rigjson.py ; python tools/sheets.py
```
`make_rigjson.py` rewrites `rig.json` from its own tables. Copy any hand edits of `rig.json` into those tables first.
