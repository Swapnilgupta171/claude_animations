Build the 8 Felt Sense reels of the PK batch on this laptop, one after another.

Read first, in this order:
1. `D:\cluade-animations\insta-animation\projects\PK_batch\BRIEF.md`: why these reels exist, what's done, the picture rules, hand-back. Ignore its "Machine notes" about cloud setup: this laptop already has everything (voice, Whisper, Chrome, Earshot).
2. `D:\cluade-animations\insta-animation\engine-lab\MAKE-A-VIDEO.md`: how to make a reel with this engine.
3. `D:\cluade-animations\insta-animation\SCRIPT-RULES.md` and `D:\cluade-animations\insta-animation\memory.md` (the newest lines).
4. `D:\cluade-animations\insta-animation\projects\PK_batch\REFERENCE.md`: the original @psykeeu transcripts, for picture ideas.

The reels (each `script.json` is written, linted and locked: don't change any words):
PK01_single_self_respect, PK02_never_begs, PK03_four_traits, PK04_friend_stopped_texting, PK05_floater_friend, PK06_stopped_trying, PK07_friendship_silence, PK08_tired_at_home (all in `D:\cluade-animations\insta-animation\projects\`).

For each reel: voice → picture plan → scenes.json → draft + QA (max 2 fix rounds) → final render → package into `insta-animation\videos\<date>_<name>\`. Slow and calming: 6–10 s holds, slow drift, push-in at the reveal, one visual metaphor per reel, warm ending.

Rules for this laptop:
- Run only ONE QA or render at a time (two headless Chromes crash). Run slow steps in the background.
- Never kill chrome.exe by name (it kills the owner's browser). If a render chunk hangs > 5 min, stop only that process tree and re-run: chunks resume.
- Don't edit `engine-lab\engine\` or `engine-lab\tools\`. Missing features go in the reel's `WISHLIST.md`.
- Another job (competitor-intel transcription) is using the CPU; renders may be slower. Don't stop it.
- Don't commit or push.

After each reel, tell me: its length, QA result, and WISHLIST items, then go on to the next. Add one line per finished reel to `insta-animation\memory.md`.
