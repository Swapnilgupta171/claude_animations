# Wishlist / guide feedback (pause-before-fine)

Result: 0 lint failures after the script was fixed (script lint: 2 rounds, scenes lint: 1 round, first try), QA OK first time (0 fix rounds), render OK.

Guide confusions / guesses:
1. Step 1 "`python tools/new.py` ... creates ... (with an empty `WISHLIST.md`)" - it also pre-creates a stub `scenes.json` (kit 3, one `hook` shot on "cafe") and `data/`. The guide never says so; the first `make.py --draft` lint2 run only fails on that stub if you did not overwrite it. A model might think it must not overwrite it. Say "it creates a placeholder scenes.json; replace it".
2. Step 0 says "Pick a series the last reel did not use" but never says where to find which reel was last (I assumed the task message / newest folder in videos/). Say "check the newest folder in studio/videos/".
3. Step 2: "caps = the same words as text" - lint compares them but my first attempt dropped the word "even" in a caps chunk; the error was clear, but the guide could mention "copy-paste the text then add | and *".
4. Caps rule "chunks of 1-4 words" is only a lint warning, while the same sentence reads like a hard rule; unclear whether a warning there must be fixed. (I fixed it, per "treat warnings as fix-me".)
5. Word-count: "95-125 words total" - the script was 113 words by hand count; no tool tells you before voice. Lint --script said OK, so fine, but guide doesn't say lint checks it.
6. Topic row: "Facts: 6" only. The key-facts section gave one fact for a 13-line reel; the guide says "facts only from topics.md", so lines 8-12 (what helps: "ask softly, leave silence") are advice with no source. Unclear if advice lines need a source. I framed them as gentle suggestions and used the Reddit threads as sources. Guide should say advice lines need no source, or which kind is allowed.
7. Picture plan: the plan.md template ("a simple table") has no columns specified; I copied social-hangover/plan.md (which is only mentioned at the very end of the guide). Mention it in the plan section.
8. Scene table says `details` needs `options.items` from a list that includes clock/heart but the beat names `open`, `open2` do not say which window opens when; and cast slot for details is `other` only, but I did not know whether `who` for scene beats should be "scene" or omitted (default is "me", which does not exist in details). I used `"who": "scene"` - guessed. Guide says `who` defaults to "me" and slots are me/other/f1; `"scene"` is only mentioned for `at`/`from`. Clarify `who:"scene"` for scene beats like thread_draw, open, lens_in, transfer, halo.
9. Beat `thread_in` is listed under portrait scene beats; `light_bright`, `halo` in actor beats (portrait/circle only draw halo). `thread_in` on `who:"scene"` vs `me` unclear; I used scene. Lint was silent either way.
10. `forced_smile` on the `other` in `cafe` - unclear if the other character shows face detail at that size; I can't see the result without opening review/all.jpg, which the guide says to "look at" only in the draft DONE message, not in step 5. A cheap model cannot view images; say whether looking is required.
11. `warm_turn.from_line` guide says "first hopeful line (usually the first help line)"; my first help-role line was shot 7 (line 7) but the true hopeful pivot I used was line 8. Ambiguous whether it must equal the first help line.
12. Step 5 says "run --from lint2 --draft" but the guide does not say that the runs take 3+ minutes, nor that make.py output is long; Bash tools time out at 2 minutes by default. Add "takes 5-10 minutes; run in background".
13. Step 6: "Then mark the topic made in topics.md" - the guide gives the path in studio/research-skills/... but the marking format is only in topics.md ("made: `<project-name>`"). Fine, but the project-name vs. short-name is ambiguous (dated folder or short-name?). I used the short name like existing rows.
14. The final publish copies WISHLIST.md to videos/ at render time; any later edit to the project WISHLIST is not synced. Guide step 7 says "always fill WISHLIST.md" after step 6, which would then not reach the published folder. Reorder: fill WISHLIST before step 6 render, or say it is copied.

Menu wishes:
- A `details` or `portrait` variant for "the other person" with a forced smile held close (a close-up of someone else's face) - `details` is the nearest.
- A beat for "a pause / hold" (a held breath, a visible silence) for this exact topic; I used `look_down`/open window clock as a stand-in.
- A scene for "text/phone message: 'I'm fine'" for a messaging variant.
- Lint message "ERROR: shot 1: word "hook" is not spoken" came from the stub scenes.json, confusing at first.
