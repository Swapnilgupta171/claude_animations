# Two style samples from the owner's references (2026-12-23)

Isolated experiment. Nothing outside this folder was changed. Live browser previews only; no video rendered.

| | Style A: The Red Room | Style B: Paper Collage |
|---|---|---|
| Reference | `D:\downloads\editing2.mp4` | `D:\downloads\editing_1.mp4` |
| Taken from it | red room, hypnosis TV, slow push-ins, bold sans + icy serif captions | threshold cut-outs, torn paper, tape type, cyan marker, window-blind light, roaming camera |
| Script and voice | cut-down of Short 4 (approved script, ElevenLabs take) | cut-down of Short 1 (approved script, ElevenLabs take) |
| Open | `style-a-red-room/preview.html` | `style-b-paper-collage/preview.html` |

Open through the preview server: `python D:\cluade-animations\studio\editkit\preview\serve.py`, then
`http://127.0.0.1:8800/nudge-reports/redesign/experiments/ref-styles-2026-12-23/`

- **Pictures:** made with ChatGPT through the bridge (prompts in `_study/prompts/`). IShowSpeed photo: Chin Yu Chu, CC BY-SA 2.0, cut out and posterised.
- **Music:** written in code (`src/audio.py`). **SFX:** Wyzowl CC0 kit.
- **Rebuild:** `src/audio.py` (sound and word times), style B `src/textures.py` (type and paper). Check stills with `tools/shots.py`.
- Left out of the cut-downs: Pinterest figure and "2017 data" line (A, the year is on screen instead); Digiday rates, MrBeast and the founder line (B).

## Style C: Comic Collage (added 2026-12-23, the owner asked for current style + B)
`style-c-comic-collage/preview.html`. Same script, voice and sound mix as B. The channel's comic drawings (copied to `src/comic/`, unchanged) are drawn live, re-printed 12 times a second, cut out with a white paper edge and pinned on B's board and camera. Nudge keeps the lip-synced frames of Short 1 (`g/*.bin`). `src/comic.js` = cut-outs and lettering, `src/board.js` = layout, camera, light, `src/textures.py` = papers and frame packs. No new pictures were generated.
