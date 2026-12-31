# Short 7 "The Truth Behind The Viral Stanley Cup Car Fire": preview (resume file)

Browser preview only. No video render, no mp4. Owner confirms after watching before anything is rendered.

## Open it (server on port 8800, root D:\cluade-animations)
- Player: http://127.0.0.1:8800/nudge-reports/redesign/shorts/format/short7/preview.html
- Review with timed notes: http://127.0.0.1:8800/nudge-reports/redesign/shorts/format/short7/review/ (notes save to `review/notes/notes-short7.json`)
- Storyboard: `storyboard.jpg`

## How it is built
Same engine as short6 (`src/draw.js`, `src/kit.js`, `src/player.js`, `src/capture.py` are copies of short6's). Only `src/shots.js` and the sprite states in `src/sprites.py` differ. A new voice: replace `voice/*.wav` + `voice/voice.json` (same ids and shape) and reload.
Sprites: `python -B src/sprites.py` (system python) -> `assets/ghost/` (aha, skep, tophat, big, detm, det, detR).

## Status 2026-12-22
- 19 shots, 48.2 s with the stand-in voice. Mix -15.0 LUFS (browser and ffmpeg agree), peak -1.2 dBFS, 33 SFX cues. No caption word-count warnings.
- Drawn, no photos. Generic tumbler and generic store banner: no brand logos or product shapes. "TikTok" and "Target" only appear as spoken-word captions.
- NOTES.md weak spots handled: the car is shown burned out in morning light, never on fire, no smoke; the cup sits in the cupholder (seen through the window), never lifted out.
- Never says or shows the video was paid: the "PAID?" folder is empty and stamped NOTHING FOUND, matching the line "I found nothing that says the video was paid for".
- Owner decisions: the sales chart shows $73M (2019) and $750M (2023, dashed, labelled PROJECTED, "according to CNBC"). These are the spoken numbers, but the long video kept $ figures off screen. Remove the two value tags if that rule covers Shorts too.
