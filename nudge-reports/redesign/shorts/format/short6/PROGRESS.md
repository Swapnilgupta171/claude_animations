# Short 6 "Why TikTok Figures You Out in 2 Hours": preview (resume file)

Browser preview only. No video render, no mp4. Owner confirms after watching before anything is rendered.

## Open it (server on port 8800, root D:\cluade-animations)
- Player: http://127.0.0.1:8800/nudge-reports/redesign/shorts/format/short6/preview.html (Space plays; arrows step; "Phone UI zones" shows what the Shorts interface covers)
- Review with timed notes and frame marks: http://127.0.0.1:8800/nudge-reports/redesign/shorts/format/short6/review/ (notes save to `review/notes/notes-short6.json`)
- Storyboard: `storyboard.jpg` (one frame per shot, with the line and what happens)

## How it is built
- `preview.html` loads `src/draw.js` (the approved look, copied from short5), `src/kit.js` (engine), `src/shots.js` (this Short), `src/player.js`.
- `kit.js` reads `voice/voice.json` at load: lines are laid end to end (`SHORT.timing`: lead, gap, pauses before lines, tail), shots start on their first word, captions pop per word, SFX land on words, the mascot's mouth follows the visemes. The sound (voice + Wyzowl SFX from `/studio/sfx/wyzowl/` + a bed made in code) is mixed in the browser and normalised to -15 LUFS.
- **New voice (ElevenLabs):** put one wav per line in `voice/` with the same ids and a `voice.json` of the same shape (`words`, `visemes`, `dur`), then reload. Nothing else to edit, as long as the words match the script (captions fall back to automatic 2-word groups and warn in the console if a line's word count changes).
- Mascot sprites: `python -B src/sprites.py` (system python, rig read only) -> `assets/ghost/` (6 states x 8 mouths + hand/magnifier sprites). About 4 min.
- Checks: `D:/cluade-animations/papercraft-lab/.venv/Scripts/python.exe -B src/capture.py sheet | check .5 | stills t.. | mix | perf` (headless Chrome over the server). `tmp/` is scratch.

## Status 2026-12-22
- 19 shots, 46.9 s with the Kokoro stand-in voice. Mix: -15.0 LUFS integrated (browser BS.1770 and ffmpeg ebur128 agree), peak -1.2 dBFS, 31 SFX cues.
- Draw time in a real animation loop: median 6.9 ms, max 26 ms over all 1406 frames (none over 33 ms); the 100-person hook uses cached sprites. Playback and seeking tested in headless Chrome.
- Facts on screen: 100 bots, birthday + location, under two hours, about 30 minutes after the first rewatch, 93% of 224 videos, TikTok's reply (paraphrased, no quote marks). Source slip: "WSJ TEST, VIA TUBEFILTER, JUL 2021". No app logo or real interface.
