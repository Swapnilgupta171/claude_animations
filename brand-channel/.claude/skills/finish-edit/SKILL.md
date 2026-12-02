---
name: finish-edit
description: Run the whole finishing pipeline for a brand-channel video section, from word timings to a checked 1080p30 master and change log - transcribe, timeline, capture the animation, compose, music + SFX mix, motion pass, checks. Use for "build v2", "render the edit", "finish this section", "edit this video end to end", or after the owner gives revision notes.
---

# Finish an edit, end to end

The orchestrator. It calls the `cold-open-edit` and `sound-design` skills' tools in this order. Template folder:
`videos/02-skims-advent/build/intro-v2/`. Never overwrite earlier versions: new folder, new file names, all on D:.

1. **Word timings**: `editkit/transcribe.py words/ <clips> <narration wavs>` (see cold-open-edit for the env vars).
2. **Timeline**: edit `SEQ` in `timeline_v2.py` (trims from the word lists), run it, read its printout (every caption
   word gets a time).
3. **Animation**: `bash rebuild.sh` (fetches `timeline_v2.json`), syntax-check the script with `node --check`, then
   `bash capture.sh` in the background. On the GPU this takes about 7 minutes at 8 fps. SwiftShader managed only 1 fps,
   so don't pass it. `capture.sh N` resumes from frame N.
4. **Cues**: `python build_v2.py` writes `cues_v2.json`, `music_v2.json` and `mix_v2.json`.
5. **Picture + dialogue**: `python compose_v2.py` writes `base_v2.mp4` (CRF 12) and `stems/dialogue.wav`.
6. **Music + mix**: `editkit/musicbed.py music_v2.json stems/music.wav`, then `editkit/mix.py mix_v2.json`.
7. **Motion pass + encode**: `editkit/motion.py base_v2.mp4 cues_v2.json stems/mix.wav <final>.mp4` (x264 CRF 17,
   AAC 256k, 30 fps).
8. **Checks** (all must pass before telling the owner it's done):
   - ffprobe: 1920x1080, 30 fps, duration equals `timeline_v2.json` duration (±1 frame), audio 48 kHz.
   - `ebur128`: -14 to -16 LUFS, true peak ≤ -1.0 dBTP.
   - Stills at every cue time (`motion.py --preview`) on a contact sheet. Look at them: no black frames at cuts, punch-ins
     framed right, captions not clipped.
   - A light review copy (CRF 28, 720p) for the owner's phone.
9. **Change log** next to the master: what changed, every sound and music source with its licence, the open questions.
   Leave the owner's decisions alone; list them.

## When the cloned voice lands
Regenerate `vo/`, re-transcribe the new narration, then re-run steps 2 to 8. Every cut, cue and sound is tied to a line
or a word, so nothing is re-timed by hand.
