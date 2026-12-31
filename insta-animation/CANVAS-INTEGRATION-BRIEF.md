# Brief for ChatGPT / Codex: put the canvas design inside the Felt Sense engine

*Written 2026-12-20. You have local file access on this Windows PC. Plan the work yourself; this gives the context, the goal and the limits.*

## Goal

Felt Sense (an Instagram channel of 40–55 s Soft Paper Cut reels about feeling seen) is changing how its reels look for a 30-day trial, from 2026-12-20 to 2027-01-19. **Everything else stays the same.**

- **Visuals** come from your own canvas design set: Wren, the connected arm joints, the camera, Dim/Tight/Glow, the Door/Sort/Name It cards and the depth layers.
- **Everything else** comes from the existing engine: script format, lint, voice, word timing, captions, hook card, sound effects, music, mix, QA, render and publish.

At the moment these are two separate systems. The canvas source only plays a ready-made `data/mix.wav`, and its captions use demo timings. The goal is **one pipeline**. A reel is described in `script.json` and `scenes.json`. The engine makes the voice, captions and mix, then draws the shots with the canvas pieces. **Shots should be reusable**: a later reel should be able to call an existing scene (for example C12 "Across the desk" or D-QA "Card from above") with its own timing and small changes, without redrawing it.

## What exists

**Canvas design (read-only library):** `D:\Felt-Sense-Designs\2026-12-19\outputs`

- Your own rules: `Production\CLAUDE.md`, `Shot-map.md`, `Prompts.md`, `00-Start-here.md` and `batch.mjs`.
- Source: `Direction\08-Canvas-source.zip`, which contains `Camera-source\` (studio.js, direction.js, wren.js, arms.js, chest-light.js, layers.js, name/door/sort scenes, tools/capture.mjs).
- A test extraction that already runs on this PC is at `D:\Felt-Sense-Designs\_smoke-2026-12-20\source\Camera-source`. `check-arms` passes and frames render.

**Engine (live, in use):** `D:\cluade-animations\insta-animation\engine-lab`

- Guide: `MAKE-A-VIDEO.md`. Steps in `tools/make.py`: lint → voice → words → lint2 → check → cues → mix → qa → sheet → render → publish.
- The JS player is in `engine/`: main.js, scenes.js, beats.js, direct.js, series.js and spec.js. The scene list is in `catalog.json`.
- The mix is in `tools/mix.py`. It holds the music beds (Felt Sense uses `"music": "sad"`, `music_db -17`, `music_duck 0.45`), the retention arc (music lift, 0.8 s silence and an Earshot riser before the `reveal` line, then a softer ending) and the Earshot SFX.
- Rendering is chunked (`render_chunks.py`) and the publish step encodes the final video.
- Example projects are in `insta-animation/projects/`.

**Locked channel rules** are in `D:\cluade-animations\felt-sense-growth\decisions.md` and `SERIES.md`: the tag, the honesty chip, the star states, the series lengths, the Door card hold and the Sort types. Script method: `insta-animation/SCRIPT-RULES.md`.

**End sound:** `D:\cluade-animations\felt-sense-growth\end-sound\felt-sense-end.wav`. This is the owner's Refined Piano Hall, 9.1 s long with an intro. It must be loaded from that one file. `mix.py` doesn't use an end sound today, so this needs adding. It should finish under the tag at the end of Name It reels. Door reels have no tag, so ask the owner, or leave a script.json switch, rather than guessing.

## Limits

- **Don't change `engine-lab/` or the canvas library.** Build in a new sibling folder, for example `insta-animation/engine-canvas/`, starting from copies. Engine-lab must keep working for revivals and is the fallback if the trial is dropped.
- Keep everything on D:, including temporary files and caches. Back up any file before editing it as `name.backup-YYYY-MM-DD`.
- Don't commit, merge, push or post.
- Keep the Soft Paper Cut look and Wren's model sheet exactly as they are in the canvas source. Arms stay jointed (one shoulder, elbow and wrist chain). Don't add new illustration styles.
- `make.py` publish currently writes to `studio/videos/new/`, a frozen older folder. New reels should land in `insta-animation/videos/<date>_<name>/` (or say where and why) so Content OS and Telegram can find them.

## Done means

1. A sample **Door** reel (20–30 s) and a sample **Name It** reel (40–55 s) are made by running one command from `script.json` and `scenes.json`. Each has a real Kokoro voice, captions timed to the words in the cream band, the music bed with the retention arc, Earshot SFX, the end sound, and canvas visuals with the correct star states. Output is 1080 × 1920 at the project frame rate.
2. Scenes can be reused. There is a catalogue of the available canvas shots (C01–C18, N0–N5, D-*, T-*, S-*, H41–H46, TAG, depth layers). Each entry says what parameters it takes, such as camera start and end, palette, star state, card text, prop and duration. A new reel can use the same shot with different timing and text.
3. The tag and chip draw from script.json fields, never from the demo text. Door cards hold fully open for 4–6 s, as the rules require.
4. Lint and QA cover the new scenes, at least: face cut by the frame edge, caption on a face, more than 2 pieces of text, and a Door card hold outside 4–6 s. **Lint must know the series lengths.** Today `lint.py --script` applies the Name It rule (95–135 words, 10–17 lines) to every reel. Door reels (qa/st/sc/dt) are 20–30 s with 5–6 lines and a long silent card hold. The week-1 test scripts are in `insta-animation/projects/CV01`–`CV08`; use them as your sample inputs. They carry `pillar`, `series`, `tag`, `door` and `sort` fields; adapt or rename the fields if you need to, but keep what they mean.
5. `MAKE-A-VIDEO.md` in the new folder explains how a smaller model (Sonnet) makes a reel with it, the same way the engine-lab guide does now.
6. A short `HANDOFF.md` covers what you built, what you tested (and what you could only test by stills), any known gaps, and the commands for one reel.

Claude (in Claude Code) is meanwhile writing the scripts and updating Content OS. Leave `content-os/` and any `script.json` you didn't create alone.
