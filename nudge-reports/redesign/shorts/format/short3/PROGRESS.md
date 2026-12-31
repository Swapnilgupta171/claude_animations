# Short 3 (Expedia / IShowSpeed, "The new way brands are buying streamers") progress (resume file)

Engine copied from `../short2/src` (read only there), photo.js trimmed from `../preview1/src/photo.js`, photo cut-outs copied to `photo/`.
Pipeline, from this folder in Git Bash:
```
export TMP=$PWD/tmp TEMP=$PWD/tmp PYTHONDONTWRITEBYTECODE=1
VO=/d/faceless-shorts-home/venv/Scripts/python.exe ; PW=/d/cluade-animations/papercraft-lab/.venv/Scripts/python.exe
$VO src/retime.py ; python src/shots_json.py ; python src/ghosts.py ; $PW src/render.py all ; $VO src/mix.py ; python src/sheet.py
```

- 2026-12-22 retime done: 48.99 s, 20 shots (longest s12 4.30 s). Hand fixes in retime.py TFIX (trimmed-voice seconds): "And/gave", "2026." end, "They/make", whisper "They/also", "The clips".
- shots_json.py BOARD/CUES written (20 shots). short.js SAY + SHAKE written. photo.js: Speed cut-out, card(), real-face clip tiles, credits.
- NEXT: src/shots.js (all 20 drawings), ghosts.py S (s08 insane, s11 well, s13 why, s20 vac + sunglasses sprite), mix.py CUES + bed, render, sheet.
- shots.js (20 drawings), ghosts.py (s08 insane, s11 well, s13 why, s20 vac; sunglasses sprite drop), mix.py (own island groove + Wyzowl cues + synthesized shred/surf/cart/swirl) written. Mascot frames done (413, 2.5 min). Audio pass -15.1 LUFS.
- Stills checked twice (tmp/check1.jpg, check2.jpg); layout fixes applied (credit/source collisions, tag, war-room, screen heights).
- NEXT: full render ($PW src/render.py all), mix, sheet, look at frames.
- 2026-12-22 DONE: short3.mp4 (1080x1920, 30 fps, 1470 frames, 49.0 s, -15.1 LUFS integrated, h264 + aac) and sheet.jpg (49 frames, one per second).
  Times: mascot frames 2.5 min (4 processes); all video frames 126 s (4 Chrome processes); mix + encode about 1.7 min. Re-render a range: `$PW src/render.py range A B` (frame = seconds x 30), then `$VO src/mix.py`.
- Fixed after the first full look: hook frame 0 now shows the phone fully up (rise pre-rolled); outro mitten moved off the photo card.
- Open: s07 COMMUNICATIONS nameplate sits just above the same caption word (busy); s18 snipped bits are small; the rig's lei shows a small seam on the outro; the mascot's free hand floats (rig style).
