# Short 5 ("How To Make An Ad That Doesn't Look Like One", the Polymarket lawsuit) progress (resume file)

Engine copied from `../short4/src` (read only there). No real photos: `src/photo.js` is the stub.
Pipeline, from this folder in Git Bash:
```
export TMP=$PWD/tmp TEMP=$PWD/tmp PYTHONDONTWRITEBYTECODE=1
VO=/d/faceless-shorts-home/venv/Scripts/python.exe ; PW=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
$VO src/retime.py ; python src/shots_json.py ; python src/ghosts.py ; $PW src/render.py all ; $VO src/mix.py ; python src/sheet.py
```
Stills: `$PW src/render.py 1.5 3.4 ...` -> tmp/s_NNNN.jpg. Re-render a range: `$PW src/render.py range A B` (frames).

- 2026-12-22 retime: voice 05-polymarket.mp3 -> 49.51 s, 21 shots (e2+e3 together = s13 4.60 s; rule cards s08/s10/s12 about 1 s). Longest 4.60 s.
- shots_json.py BOARD/CUES, short.js SAY/SHAKE (+ source slip no longer re-slides when the next shot has the same label), ghosts.py S (s03 law, s13 wsp, s14 alg, s17 why, s21 out; 472 frames, 2.3 min) written.
- shots.js: 21 new drawings (tmp/body5.js is the Short 5 part; src/shots.js = short4 generic helpers + that). Helpers: adGuy (the AD character + disguise), board (ALLEGED sketch board), rule, guide, sphone, site (generic betting site), views, cal.
- Content limits: court never named on screen (source slip = "THE COMPLAINT (CONSUMER GROUP), JUNE 2026"); audit line sourced FRONT OFFICE SPORTS, 26 JUN 2026; the betting site is a generic yellow/cream screen labelled BETTING SITE, no brand name drawn (the name appears only in captions, as spoken).
- Stills checked twice (tmp/check1.jpg, tmp/check2.jpg): fixed calendar duplicate 2026 (now a marker circle), lawsuit doc off the BETTING SITE label, s11 DAY strip hidden after the zoom, s13 word spacing, outro layout; cork boards got pinned scraps + red string in the empty lower third. src/shots.js is now the master (tmp/body5.js is the first draft).
- 2026-12-22 FIRST COMPLETE CUT: short5.mp4 (1080x1920, 30 fps, 1485 frames, 49.51 s, -15.1 LUFS) + sheet.jpg. Render 119 s (4 Chrome), mix+encode 80 s, mascot 136 s. mix.py: own groove (full / dark under the claims / stop before the turn / light / full / stop before 'normal' / chord on 'person') + Wyzowl cues.
- Cork lower-third scraps now vary per shot (seeded by shot number); only neutral marks (?, !, WHO?) and our AD/guide, never a claim figure in colour. s05 marchers moved in from the left edge.
- 2026-12-22 DONE (v1): short5.mp4 re-encoded after the cork fixes (frames 226-995 re-rendered, 69 s). ffprobe: h264 yuv420p 1080x1920, 30 fps, 1485 frames, 49.51 s, aac; ebur128 -15.2 LUFS integrated. sheet.jpg 50 frames.
- Open / weak spots: s21 pointing hand sits across the ghost's face and points down-right rather than clearly at the AD (try H('pointing', ...) with another rotation/position in ghosts.py, then `python src/ghosts.py s21`, `$PW src/render.py range 1395 1485`, `$VO src/mix.py`). Rule cards s08/s10/s12 and s02/s03 are short (0.9-1.4 s) because the lines are. "whispers" tag before a quote mark is not parsed by retime tags() (acting is set by hand in ghosts.py, so no effect). The cork boards share one background for 10.6-33.2 s (pictures inside change every 1-4 s; lower-third scraps vary per shot).
- 2026-12-22 FIX (coordinator note): s21 pointing hand moved clear of the face, out to the right at the AD (ghosts.py H('pointing', 1040, 580, -45); ghost x 330, AD at x 910 y 760 s .75). Re-rendered s21 only (mascot 105 frames 75 s, video frames 1395-1484 14 s), re-mixed (-15.2 LUFS), sheet redone. ffprobe: 1080x1920, 30 fps, 1485 frames, 49.51 s. Frames checked: tmp/check4.jpg, tmp/check5.jpg. The s21 weak spot above is closed.
