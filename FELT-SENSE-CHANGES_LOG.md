# Felt Sense: changes log

What we changed, why, and the crux of what changed. Newest at the top. For details, follow the "Where" pointer.
Add one entry for every change to how reels are written, drawn, voiced, posted or judged.

**Entry format:** date · **change** · *why* · what changed (crux) · where it lives.

---

## 2026-11-29 · Viewer-state hooks · stronger highlights · per-line voice
*Why:* hooks were generic. The owner wants each reel to open on how the viewer feels at that moment, and the voice to carry more emotion.
- **Rule 0:** name who's watching and their state first (tired and wanting to be seen; panicking at 2 AM and afraid of being a burden; wanting to feel like the smartest one in the room). Line 0 speaks to that state, dramatically.
- **Highlights:** the word you'd stress out loud, 1 per line, 2 only for a contrast pair (not *sleepy*, *tired*).
- **Voice:** every line has its own speed, pause and volume. Quick on busy moments, a 0.8 s pause before the question, slower reveal, slowest last two lines.
- The owner approved the voices by ear before the build.
- First batch of the 30 re-makes: R01 Strong One, R02 2 AM Call, R03 Reads the Room.
- Where: `insta-animation/SCRIPT-RULES.md`, `videos/2026-11-29_R0*`

## 2026-11-29 · New posting schedule · 30-reel re-make dataset
*Why:* the dashboard shows followers most active 6 PM-12 AM IST.
- **Main post at 7:00 PM IST**, plus **4 trial reels from 6 to 10 PM** at regular intervals (6:00, 7:20, 8:40, 10:00).
- Unposted and trial-only older reels are re-made with the open-loop method: 30 reels, so the data compares like with like.
- The hook method is picked per idea (STOP is one of several) and tagged on each reel, so we can see which method holds viewers.
- Where: `insta-animation/RECREATE-30.md`

## 2026-11-29 · Black STOP intro
*Why:* the spoken "Stop." at 0 s was too quiet and short to make anyone stop.
- The reel now opens on a black card for 2 s. **STOP.** lands at 0.5 s in the caption font with the red underline, and a firm "Stop!" voice comes in on the same beat.
- Sound under it: synthesized rain, a whoosh building in, and a heavy boom-drop with a slam hit. Owner picked option C (drop + rain) over drop-only and rain-only.
- The reel starts at 2.0 s with line 0 minus "Stop.".
- First use: `M3_weapon_stop`.
- Where: the intro is added after the render by scratchpad scripts (`stop_card.py`, `stop_intro.py`, `assemble_stop.sh`). They are not in the engine yet.

## 2026-11-29 · Open-loop script method
*Why:* viewers got the message in 7-11 s, because line 0 stated it and line 1 explained it, so they had no reason to stay. Average watch time was stuck at about 12-17 s on 40-48 s reels.
- The hook is now a **promise + mirror** ("Stop. By the end, you'll know why every fight hurts you the most.").
- The middle is **her inner voice**: the exact thoughts and pattern, in quotes, with no explaining.
- The **"why" is held back to about 70%**, with one question and a pause just before it.
- The hook card asks the question instead of giving the answer, and the opener form rotates from reel to reel.
- The lab lint warns when a script breaks these rules.
- First test: the weapon reel re-made as `M2_weapon_open_loop`. Compare its trial watch time with the old baseline: 12-15 s average, about 8% finish.
- Where: `insta-animation/SCRIPT-RULES.md`, `insta-animation/engine-lab/tools/lint.py`

## 2026-11-29 · antialgorithm design skill tried and dropped
*Why:* we tested an outside design skill for a fresh look. The owner said it would never fit the page, so all its files were deleted. Soft Paper Cut stays.

## 2026-11-28 · Concept stage before building
*Why:* pictures were being picked from a meaning table and felt generic.
- We now pick one "spine" picture and motifs for the idea first (for example, scales where his tears weigh nothing), then build.
- Where: `insta-animation/CONCEPT-STAGE.md`

