# Follow-ups (2026-11-12): three videos from the pasted reel transcripts

Nothing below blocked the videos. All three were made, passed QA with 0 problems, and were published to `studio/videos/`.

| # | Video | Folder | Palette turn | Opening |
|---|---|---|---|---|
| 1 | Empathy Without Boundaries Isn't Love | `videos/2026-11-12_empathy-needs-discernment/` | teal → amber | extreme close-up on her eye, pulling back (new `eye_open` camera) |
| 2 | The Self-Sabotaging Empath | `videos/2026-11-12_self-sabotaging-empath/` | ink (slate) → rose | crane down over two rows of people, one lit (new `crane_down` camera) |
| 3 | Why You Can't Hate People Who Hurt You | `videos/2026-11-12_cant-unsee-their-pain/` | rose → amber | park bench at night, sideways pan (new `bench` scene, `pan_across` camera) |

## What I changed in the transcripts (please check you agree)

1. **Creator-specific lines removed:** "Bye." (video 1), "Send ts to someone…", the creator's name and "I'll see you tomorrow" (video 2). Video 2 keeps "If this is you, welcome. You just found your people." as a warm ending.
2. **Shortened to 15 lines, about 110–125 words** (the engine's 38–48 s format). The main lines are kept almost word for word: "empathy without boundaries isn't love… it's self-abandonment", "let their pain outrank your reality", "you're allowed to understand someone and still walk away. That's not cold. That's clarity."
3. **Video 3's opening "In psychology, one of the biggest signs of advanced emotional intelligence…"** became a hook question ("Do you find it hard to hate anyone, because you understand why?") followed by "Psychologists call that cognitive empathy." I did not keep "advanced emotional intelligence" as a claim.
4. **Sources:** "cognitive empathy" is cited to a Psychology Today article and a JoVE overview. Lines like "self-abandonment" are framed as the narrator's view, not research. Each `caption.txt` also credits the source reel as "adapted from a creator's reel". Remove that line if you prefer.

## New engine assets (Opus work: "kit 2")

Everything is documented in `skills/soft-papercut-engine/MAKE-A-VIDEO.md`, and `catalog.json` has been regenerated, so Sonnet and Gemini can use these too.

- **Palettes:** `teal`, `ink` (slate), `rose` (dusty pink), `amber` (golden warm ending).
- **Cameras:** `eye_open`, `crane_down`, `crane_up`, `dutch`, `pan_across`, `snap_in`.
- **Scenes:** `pinboard` (pinned cards and red threads: "their patterns, their pain, their past"), `mirror` (the reflection fogs over: self-abandonment), `umbrella` (holding the umbrella over them while you get wet), `doorway` (a door that tries to close, then closes: access to your life), `scales` (mine vs theirs), `peel` (chest patches open to show the wound behind the behaviour), `lens` (a magnifier shows the crying child inside: cognitive empathy), `bench` (evening park), `road` (walking away at dawn while the mist clears).
- **Beats:** 27 new ones: `scar`, `scar_heal`, `pin`…`pin4`, `connect`, `fog`/`unfog`/`reflect_glow`, `shelter_*`, `door_*`, `weigh_*`/`level`, `peel`…`peel3`, `lens_in`/`lens_out`, `walk`, `sunrise`, `clear`.
- **Icons** for cards, pans and windows: face, child, alone, cloud, crack, heart, light, stone, house, clock.

## Questions for you

1. ~~**Voice:**~~ decided 2026-11-12: keep `af_heart` (the channel voice) for all three.
2. **Cover text colour** stays navy on every palette. It looks fine on teal, but `tools/cover.py` probably hard-codes it. I didn't touch it; say if you want it to follow the palette.
3. **Rose vs red:** `rose` is a muted dusty pink, close to the channel's `red`. If you want the two to differ more, I can push rose toward mauve.

4. ~~**Brand name:**~~ decided 2026-11-12: **Felt Sense**, handle **@the_felt.sense_studio** (Instagram and YouTube).
5. **Trending audio (new):** `UPLOAD-KIT.md` has one sound per reel, from trackers for 2–11 Nov 2026. I couldn't listen to the songs or open your Instagram audio library, so check each pick in-app (region and Business-account limits apply).

## Known small issues (not blocking)

- **`peel` with three people:** the top third of the frame is empty wall. A future pass could add a picture rail or bunting up there.
- **`road`:** at the start of the walk she stands large in the centre and covers most of the path, which only shows once she walks off.
- **`lens`:** before `lens_in`, the lowered lens peeks in at the bottom-left of the frame. This is on purpose (she is holding it), but it can read as a stray circle.
- **Engine bug I caused and fixed:** a script edit to `beats.js` failed without an error, so lint rejected the new beats on the first draft. It's fixed and catalog.json is regenerated. Lesson: check `node tools/catalog.mjs` reports the new beat count after editing beats.
- **Old examples not re-rendered:** existing scenes only gained a `scar` call (no effect unless used) and the cameras gained an extra argument. A test project using portrait/room/split rendered fine, but the three `examples/` were not re-rendered in full.

## Added 2026-11-12 (second request)

- **Voice-only versions:** `studio/videos/*/<name>_voice-only.mp4` (narration and sound effects, no music) for all 8 reels. Checked in sync with the originals (0 ms offset).
- **Brand kit:** `studio/BRAND.md` (name, bios, look, voice, the 5 series, captions and hashtags, posting, Felt Sense vs Next Word).
- **Profile picture:** `studio/brand/profile-picture.jpg` (1080×1080, built for a circle crop).
- **Upload kit:** `studio/UPLOAD-KIT.md` (trending sound and fallback per reel, volume settings, which file goes where, first-week order).

## Housekeeping

- **Disk space:** each project keeps a large master in `renders/*.mp4` (about 90 MB). Delete those once you've checked the share copies in `videos/`.
- **Scratch test project:** the scene test project lives in the session scratchpad, not in `projects/`.

---

# 2026-11-13 evening: Social Hangover v2 caption and cover, and "The November Theory" (made while you were out)

## Done
- **Social Hangover v2:** a new soothing caption (`videos/2026-11-13_social-hangover-v2/caption.txt`, with the Instagram and YouTube versions) and a soothing cover: warm window light, a soft vignette, warm brown ink, the line "a soft reminder for sensitive souls", and her face kept clear of the banner. `cover.py` now has `--soft`, `--sub` and `|` line breaks. script.json keys: `cover_soft`, `cover_sub`.
- **The November Theory** (series intuition, dusk → red, 47 s): `videos/2026-11-13_november-theory/`. Research came from Vice and an explainer guide (the theory itself), Dai, Milkman & Riis 2014 (the fresh start effect), and four Reddit posts (letters to November, friends who faded, empty chairs at the holidays). Everything is listed in `script.json` sources and `caption.txt`.
- `UPLOAD-KIT.md` has song picks for both. November Theory: *October* (Adrián Berenguer), fallback *Linger*. Post it soon: it's a November topic.

## Questions for you
1. **"November theory" has two meanings online.** The most common is the dating one: November shows if a relationship is real (the Thanksgiving test, cuffing season). I made the wider, sentimental version: November shows who's really staying in your life, and it's about who you became. If you meant the dating one, I can make a second reel from the same research.
2. **It is not research.** I said "there's a theory", called it "not fate" in the script, and the one science line is the fresh start effect. OK with that framing?
3. **Hashtags:** I used `#novembertheory` (it's a real trend tag). Swap it if you prefer `#autumn` or `#letgo`.
4. **v1 or v2 of Social Hangover?** Both are published. Post only one. I'd post v2 (symbols, soothing cover).
5. **The 🍂🤍 emojis** in captions are new for the page. Keep them, or plain text only?

## Errors (all fixed, nothing blocked the reels)
1. **The voice step crashed on emojis.** `voice.py`, `words.py`, `mix.py` and `estimate.py` read files with Windows' default encoding, and the 🍂🤍 in the caption broke them. All `read_text()` calls in the tools now read UTF-8. This would have hit any future caption with an emoji.
2. **A QA run hung for about 25 minutes.** The mix finished at 20:06, then the QA step never wrote its result. Run again directly, QA finished in about 3 minutes with no problems, so it was most likely the headless browser stuck on launch. My filtered output hid the progress, so I noticed late. **Lesson:** run long steps without a `grep` filter and check `review/` timestamps. A watchdog timeout in `capture.mjs` would make this fail loudly instead of hanging (not built yet).
3. **My own lint error:** I used `"nth": 2` for "leave", but "leaving" doesn't start with "leave", so there's only one match. Fixed.
4. **Engine fixes from this reel:** the big hanging sign now avoids scenery (the moon in `wide`). A ring, jar or spotlight now makes the director frame the whole scene, and the ring shrinks to stay centred and fully in the frame.

## Not done / not verified
- Nobody has watched The November Theory end to end yet. I checked the contact sheet and QA only.
- The song picks are from a 2–11 Nov trend list and haven't been checked in the Instagram app.

## The hangs (2026-11-13, found and fixed)
- **What happened:** twice a pipeline step sat forever (25 min, then 1 h) with no error. Both times it was inside `tools/capture.mjs`, the tool that drives headless Chrome for check, QA, the contact sheet and the render.
- **Root cause:** `capture.mjs` sends every command to Chrome over the DevTools connection and then waits for the answer **with no time limit**. If Chrome's page stalls or the connection drops (I can't tell which from the logs), that answer never comes and the step waits forever. The QA step ran fine when re-run, so it isn't the reel's content.
- **Fix:** every Chrome call now fails after 180 s with "Chrome did not answer … Run the step again", and a dropped connection fails at once. A hang now turns into a clear error within 3 minutes. Override with `CDP_TIMEOUT` (ms) if a very slow machine needs longer.
- **If it happens again:** run `python tools/make.py <project> --from <the step it names>`.
