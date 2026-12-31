# Short 2 (Ocean Spray / skateboard) progress (resume file)

Engine copied from `../preview1/src` (read only there). Pipeline, from this folder in Git Bash:
```
export TMP=$PWD/tmp TEMP=$PWD/tmp PYTHONDONTWRITEBYTECODE=1
VO=/d/faceless-shorts-home/venv/Scripts/python.exe ; PW=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
$VO src/retime.py ; python src/shots_json.py ; python src/ghosts.py ; $PW src/render.py all ; $VO src/mix.py ; python src/sheet.py
```

- 2026-12-22 retime done: 48.05 s, 19 shots (longest 4.33 s). "Twice." hand-set (FIX in retime.py): whisper put it in the pause.
- 2026-12-22 storyboard in src/shots_json.py (BOARD, CUES); drawings in src/shots.js (19 shots, all new); captions in src/short.js SAY.
- Mascot frames done (src/ghosts.py: s05 shrug, s11 why, s16 plan, s19 who; 350 frames, about 2 min, 4 processes). Fedora is a canvas sprite (assets/sprites) so it can fly off.
- mix.py: own generated groove bed + Wyzowl cues + synthesized hiss/wheels/skid/horn. Audio pass lands at -15.2 LUFS.
- 2026-12-22 DONE: short2.mp4 (1080x1920, 30 fps, 1442 frames, 48.07 s, -15.3 LUFS integrated, h264 + aac) and sheet.jpg (49 frames, one per second).
  Times: mascot frames 2 min; all video frames 70 s (4 Chrome processes); mix + encode about 1 min. Re-render one shot: `$PW src/render.py range A B` (frame numbers = seconds x 30).
- Fixed after the first full look: s04 caption sat on his mouth (face moved up), s03 2020 sign left a sliver at the edge, s07 notes drifted over the label, s17 truck drove backwards, s18 he sat off-screen, s19 juice drops restyled so they read as juice (gloss, drips), hat now falls back on crooked.
- Open: the s19 spray jet is thin for a phone screen; [laughs] on the CEO line has no mascot reaction; Nathan is a generic drawing by design (no approved photo).
- 2026-12-22 coordinator fix: the s19 juice was red beads on nose/beard (read as nosebleed). Now h.splat() in shots.js: one comic splash silhouette
  (lumpy puddle + tapered spikes pointing up/out + loose drops), translucent cranberry pink (#FF7A93) with an opaque thick ink ring and white shine,
  on forehead/eyes; teardrop drips off the hood edges and the hat brim; thicker pink spray jet. Nothing near nose or mouth.
  Re-rendered frames 1314-1441 only (22 s), re-mixed (-15.3 LUFS), short2.mp4 + sheet.jpg overwritten.
