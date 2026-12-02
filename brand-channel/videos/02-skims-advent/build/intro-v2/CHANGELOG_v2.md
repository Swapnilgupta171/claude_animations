# Step 2 intro v2: change log (2 Dec 2026)

**Watch first:** `skims-02_step2-intro_v2_review.mp4` (5 MB, 720p).
**Master:** `skims-02_step2-intro_v2.mp4`: 1920x1080, 30 fps, 1:55.8, H.264 + AAC 256k, **-15.4 LUFS, true peak -1.6 dBTP**.
v1 and its files are untouched. Everything for v2 is in `build/intro-v2/`.

## What changed

### Cut
- **Hard cuts in the cold open.** v1 had a 0.45 s crossfade on every change. Gentle 0.3 s dissolves remain only into
  "Hear me out" and "Here's the plan".
- **Every clip now starts on the reaction.** Trims were chosen from word timings (WhisperX), not by ear. Shots are 2.4 to 2.9 s.
  - TODAY: "…went viral for all the wrong reasons." (it now opens the video)
  - Haylo Hayley: "What is this? A hair tie? …A bra strap". This is a jump cut within her own clip; see question 3.
  - @lodixonn: "…they spent all their money on the packaging."
  - Kiki Chanel: "'Essentials'… they think we're [muted] stupid."
  - anna oop: "Skims actually caved!"
  - TMZ: reporter question, then Grede: "I don't worry about that. It's a new day."
- **Three words v1 cut off mid-word are now whole:** "reasons" (TODAY), "stupid" (Kiki) and "caved" (anna oop).
- **The Kiki mute was leaking.** v1 muted 8.22 to 8.62 s, but the word runs 8.14 to 8.70 s. It now covers 8.11 to 8.73 s.
- **Narration blocks in the cold open end 0.16 s after their last word,** with no trailing air.
- **The cold open is 39 s (was 49); the intro is 1:56 (was 2:05).**
- **The creator's voice arrives 0.1 s before their picture** (J-cut).

### Motion (22 picture cues, `cues_v2.json`)
- **Whips** (directional motion blur): into Hayley, the TikTok, and anna oop.
- **White flash:** into Kiki.
- **Zoom-blur cuts:** TODAY into the calendar, and Kiki into the headlines.
- **Punch-ins with shakes:**
  - On "$148" (12 %), "stupid" (13 %), "caved" (14 %) and "haters" (12 %).
  - A slow 6 % push on Grede's answer.
  - After 0:49, a gentle 5 % push on "Nobody got a refund".
- **Headlines slam in** (scale and rotation snap) and stack on "scam", "like" and "loudly", each with a shake.
- **"$148" slams in** on the word. It used to rise.
- **Captions pop word by word** on each creator's own word timings, with the key word in orange (wrong reasons, bra
  strap, packaging, stupid, caved, haters, that).
- **TMZ gets an RGB-split glitch,** into the card, into the clip, and between question and answer.
- **Speed ramps were not done.** Ramping footage breaks the sync with voice. Zoom-blur into the cuts gives a similar
  surge instead.

### Grade
- **All creator clips share one grade:** contrast 1.08, warm mids, fine moving grain. It's applied to the clips only.
- **The backlash clips** (Hayley through TMZ) are a little cooler and less saturated (0.8).
- **The animation is not graded** and keeps its own grain and vignette.

### Sound (51 sounds, full list with times in `stems/mix_report.txt`)
- **"$148"** gets a deep hit.
- **Transitions:** whooshes on whips, a swish and hit on the flash, glitches into TMZ.
- **TikTok clip:** a notification pop.
- **Headlines:**
  - A news-style sting on "Scam".
  - A heavy hit plus a paper slap on each headline.
  - The date "8 November" lands with a knock.
- **"Money back"** gets a cash register.
- **"Except…":**
  - A riser cuts dead 0.14 s before the word, and the music stops at the same instant.
  - The word lands in true silence; I measured 0.13 s of digital silence.
- **After 0:49 (sparse, quiet):**
  - Soft pops on the easy-take rows.
  - Thuds as products land on plinths.
  - Knocks as prices land.
  - A soft boom on "Nobody got a refund."
  - Pen ticks on the winners.
  - Rising marimba notes on the four plan steps.
- **Music:**
  - A low, tense bed under the cold open: sub drone, pulsing bass, heartbeat kick, ticking hats, dissonant pad.
  - It drops out for "Except…".
  - It comes back as a soft warm pad from "In 2016, Supreme…" to the end.
  - It sits 10 dB under the voice and ducks 5 dB more while anyone speaks.
- **Loudness:** -15.4 LUFS integrated with a true-peak limiter. The limiter's biggest moves (up to 3.8 dB) are on
  peaks in the Kokoro placeholder voice, not on the SFX. Check this again when your voice replaces it.

## Sources and licences

| What | Source | Licence |
|---|---|---|
| All 51 sound effects | SFX Kit by Wyzowl, `studio/sfx/wyzowl` (https://github.com/wyzowl/sfx-kit) | CC0 1.0, no credit required |
| Music bed (tense + soft) | Original, synthesised in code by `studio/editkit/musicbed.py`. No samples. | Ours; no licence needed |
| Creator clips | Unchanged from v1 (`clips/cut`, see `clip-manifest.md`) | As before: short excerpts used as evidence, credited on screen |

## Open questions (left for you)

1. **The TODAY quote.** v1's card said "Kim Kardashian's Skims… went viral for all the wrong reasons." That isn't in the
   clip. The audio says "They've created their own advent calendar and unfortunately went viral for all the wrong
   reasons". v2 shows only what's said: "…went viral for all the wrong reasons." Is that OK?
2. **Kiki's swear word:** still muted, as before. The other option is to end her clip on "they think we're" and let
   the caption carry "stupid". Your call.
3. **Hayley's line.** The source file (`K03L.mp4`) ends before "hair tie" in her bra-strap take. It stops at "made into
   a". So v2 uses her first take, "What is this? A hair tie?", then jumps to "…A bra strap". Re-download a longer window
   if you want the full "a bra strap made into a hair tie".
4. **Grede's "It's a new day".** The transcription model hears "I love that" at that spot. I kept your verified quote
   ("It's a new day", which you checked with two models), but give it one more listen.
5. **Music.** The bed is a placeholder made in code until you choose a source in BIBLE.md. Swap it by replacing
   `stems/music.wav` and re-running `mix.py` + `motion.py` (about 7 minutes).
6. **The TMZ card** shows about 0.1 s of empty dark frame before its title rises (under the glitch). Want the title to
   slam in on the cut instead?

## How to rebuild (or re-time for your cloned voice)
`build/intro-v2/`:
1. `transcribe.py` on new narration
2. `timeline_v2.py`
3. `rebuild.sh` + `capture.sh` (about 7 minutes on the GPU)
4. `build_v2.py`
5. `compose_v2.py`
6. `musicbed.py` + `mix.py`
7. `motion.py`

All cues follow the words, so nothing is re-timed by hand. The skills `cold-open-edit`, `sound-design` and `finish-edit`
in `brand-channel/.claude/skills/` describe each step.

**Disk:** `base_v2.mp4` (640 MB) and `render/frames` (about 1 GB) are kept so revisions are fast. Delete them when you
sign off.
