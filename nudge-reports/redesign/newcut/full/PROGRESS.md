# Full video preview: progress log

Job: build the whole video "Why the Algorithm Keeps Showing You IShowSpeed and GTA 6" as a browser preview (no render).
Deliverables: `preview-full.html` (plays with sound), `storyboard-full.jpg`, a report. Owner reviews before any render.

## Open it
- Server: `python D:\cluade-animations\studio\editkit\preview\serve.py` (port 8800, root D:\cluade-animations)
- Player: http://127.0.0.1:8800/nudge-reports/redesign/newcut/full/preview-full.html
- Review page with notes: http://127.0.0.1:8800/nudge-reports/redesign/newcut/full/review/index.html
  (notes save to `review/notes/notes-full.json`)

## Layout (newcut/full/)
- `src/timing.py`  gaps/holds per line -> `assets/timeline.json` + `tmp/voice_track.wav` (from `voice/voice.json`; a new voice = rerun this, then capture + mix).
- `src/prep.py`    clips -> `assets/vid/*.mp4` (muted); pages/photos/quote crops -> `assets/img/`.
- `src/sprites.py` ghost sprites -> `assets/ghost/`.
- `src/engine.js`  engine + helpers. `src/seg0.js` (cold open, title, promise), `seg2` (how it got to you), `seg3` (why it keeps landing),
  `seg4` (the turn), `seg5` (the test), `seg6` (back to your feed), `seg7` (the question), `src/player.js` (loop, seek, boot). Scenes chain by end-time constants.
- `src/shell.html` + `src/build.py` -> `preview-full.html`.
- `src/capture.py` headless Chrome over the server: `tmp/cues.json` + frames.  `src/mix.py` (faceless venv python) cues -> `assets/mix.mp3`.
- `src/sheet.py` -> `storyboard-full.jpg`. `src/mkreview.py` -> `review/index.html`. `src/contact.py` quick contact sheets.

Rebuild order: timing.py -> build.py -> capture.py (cues) -> mix.py -> capture.py tmp/frames scenes -> sheet.py
Python: `D:/faceless-shorts-home/venv/Scripts/python.exe` for timing/mix (scipy/numpy); `D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe` for capture (Playwright); plain `python` for build/sheet/contact.
Never edit the .js files with PowerShell Get/Set-Content (it breaks the UTF-8). Use Python with encoding='utf-8' or the Edit tool.

## Status (2026-12-22)
- [x] timing (8:18.4, 115 lines)  - [x] prep (21 clips, pages, quote crops)  - [x] sprites  - [x] scenes seg0-seg7 (77 scenes, 9 chapters)
- [x] build  - [x] cues + mix (-15 LUFS, no missing SFX)  - [x] frame checks (contact sheets in tmp/)  - [x] storyboard  - [x] review page
- [x] verified in the browser pane: loads, chapters (9), audio 499 s, seek renders, review page mounts
- Waiting on: owner's notes. No render until the owner says so.

## Notes
- No $ figures on screen: Digiday clipping quote, Content Rewards Speed head/quote, CNBC Stanley headline and the Kelley Drye quote box are NOT used.
  The cnbc_stanley and contentrewards_gta6 crops show only their box (padv 0 / small), which has no figure.
- Line 25 card says "Nov 6, 2026 stream ... (not the Shanghai stream from the opening)". Line 59 keeps ALLEGED + "nothing proven".
- Round 2's Short is our own labelled drawing; the King of Meat footage is labelled as the game's own trailer, not the Short.