## 2026-11-26 · Motion and colour fundamentals in the 3D engine
*Why:* frames felt busy and flat.
- One brand-red accent (her scarf and the caption key word).
- Coats a shade darker than the wall; far layers paler.
- Each camera stop has its own ease.
- At most 2 pieces of text per frame; no face cut by the frame edge or covered by the caption.
- Where: `insta-animation/engine-lab/MAKE-A-VIDEO.md`
- Same week: a stick-man version was tried for fun (`stick-lab`). Not adopted.

## 2026-11-25 · 3D lab engine becomes the default · four-pillar strategy
*Why:* reels still looked like separate slides joined by wipes, and views were stagnant around 2K.
- New Felt Sense reels are built in `insta-animation/engine-lab`: one camera travelling through a paper world and landing on spoken words.
- Strategy: four pillars (personality, concepts, trends, incidents) and a 4-week experiment that changes one variable per week.
- Goal: raise the typical reel from about 2K to 8-10K views.
- Where: `studio/STRATEGY.md`

## 2026-11-24 · 3D "one-take" camera lab started
*Why:* the motion felt stagnant even after kits 2 and 3.
- We tested the Next Word 3D camera grammar on Soft Paper Cut without changing the look.
- First lab reels: D (home), E (2 AM friend).
- Where: `insta-animation/`

## 2026-11-23 · Cut every 3-5 s
*Why:* one picture held too long.
- Every spoken line gets a new picture, and no shot lasts more than 5 s.

## 2026-11-22 · Sad, louder music · slower, calm endings
*Why:* the music was too quiet and too cheerful, and the reels felt rushed and all alike.
- Music is the "sad" bed at -17 dB, ducking to 0.45 under the voice.
- The voice is never sped up to fit a length.
- The last 2-3 lines are slower, and the reel ends on a "you are seen" line.

## 2026-11-21 · Audience persona
*Why:* write for a real viewer.
- Built from Instagram audience data: Meera, 28, as the main viewer; Nadia, 38, the saver; Zoya, 21, reach only.
- Where: `reel-lab/pages/felt-sense/persona.md`

## 2026-11-20 · Trial-reel method · voice rhythm · real SFX · hook card
*Why:* one hit (148K) carried the page while the typical reel sat at 2-2.5K, and the narration sounded robotic.
- **Reel Lab:** one idea becomes 3 angles × 3 hooks posted as trial reels. One main post a day at 7-8 PM IST, and it is only ever a trial winner.
- **Voice:** per-line speed and pauses for a rhythmic, emotional read.
- **Sound:** a real CC0 sound kit replaced the synthetic effects.
- **Hook card:** a big paper card with the hook from frame 0.
- **Content OS:** a tracker and calendar for what's made, scheduled and posted.
- Baseline then: average watch 12-15 s (27-32% of length), retention halved by 4-5 s, about 8% finish.

## 2026-11-14 · Hook audit
*Why:* slow scenic openings lost people in the first 2 s.
- Reels open on a spoken verdict, with captions from frame 0.
- Identity hooks ("The X Empath") beat theory hooks.
- Post when India is awake, never 11 PM-7 AM IST.

## 2026-11-13 · Kit 3 director · first posts
*Why:* the motion felt stagnant.
- The engine picks the camera from each shot's role (hook, feel, cost, fact, help, warm) and adds depth parallax.
- First posts: "The Self-Sabotaging Empath" (the hit, 148K) and "The November Theory".

## 2026-11-12 · Brand and kit 2
- The page is named **Felt Sense** (@the_felt.sense_studio), with heroine Wren and five series.
- *Why kit 2:* every reel started in the same dusk café. New palettes, cameras and 9 scenes.

## 2026-11-11 · Channel start
- Niche: intuitive and empath personalities, with a warm ending on every reel.
- Look: Soft Paper Cut.
- Spec-driven studio engine (script.json + scenes.json, lint, QA), so cheaper models can make reels.
- Where: `studio/`
