---
name: cold-open-edit
description: Cut and finish a high-energy cold open for a brand-channel explainer - creator reaction clips trimmed on the reaction, hard cuts with whips/flashes/zoom-blur/glitch, punch-ins and shakes on key words, word-by-word pop captions, one shared clip grade. Use for "make the intro punchier", "cut the cold open", "add punch-ins", "the cuts feel slow", or any video's first 30-50 seconds.
---

# Cold open edit

Built on Skims video 02 (Step 2 intro v2, Dec 2026). Draft until the owner approves v2; update it with their notes.

## Tools (all in `D:\cluade-animations\studio\editkit`, venv `.venv` there)
- `transcribe.py OUT_DIR files...`: WhisperX word timings (CPU, int8). Run with the whisperx venv
  (`C:\Users\Lenovo\.cache\video-editor\whisperx-venv\Scripts\python.exe`), `WX_MODEL=medium.en` (already cached; the
  large-v3 download is slow here) and `TORCH_HOME=D:/cluade-animations/.cache/torch`. Never put caches on C: (it is full).
- `motion.py base.mp4 cues.json audio.wav out.mp4`: picture moves from a cue list. `--preview t1,t2,...` writes PNGs
  instead (use it to check a cue before a full render).
- Per-video: `timeline_v2.py` (order, trims, captions), `build_v2.py` (cue lists), `compose_v2.py` (picture + dialogue).
  Copy the Skims `build/intro-v2/` folder as the template.

## Trimming clips
1. Transcribe every clip first. Read the word list before choosing in/out points. Never pick trims by ear or from the
   manifest's timestamps alone.
2. Start each clip on the reaction (the sentence that carries the emotion), not on the setup.
3. End at least 0.05 s after the last word's end time. **v1 clipped "reasons", "stupid" and "caved" mid-word** because
   out points were set before the word finished.
4. Shots of 1.5 to 3 s. A two-part clip (a jump cut inside one creator) is fine in the cold open.
5. Mutes: cover the whole word from the word timings plus 0.02 s each side.
6. On-screen quotes show what was actually said. If the model hears a word differently from a verified quote, keep the
   verified quote and flag it.
7. The clip voice starts 0.10 s before its picture (J-cut, `LEAD` in compose).

## Transitions (cold open only; hard cuts everywhere)
| Between | Move | Sound |
|---|---|---|
| Creator to creator | `whip` (alternate left/right) or `flash` | `whoosh-fast-hard` -3 dB, or `swish-hard` + `impact-medium-hard` |
| Clip to animation | `zoomblur` | `reverse-whoosh-short-strong` or `whoosh-medium-hard` -4/-5 dB |
| Into news/TMZ material | `glitch` + 6-frame `flash` | `digital-glitch-clear` |
| Cold open to the calmer part | clean cut | `whoosh-medium-soft` -9 dB |

## Hits on words
- Punch-in 12 to 14 % on the key word (price, insult, "caved", "haters"), held to the end of the shot, centred on the
  clip frame (960, 475) or the phone (660, 540). Add a `shake` (10 to 16 px) on the same frame and an impact sound.
- Headlines slam in (scale from 1.55, 0.18 s) on the spoken word, stack fast, each with a shake.
- Captions pop word by word on the clip's own word times (`popWords` in `_helpers.js`); key word in orange.
- After the cold open: punch-ins 5 % or less, only on punchlines.

## Grade
Clips get one shared grade (contrast 1.08, warm mids, fine grain). Backlash clips get the `cool` grade (saturation
0.8, slightly blue). The animation is never graded. TMZ gets the glitch.

## Not possible in this pipeline
True speed ramps would break sync with voice. Zoom-blur into the cut gives the same feel; say so in the change log.
