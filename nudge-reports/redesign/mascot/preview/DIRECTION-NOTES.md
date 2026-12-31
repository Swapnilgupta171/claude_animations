# Mascot direction preview: notes (2026-12-22)

**File:** `preview-20s.mp4`. It is 1920x1080, 30 fps, 20.3 s, with voice, SFX and a light synthesized bed. It peaks at -1.4 dBTP and was normalised to -15 LUFS. It is an internal test only, because the character's source and licence are still unconfirmed.

## What it shows (timeline)
| Time | Mode | What happens |
|---|---|---|
| 0.0–7.3 | **Asking** (yellow tag) | The ghost springs up next to the feed-wall plate. A thought bubble shows the viewer's thought: a controller with "GTA 6 / never played", then a streamer icon with "Speed / never watched", then "???". Poses go curious → skeptical → confused → surprised, and each change has anticipation and overshoot. On "full of both?" 16 placeholder tiles flood the phone. |
| 7.3–8.0 | Costume change | A poof cloud with sparkles. The ghost shrinks out and pops back in a fedora and fake beard. The background cuts to the detective board under the cloud. |
| 8.0–13.1 | **Answering** (teal tag) | "Okay. Let's look closer." The infographic card "What your feed shows" builds in time with the line: you watched 1 tile, everyone else watched a stack, and an arrow points to "your feed". A source chip appears under the card. |
| 13.1 | **The jolt** | A one-frame white flash, a slam, RGB split, shake and a punch-in. The medium then switches: the orange halftone split plate, paper grain, a black print border, and the animation drops to **on twos** (15 fps drawings). The music stops dead. The ghost is now dressed as a magician (top hat and bow tie). |
| 13.9–20.3 | Trick reveal | Whispers "But this? It wasn't an accident." under a spotlit CLIP tile. On "It's a clip." it bursts into 12 copies. Ends with the smirk pose: "Want to see the trick?" plus a "next: how the trick works" tag. |

The ghost lip-syncs every line through code-drawn mouths. It blinks 7 times and floats in an idle bob and sway. Its scale and tilt also respond to the voice.

## How it's built (`work/`, reusable)
- `analyze_faces.py` + `rig_masks.py`: these find each pose's baked mouth and eye whites automatically, using connected components on the black face, and write `masks/*.npy` and `rig.json`. The component ids were picked by hand, once per pose.
- `rig.py`: the `Rig.draw(pose, mouth, blink, outfit)` class. It paints the baked mouth black, draws one of 7 mouths (closed, small, mid, wide, O, E, smile) at 4x for anti-aliasing, and handles blink lids. It places wardrobe items from an anchor table (`WARDROBE`) and adds a cream sticker rim so the black hands read on any background. With no mouth it falls back to the pose's own baked mouth (the "rest" expression).
- `voice.py`: Kokoro `am_fenrir` (in the venv `D:\faceless-shorts-home\venv`). It writes the lines plus a 30 fps energy and zero-crossing track that drives the mouths.
- `render.py`: the timeline, layers and camera, piped to ffmpeg. `python render.py stills 1.2 6.3 …` writes check frames.
- `mix.py`: the bed, Wyzowl CC0 cues, voice and loudnorm, then the final mux.
- A full rebuild takes about 4 min: `venv python voice.py` → `python render.py` → `python mix.py`.

## What the rig needs to be built properly
1. **Mouth set as art, not code.** The code mouths work, but they look cleaner than the hand-inked art. Commission or draw 8 mouths (rest, closed, small, mid, wide, O, E/teeth, F/V) in the same line weight, as transparent PNGs with a pivot. Also add a front-facing mouth for direct address.
2. **Split layers.** Body/hood, face void, each eye (white plus pupil), brows, each hand, tail. With today's flattened poses I can't move the pupils (eye-direction is the strongest "conversation" tool), sway the tail on its own, or swap hands. A centred straight-to-camera eye set is missing (CHECK.md #2).
3. **Anchors per pose.** Head-top (hats), chin and mouth centre (beard, mouth), neck (bow tie, scarf, lei), each hand grip point (wand, magnifier, megaphone). Hats sat fine on all 9 poses with one shared anchor because the hood never moves. Hand props are a different case: they can't be placed without a grip anchor per pose, so the magnifier and wand are unused here.
4. **Back and front halves** for the scarf, lei and swim ring (not tested).
5. **Hand rim.** I used a 6 px cream sticker outline around the whole silhouette. It works on orange and would on dark plates, so bake it into the rig as standard.
6. **Phoneme lip sync.** The current sync follows loudness plus a brightness guess. It reads fine at this pace but misses closed lips on M/B/P. A phoneme timing pass (e.g. from Whisper word timings plus a phoneme dictionary) would fix it.

## What looks weak, and why
- **Beard plus mouth:** the code mouth sits on top of the beard. It reads as a "fake beard" joke, but the beard also hides the "thinking" chin-hand. Pick props that don't cover the mouth zone, or make a beard with a mouth hole.
- **Poses are pops, not motion.** The anticipation and overshoot hide the swap, but hands and eyes teleport between poses. Layered parts (rig point 2) are the fix.
- **The detective board is never used.** Its polaroids stay blank and the card covers it. Either pin cards onto the board, or use the plain cream plate for answering mode.
- **The poof cloud** is one flat blob and could use more puffs or a dust-trail cycle.
- **The voice is Kokoro**, which is flat in the asking lines. The owner's clone plus per-line emotion should make the asking/answering contrast audible, not just visible.
- **The music bed** is a quick synth placeholder.

## Honest verdict
**The mix works, with one condition.** The asking/answering switch reads instantly: the bubble with "???" means "your question", and the teal card plus source chip means "my answer". The yellow/teal/black mode tags make the switch explicit. The costume change gives each section a reason to exist. The jolt is the strongest moment, because three things change at once: the plate, the drawing frame rate and the silence. It feels like the trick is being exposed. The condition is the rig: flat poses carry a 20 s test, but over 8–12 minutes the teleporting hands and fixed eye direction will get repetitive. Build the layered rig (points 1–3) before the full video, and keep this preview's timing grammar: a new picture every 2–3 s in asking mode, card builds in answering mode, one jolt.
