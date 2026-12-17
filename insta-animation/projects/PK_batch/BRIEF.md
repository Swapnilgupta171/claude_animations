# PK batch: 8 Felt Sense re-makes of @psykeeu's best reels (2026-12-17)

## Why
@psykeeu is a faceless "psychology of people who…" page. Its best reels get 1.4–6.5M views while its median is 33K, so the topic + hook is what wins. The owner wants each of those winners re-made in **our** page's style (Felt Sense, Soft Paper Cut, heroine Wren, slow and calming) with the same hook idea and material, but **inspirational**: every reel ends warm ("you are seen").

## What's already done (don't redo)
- `script.json` is written and passes `lint --script` in each of: PK01_single_self_respect, PK02_never_begs, PK03_four_traits, PK04_friend_stopped_texting, PK05_floater_friend, PK06_stopped_trying, PK07_friendship_silence, PK08_tired_at_home (all in `insta-animation/projects/`).
- The scripts are locked: **don't change any line's words.** Speed/gap tweaks are fine.
- `REFERENCE.md` in this folder has each original reel's transcript, for the "material" (the moments it shows).

## Your job per reel
Voice → picture plan → `scenes.json` → draft + QA (max 2 fix rounds) → final render → package, following `insta-animation/engine-lab/MAKE-A-VIDEO.md` (it is written for this). Use this lab engine (`"direction": "world"`, one visual metaphor carried through the reel), not studio's.
Felt Sense picture rules: hold each picture 6–10 s with slow drift or push-in; no whips, shakes or fast cuts; slow push-in toward the one thing that matters at the reveal; calm 2.5–3 s outro. Re-use existing worlds/scenes from `engine-lab/catalog.json`. If something you want isn't there, use the closest and note it in the reel's `WISHLIST.md`. **Don't edit `engine/` or `tools/`.**

## Machine notes
- First run `bash insta-animation/projects/PK_batch/cloud_setup.sh` from the repo root. If it prints a CHROME path, `export CHROME=<that path>`.
- Paths in docs say `D:\cluade-animations\…`: use the repo root instead.
- Run QA and renders **one at a time** (two headless Chromes in parallel crash). If a render chunk hangs > 5 min, kill only that node/chrome process tree and re-run: chunks resume.
- Kokoro and Whisper download their models on first use (needs internet).

## Hand-back
Commit on your branch: the project folder (script.json, scenes.json, WISHLIST.md, review/all.jpg) **and** the finished files from `insta-animation/videos/<date>_<name>/` (force-add the mp4s: `git add -f`; each must be < 95 MB). Push the branch. In your final message list per reel: length, QA result, anything left in WISHLIST.md.
