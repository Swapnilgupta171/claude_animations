# Short: "She Isn't Real. She's a Hair Oil Ad." (browser preview 1, 22 Dec 2026)

Watch: http://127.0.0.1:8800/nudge-reports/redesign/shorts/format/short-aiwomen/review/index.html
(player alone: `preview.html`; storyboard: `storyboard.jpg`; notes save to `review/notes/notes-short.json`).
Nothing is rendered. Render only after the owner confirms.

## Rebuild (Git Bash, from this folder, `export TMP=$PWD/tmp TEMP=$PWD/tmp`)
1. New voice: put the wavs where `src/timing.py` reads them, then `/d/faceless-shorts-home/venv/Scripts/python.exe -B src/timing.py` (all timing follows the voice).
2. `python -B src/build.py` → preview.html
3. `/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe -B src/capture.py` (exports SFX/music cues; add `tmp/fN every:1` for frames)
4. `/d/faceless-shorts-home/venv/Scripts/python.exe -B src/mix.py` → assets/mix.mp3 (-15 LUFS)
5. `python -B src/mkreview.py` (review page), `python -B src/sheet.py` (storyboard; it prints the capture command if frames are missing)

## Files
- `src/shots.js` the eight shots, captions spec (SAY in engine.js), SFX and music cues
- `src/engine.js` drawing helpers, mascot, captions, video slots; `src/draw.js` copied from short5
- `src/sprites.py` ghost sprites (rig read-only) → assets/ghost
- `src/prep.py` reel copy (muted 720p) and freeze stills; `src/reel_words.py` word times of the reel
- Real page capture: once approved, save it as `assets/img/page_muse.jpg` and rebuild; it replaces our typeset card.
