# Motion proof: how to run and reuse it

`sample.mp4` is 14.2 s, 1080x1920, 30 fps. `sheet.jpg` has one frame per second. This is a sample, not the kit.

## Run (Git Bash, from this folder)
```
export TMP=$PWD/tmp TEMP=$PWD/tmp PYTHONDONTWRITEBYTECODE=1
VO=/d/faceless-shorts-home/venv/Scripts/python.exe ; PW=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
$VO src/voice.py                  # Kokoro lines -> vo/*.wav
$VO src/tl.py                     # places the lines -> assets/voice.wav, timeline.json (words, visemes)
python src/ghosts.py [shot...]    # mascot body frames + prop sprites -> assets/g, assets/sprites
$PW src/render.py 2.8 9.0         # stills at those seconds -> tmp/s_NNNN.jpg
$PW src/render.py range 54 104    # only these frames -> frames/
$PW src/render.py all             # every frame -> frames/
python src/mix.py                 # bed + SFX + voice, loudness, encode -> sample.mp4
python src/grid.py out.jpg 5 360 frames/0000.jpg ...   # time-stamped check sheet
```
Times on this PC when it was otherwise fairly quiet: mascot frames about 1 min (324 frames), all video frames about 2 min (426 frames, 6 Chrome processes), mix and encode about 40 s. With other agents rendering, 50 frames took 38 s. Frames with motion blur are drawn 14 times, so they are the slow ones.

## Parts
| File | What it is | Reuse |
|---|---|---|
| `src/draw.js`, `src/scenes.js` | Copies of the approved look in `../src`. Refresh by copying | As is |
| `src/motion.js` | Easing and keyframes (`kf`, `bump`, `wobble`), camera (`push`, `zoomTo`), acting clip tiles (`liveTile`), `mascot()` and hands (`hnd`, `sprite`), word-timed `captions()`, frame capture with motion blur | As is |
| `src/shots.js` | The five shots. Every function takes absolute seconds. Beat times are the constants above each shot | Copy and edit per video |
| `src/show.js` | The edit: shot order, transitions, `CAPS` caption table, `BLUR` ranges, `SHOTS` mascot shot names | Rewrite per video |
| `src/tl.py` | Line placement and hand-checked word times | Edit the `L` list |
| `src/ghosts.py` | Mascot performance: pose, look, brow, lids, blinks, costume per shot in `SHOTS`. Mouth comes from the visemes | Edit the `SHOTS` table |
| `src/mix.py` | `CUES` (time, sound, dB, rate; lands on each sound's own sync point), `bed()`, `GAIN`, `TARGET` loudness | Edit the lists |

## Things to know
- Whisper starts words 0.1-0.2 s early on these very short lines, so `tl.py` uses times read off the loudness curve. Do the same for new lines, or captions pop early.
- Mascot bodies are rendered without hands. Hands and props are moved in the canvas, so they travel instead of jumping when the pose changes.
- If you retime a mascot shot, change it in `ghosts.py` and `shots.js`, then rerun `ghosts.py` for that shot.
- Scissor snips are computed: `CUT(n)` in `shots.js` and the same formula in `mix.py`. Change both together.
- The transitions here are a showcase (phone flip, swipe up, zoom through the camera, picture cut in half). `FORMAT-SPEC.md` asks for hard cuts by default and one object wipe at most per Short.
