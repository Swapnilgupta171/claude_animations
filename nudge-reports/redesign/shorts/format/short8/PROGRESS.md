# Short 8 "This MrBeast Clip Had One Weird Rule": preview (resume file)

Browser preview only. No video render, no mp4. Owner confirms after watching before anything is rendered.

## Open it (server on port 8800, root D:\cluade-animations)
- Player: http://127.0.0.1:8800/nudge-reports/redesign/shorts/format/short8/preview.html
- Review with timed notes: http://127.0.0.1:8800/nudge-reports/redesign/shorts/format/short8/review/ (notes save to `review/notes/notes-short8.json`)
- Storyboard: `storyboard.jpg`

## How it is built
Same engine as short6 (`src/draw.js`, `src/kit.js`, `src/player.js`, `src/capture.py` are copies). This Short's own files: `src/shots.js`, the sprite states in `src/sprites.py`, and `photo/mrbeast_cut.png` (a copy of `../preview1/photo/mrbeast_cut.png`, the cut-out of "MrBeast in 2026 (cropped 4).png" by Tyren Redd, CC BY 4.0, listed in `shorts/photos/CREDITS.md`). The photo loads through `SHORT.load`.
A new voice: replace `voice/*.wav` + `voice/voice.json` (same ids and shape) and reload.

## Status 2026-12-22
- 18 shots, 42.6 s with the stand-in voice. Mix -15.0 LUFS, peak -1.3 dBFS, 33 SFX cues. No caption word-count warnings.
- The photo is a still sticker: moved, scaled and tilted, never animated. The credit slip "PHOTO Tyren Redd / CC BY 4.0, cut out" shows on every shot that has it (1, 2, 3, 4, 11, 16).
- Druski and the game hero are our own generic drawings, labelled "OUR DRAWING" and "OUR DRAWING, NOT THE GAME ART". "Amazon", "YouTube" and "King of Meat" appear only as text, never as logos.
- Wording limits: shot 14 shows an empty "AD?" slot and the report stamped NOT SAID, for "The story doesn't say". Nothing says hidden or undisclosed.
- Source slip "BLOOMBERG, 28 OCT 2025", the date from SCRIPTS.md (read in the Spokesman-Review reprint).
