# Felt Sense: changes log

What we changed, why, and the crux of what changed. Newest at the top. For details, follow the "Where" pointer.
Add one entry for every change to how reels are written, drawn, voiced, posted or judged.

**Entry format:** date · **change** · *why* · what changed (crux) · where it lives.

---

## 2026-12-20 · 30-day trial: canvas source replaces engine-lab for new reels
*Why:* The owner chose the updated Codex design set, with Wren, connected arm joints, camera direction, Dim/Tight/Glow and the Door/Sort cards. It is used for the next 30 days.

*What changed:*
- Every new reel is built in a private copy of `Direction\08-Canvas-source.zip`, one folder per reel under `D:\Felt-Sense-Designs\Batches\YYYY-MM-DD\Rnn\`.
- Opus plans the day and Sonnet builds each reel (prompts are in `Production\Prompts.md`).
- The owner's three end melodies were added to `felt-sense-growth/end-sound/melodies-2026-12-20/`. The owner picked **Refined Piano Hall** as the locked end sound. It is always loaded from `end-sound/felt-sense-end.wav`, and the G2 placeholder is retired.
- Script method (verdict flip), the series and locked decisions are unchanged.
- Week-1 scripts, one per series, are in `insta-animation/projects/CV01`–`CV08` (ni, qa, st, sc, dt, sr, ty, qc carousel). Each carries `pillar`, `series`, `engine: canvas` and `trial`. The owner approved all eight on 2026-12-20. Name It #01 is now taken by The Case for Them.
- Content OS Insights has a new **By lab and series** section. It shows each lab (Name It, The Door, Sort, Lab pilots) with its series under it, each checked against its own target from SERIES.md, and the reels made before the labs for comparison.

*Kept:* engine-lab and studio are untouched and are used for revivals. The library is read-only.

*Where:* `felt-sense-growth/decisions.md` (Production engine and End sound rows), `insta-animation/AGENTS.md` banner, and `D:\Felt-Sense-Designs\2026-12-19\outputs\Production\`.

*Judge it:* on 2027-01-19, compare the trial reels with the engine-lab reels in Content OS Insights (skip, average watch, shares and saves per 1,000 views) and decide whether to keep the canvas source.

## 2026-12-19 · Script method switched: open-loop → verdict flip
*Why:*
- The open-loop reels (29 Nov–18 Dec, 36 reels) did worse than the classic ones (13–28 Nov, 34 reels) on every number: typical views 1,633 vs 2,507, skip 44.8 % vs 41.9 %, average watch 10.4 s vs 11.9 s, shares per 1,000 views 3.9 vs 5.1, saves per 1,000 views 10.3 vs 13.0.
- A study of 531 competitor reels found that openings about another person beat 3x twice as often as openings that speak to "you".
- The winners turn the verdict early instead of holding it back.
- Our own 225K reel already had this shape.

*What changed:*
- Line 0 names a person in the third person, plus the thing she is judged for.
- The verdict turns in the first ~40 % of the lines: "not because X, because Y".
- The middle gives proof: three short parallel lines and tiny moments, then the hidden why.
- The script turns to "you" only in the second half. `reveal` sits at 40–75 % of the lines.
- It closes on a quotable line with two mirrored halves, then the calm "seen" line.
- No orders, lectures, accusing the viewer, or series labels. Claims are worded as "psychologists think…".

*Kept:* viewer state first, highlights and voice rules, the silence and riser before the reveal, the calm ending.

*Where:*
- New rules, with the history and a progress table: `insta-animation/SCRIPT-RULES.md`.
- Old rules: `insta-animation/archive/SCRIPT-RULES.open-loop_2026-11-29_to_2026-12-18.md`.
- Checker: `lint_flip` in `engine-lab/tools/lint.py`, used when `"script_method": "flip"`; `new.py` defaults to flip. Backups are `*.backup-2026-12-19.py`.

*Judge it:* after ~10 flip trial reels, in Content OS Insights → Script method. Flip must reach skip under 40 % and shares over 5 per 1,000 views. PK01–08 were written before the switch, so they count as open_loop.

## 2026-12-13 · Every trial reel unique from the first frame
*Why:* Instagram refused to share a trial reel because it had "already been shared". The three "texting first" versions differed only in their first two lines; everything else (pictures, voice, music) was identical.
- **Rule:** versions of one script must not look or sound alike. Each one gets its own opening scene, palette, voice (or the same voice at a clearly different pace), music, caption font, finish look and middle pictures. The words may stay the same.
- **Applied:** FK01-08 and GF02-08 rebuilt this way (`projects/FK_fake/build.py`, `projects/GF_dark/build.py` v2). The old GF02-07 renders were moved to `videos/_superseded_2026-12-12/`. GF01 kept.
- **Voices available:** af_heart, af_nicole, af_bella, bf_emma, af_kore, bf_isabella (female). Lint rejects others.

## 2026-12-12 · Test: "superior" angle · Fake people batch
*Why:* the owner asked for reels that let the audience look down on others and feel superior. Claude chose the topic while the owner was at an exam.
- **Topic:** "Why fake people get uneasy around you." The viewer is the quiet empath who sees through fake people. Line 10 (the reveal): "They're afraid of the quiet one who sees everything." Ending: "They already know you know. That's a kind of power they'll never have."
- **Batch:** 8 reels `FK01-FK08`, built by `insta-animation/projects/FK_fake/build.py`. 4 hooks (identity label · why + identity · want/problem · "one thing they hate") × 2 angles (a fake friend who is "so happy for you"; a coworker who is "the nicest guy in the office").
- **Visuals:** slow, 5 shots per reel. The fake one wears a painted smiling paper mask that cracks and falls away (the `monster` scene with kind mask, face smile, and the new `mask_off` beat). The ending turns warm: her light grows and a halo appears.
- **Judge it:** skip rate, watch time and shares vs the warm-ending and dark-ending reels.

## 2026-12-12 · One-time test: dark ending (no positive turn) · Guilt Flip batch
*Why:* the owner chose to break the calm "you are seen" ending rule once, on purpose, to see whether a dark, honest ending holds attention better.
- **Batch:** 8 reels `GF01-GF08` built by `insta-animation/projects/GF_dark/build.py`. Topic: The Guilt Flip (manipulator), the best-performing topic. The December middles (partner, parent, work) are kept as written. Each of the 4 new hooks is used on 2 angles: H1 identity label, H2 "why" + identity, H3 "I want X / the problem is Y", H4 verdict.
- **Ending:** no warm turn, lesson or comment card. "One day he cries, and you feel nothing… Yes, it hurts me. I've become the cold one. The monster they always said I was. And nothing can undo it."
- **Visuals:** slow, 5 shots per reel. New engine scene `monster` (lab): her shadow grows and turns to look at her with one pale eye (GF01-04), or a calm paper mask rises over her face and cracks (GF05-08).
- **Judge it:** skip rate and average watch time vs the warm-ending reels; shadow vs mask; and which hook wins.
- **Not a new rule:** the calm ending stays the default unless this test wins.

## 2026-12-11 · Slow and calming pace · stronger hooks
*Why:* views are falling. Last 7 days: 37.9K views vs 84.9K the week before. The 6-9 Dec reels got about 1.1-1.6K views each (2-3K in November), with skip rate up to 49-56% and average watch 7-10 s. The owner named two problems: weak hooks, and too many cuts and fast-paced edits.
- **Pace:** hold one picture for 6-10 s with a slow drift or push-in. Change the picture when the thought changes, not on every line. No whips, punch-ins or shakes. Normal-speed voice with real gaps; 40-45 s is fine. Calm "you are seen" ending as before. Felt Sense no longer follows the YouTube "cut every 3-5 s" rule.
- **Hooks:** line 0 lands in the first second, spoken and on screen. It names who she is plus something she feels privately, and promises a payoff later. "I want X, the problem is I'm Y" is a good form. No scenic openers, no vague half-sentences ("If he's said #2, read this twice").
- Evidence the hooks work: "Why an Empath Wins Against a Manipulator" (39% skip, 19 s watch) and "The Intuitive Empath Knew First" (38% skip, 22.7 s watch).
- Judge it: trial skip rate (target back under 40%) and average watch time against the 12-15 s baseline.
- First use: the "why girls don't text first" remake, told through the overthinker lens.
- Built 2026-12-11: new `stream` world in engine-lab (paper boats, one slow camera, 5 shots in one world). The lint repeat rules (3 shots per scene, not 3 in a row) no longer apply to one-world reels.
- Where: Claude memory (felt-sense-pace-calm-ending, felt-sense-hooks). `insta-animation/SCRIPT-RULES.md` is not updated yet.

## 2026-12-05 · Retention editing: music arc · silence before the reveal · soft riser
*Why:* reel study (5 Dec): a looping bed with no change makes a video feel flat; risers build anticipation; dropping the music just before a reveal makes the voice land close. Our "sad" bed looped the same four chords the whole reel.
- **The mixer does it automatically** when `"reveal"` is set: music a little lower under the hook, lifts toward the reveal, **0.8 s of silence** right before the reveal line (inside the voice gap), a **soft Earshot riser** peaking into that silence, music back softer for the calm ending. No cues inside the silence.
- Tested on R03: the gap before the reveal went from music at -33 dB to silence (-52 dB); the rest of the reel's loudness is unchanged.
- **Direction rules (not automatic):** slow push-in + warm light on the key object at the reveal (no arrows); one visual metaphor per reel; optional "here's the catch" re-hook at 60-70 %.
- Earlier sound change (2026-12-04): the Earshot pack is the default SFX (owner preferred it over Wyzowl in an A/B).
- Measure it: post the same reel as two trials, arc on and `"music_arc": false`, and compare watch-through.
- Where: `insta-animation/engine-lab/tools/mix.py`, `insta-animation/SCRIPT-RULES.md` ("Retention editing"), A/B files `studio/sfx/ab-test/R03/`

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
