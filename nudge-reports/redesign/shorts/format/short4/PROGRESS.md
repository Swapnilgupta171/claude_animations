# Short 4 ("Nobody Tells You It's an Ad", affiliate-link disclosure) progress (resume file)

Engine copied from `../short3/src` (read only there). No real photos in this Short: `src/photo.js` is a stub (no credits).
Pipeline, from this folder in Git Bash:
```
export TMP=$PWD/tmp TEMP=$PWD/tmp PYTHONDONTWRITEBYTECODE=1
VO=/d/faceless-shorts-home/venv/Scripts/python.exe ; PW=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
$VO src/retime.py ; python src/shots_json.py ; python src/ghosts.py ; $PW src/render.py all ; $VO src/mix.py ; python src/sheet.py
```

- 2026-12-22 retime done: voice 04-affiliate.mp3 -> 44.86 s, 17 shots (longest s06 3.80 s, shortest s14 1.23 s). No hand fixes needed.
- shots_json.py BOARD/CUES (17 shots), short.js SAY + SHAKE, ghosts.py S (s05 fine, s07 whisp, s11 why detective, s17 mine outro; 332 frames, 1.8 min), shots.js (17 new drawings; helpers creator/blender/link/page/tally), mix.py (own lounge groove + Wyzowl cues + synthesized blender whir; audio pass -15.0 LUFS) all written.
- Stills checked (tmp/check1.jpg); layout fixes applied (s01 9/10 banner, s05 sign below face, s07 10.49% tag, s08 board/7% star, s15 viewer lower).
- 2026-12-22 DONE: short4.mp4 (1080x1920, 30 fps, 1346 frames, 44.87 s, -15.1 LUFS integrated, h264 + aac) and sheet.jpg (45 frames, one per second).
  Second pass filled the empty lower thirds: s01 tally + 9/10 under the caption, s04 creator big in the foreground, s06 ten "?" slots, s08 big 7%, s09 caveat tag, s10 TEXT ONLY stamp (yellow).
  Times: mascot frames 1.8 min (4 processes); all video frames 114 s (4 Chrome processes); mix + encode about 1.3 min. Re-render a range: `$PW src/render.py range A B` (frame = seconds x 30), then `$VO src/mix.py`.
- Open: s07 faces are small (taped mouths read only on a phone held close); s12 rosette text is tiny (caption carries the word); s14 and s07 are short shots (1.2 s, 1.6 s) because the lines are; s17 bouncing arrows sit near the right-edge button zone (decoration only).
- Gotcha: editing JS with PowerShell Get-Content -Raw/Set-Content mangles UTF-8 (a BOM turned into junk and broke shots.js). Edit with the Edit tool or Python.
