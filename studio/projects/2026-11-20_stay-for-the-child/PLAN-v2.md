# Plan v2: stay-for-the-child (2026-11-20, owner feedback after first render)

## Findings
- 23.7 s "star" chime = `light_on` beat on *love* (engine CUE_FOR: light_on -> chime). 20+ beats default to the same synthesized bell; two chimes stack at 31.8 s; 25 cues in 34 s, 10 of them swish.
- Lens scene is in 8 published/old reels (sees-through-you twice, cant-unsee, pause-before-fine, ...): it is the channel's crutch, not just this reel's.
- Child preset only changes head 1.28x / body 0.8x and is drawn in an ADULT slot at adult scale, so it reads as a big-headed adult (umbrella and second lens shot).

## Step 1: sound
- Mute light_on here; replace the bell `chime` everywhere with a softer cue tuned to the felt-piano key (or a CC0 sample, owner choice).
- Fewer cues: one per shot's key beat + transitions; no two cues within 0.25 s; no stacked identical cues.
- A few meaningful cues: paper tear (seeing through), low heartbeat (child), one soft piano note (letting go).

## Step 2: visuals (engine work, Opus)
- Child redesign: real child proportions (~60 % adult height, short limbs, round face), drawn at child scale with feet on the same ground; optional felt toy.
- Retire the lens for this topic. New device: `shadow` scene (lamp behind the adult, the wall shadow is a small child). Second new device for a variant: `unfold` (adult paper doll opens to a small child inside).
- Frame-0 hook card (claim on screen from frame 0).

## Step 3: R&D, 3 hook versions
- A: pain first (current): "You keep going back to someone who hurts you." (bench, plum)
- B: myth snapback: "Everyone asks why you don't just leave." (shadow scene, ink/teal)
- C: seen moment: "You don't see a monster. You see a boy who was never held." (unfold scene, amber/rose)
- Body and payoff mostly shared so the hook is the variable; post 2-3 days apart at the same slot; compare retention at 5/12/24 s.

## Step 1 done (2026-11-20)
- Wyzowl SFX Kit (CC0) in studio/sfx/wyzowl, wired into tools/mix.py; star chime muted (light_on "sound": false); bell replaced by a soft in-key felt-piano note; cues thinned 24 -> 15. Test: renders/sound-test_v2.mp4 (old picture, new sound).

## Steps 2-3 done (2026-11-20)
- Engine: child drawn at child size (people.js castChild), new scenes `shadow` and `unfold`, frame-0 `hook_card`, per-shot `capY`, chunked render (tools/render_chunks.py). Backup of the old engine files: studio/sfx/engine-backup-2026-11-20/.
- Published: A (pain-first, shadow), B (myth snapback, paper doll, rose->amber), C (seen moment, childhood classroom + doorway, teal->amber) in videos/new/.
- Test: post 2-3 days apart, same time slot; compare retention at 5/12/24 s.
