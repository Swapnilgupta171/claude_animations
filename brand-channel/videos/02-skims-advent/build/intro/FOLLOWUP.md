# Step 2 intro, first cut: follow-up (2 Dec 2026)

**Watch:** `skims-02_step2-intro_v1_review.mp4` (12 MB). The full-quality master is `skims-02_step2-intro_v1.mp4` (156 MB). Length is 2:05, 1080p at 30 fps, about -16 LUFS.

## What's in it

| Time | What | Source |
|---|---|---|
| 0:00 | TODAY clip, with its voice | K08a |
| 0:06 | Calendar, $148, "twelve days of surprises", doors open | v1 narration |
| 0:16 | Haylo Hayley, @lodixonn (on a phone), Kiki Chanel, all with their voices | K03, K13, K02 |
| 0:28 | Headlines on a dark set, then a date line from 29 Oct to 8 Nov showing about ten days to refunds | v2 |
| 0:37 | anna oop: "Skims actually caved!" | K16 |
| 0:41 | TMZ card, then the reporter's question and Grede's answer on a phone | v3, K06q + K06 |
| 0:49 | "The easy take" list, then crossed out on "Except…" | v4 |
| 1:01 | Plinths: brick, cloth, Balenciaga bag next to an actual trash bag, then "Nobody got a refund." | v5 |
| 1:33 | "Big name + high price + simple product ≠ the problem", winners ticked, Skims alone in the light | v6 |
| 1:45 | "Here's the plan": 4 steps, each with its own small picture | v7 |

- **Voice:** a local Kokoro voice (am_michael) stands in for yours. Each line has its own speed and pause.
- **Look:** the studio look from round 2.
- **Product photos:** brick, cloth, bag and trash bag were made with ChatGPT through the bridge, with transparent backgrounds. The "Supreme" label on the brick is added in our animation, not in the photo.

## Needs your decision

1. **The co-founder's quote is wrong in the script.**
   - The real TMZ audio says "I don't worry about **that**. It's a new day." I checked it with two transcription models.
   - The word "haters" comes from the reporter's question, and that question is now in the cut.
   - The script (v1 and v2) and `sources.md` F21 still say "I don't worry about the haters". Those lines need correcting before Step 3.1 is built. I haven't changed those files.
2. **There's a swear word in Kiki Chanel's line.**
   - The real line is "they think we're f***ing stupid". I muted that one word, and the caption reads "they think we're stupid."
   - If the muted gap sounds odd, the other option is to cut the clip before "stupid".
3. **I changed a few spoken lines to match the footage:**
   - **Clip quotes:** the on-screen quotes now show what was actually said.
     - Haylo Hayley: "What is this? A bra strap made into a hair tie."
     - anna oop: "There's a massive update. Skims actually caved!"
   - **v3:** now says "And then TMZ caught the co-founder." so the reporter's question can play right after it.
4. **I re-downloaded three clips with slightly longer windows** (K02L, K16L, K03L in `clips/cut`). These are the same videos you approved. The old cuts ended before the key words ("stupid", "caved", the bra-strap line). Nothing old was deleted or overwritten.

## Not done yet

- No music or sound effects. The intro is narration plus clip audio only, because the music source isn't decided in BIBLE.md. The Wyzowl SFX kit could add whooshes and ticks.
- No 3D (Data Physicalization) scenes. The intro has no concept moment, so the 3D style starts at Step 3.2.
- Your cloned voice. When it's ready, regenerate `vo/v1…v7` and run `timeline.py`, then `rebuild.sh`, then capture, then `compose.py`. All the timing follows the voice automatically.

## How to rebuild

The files are in `build/intro/`:
- `timeline.py` sets the order and timing.
- The scene code is in `_scenes.js`; `rebuild.sh` builds it into `intro.html`.
- Capture serves this folder with `save_server.py` and opens `intro.html?capture` in headless Chrome, at about 7 frames a second (about 9 minutes).
- `compose.py` does the final edit.

`render/frames` (1 GB) is kept so small fixes can be re-edited quickly. You can delete it when you're done; I haven't.
