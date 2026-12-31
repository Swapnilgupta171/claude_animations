# Tonight's queue

Write tasks below before bed. The night run (2:45 AM) works through every task marked `[ ]`, top to bottom.
Status marks (the night run updates them): `[ ]` to do · `[x]` done · `[!]` failed/blocked · `[~]` partly done

Template for one task (copy it):

```
## [ ] T0 — TEMPLATE, not a task (ignore)
- Goal: what I want to know / have by morning
- Where: folder(s) or files to use, e.g. D:\cluade-animations\studio
- Do: steps, or "you decide how"
- Allowed: what it may do (read only / make new files in results / run scripts / render test videos ...)
- Don't: anything off limits
- Done when: what a good result looks like
```

---

## [x] T1 — Felt Sense: audience research × what our reels prove → top 5 relatable moments
- Goal: an in-depth report that tells me which 5 events/situations/feelings my audience relates to most, which hooks work and which don't, how the main body should connect to the hook, and which content pillars to use for story-time and personality reels.
- Where (read only):
  - Audience: `reel-lab/pages/felt-sense/persona.md`, `reel-lab/pages/felt-sense/profile.md`, `reel-lab/pages/felt-sense/audience/`, `studio/STRATEGY.md`
  - Reel data: newest file in `content-os/data/instagram/snapshots/felt-sense/` (53 posts, with views, reach, likes, comments, saves, shares, avg watch time in ms, skip rate %), plus older snapshots for growth over time, and `content-os/data/instagram/felt-sense.json`, `content-os/data/ledger.json`
  - What each reel said: scripts/plans in `studio/projects/`, `studio/videos/`, `reel-lab/pages/felt-sense/ideas/`; caption text is in the snapshot. Match a post to its project via `item_id` (e.g. `fs:2026-11-12_self-sabotaging-empath`).
  - Comments: read-only Instagram Graph API calls are allowed if a token is configured (see `ig-sheet/fetch_ig.py` / `content-os` for how; never print the token). Save raw pulls inside this task's results folder; don't run the existing fetch scripts, they write into project folders.
- Do:
  1. **Persona research, in parallel by two workers.** Write one strong prompt, built on the audience data above (age split, countries, English as a second language, women 25–34 core), roughly: "Think as these people. Give 10 problems they face, 10 questions they ask about their own life, 10 everyday situations they keep landing in, and their common traits: overthinking patterns, likely personality types, what they're secretly proud of, what they feel guilty about. Be specific and concrete; use the words they'd use." Improve the prompt as you see fit.
     - Worker A: a Claude subagent (Opus, this needs thinking) answers it → `persona_claude.md`.
     - Worker B: ChatGPT through the codex-bridge skill, same prompt, run at the same time in the background → `persona_chatgpt.md`. Keep the two answers separate and unedited.
  2. **Reel performance.** Take every reel. **Exclude "The Self-Sabotaging Empath"** (an outlier) from the "best reels" ranking; you may mention it as context. Rank the rest on views, low skip rate and high average watch time (also show avg watch time as % of reel length where length is known, plus shares/saves/comments per 1,000 views). Pick the clear top group (about 8–12) and a bottom group for contrast. Note trials vs main posts if the data shows it.
  3. **Decode the top and bottom reels**: the hook (first line + first on-screen text, its formula), how the main body worked (structure, inner voice, the turn, the ending), the writing type (second person, story, list, open loop, etc.), and the topic. Say what worked and what didn't, with numbers.
  4. **Find the topics people reacted to most**: group reels by topic/theme and compare engagement; read comments for the exact phrases people use.
  5. **Compare** the Claude and ChatGPT persona lists with what the reel data proves. Mark each persona item as proven / partly / untested by our data.
  6. **Pick the top 5 events/situations/things** people will relate to most, each with evidence, 3 hook lines in our style, and how the body should connect to the hook.
  7. **Propose content pillars** for story-time reels and personality reels (3–5 each), with example topics per pillar.
- Allowed: read anything; read-only API calls; write new files in this task's results folder; run ChatGPT bridge jobs.
- Don't: change, move or delete any existing file; post or reply on Instagram.
- Done when: `REPORT.md` (in-depth, with tables) + `persona_claude.md` + `persona_chatgpt.md` + `reels_ranked.csv` + `top5.md` exist in the results folder.

## [x] T2 — Brand channel: visual direction study of 4 viral faceless competitor videos → data for a "director" skill
- Goal: learn how the best faceless competitors hold retention with visuals: shot flow, cut pacing, motion, on-screen text, sound effects and BGM. Collect enough structured data to later build a director skill that plans visuals, pacing and music for our videos.
- Where: `brand-channel/competitors/` (read `workdone.md`, `shortlist.md`, `RUBRIC.md`, `synthesis.html`, the `channels/*/channel-summary.md` and each video's `meta.json` / `decode.md`). Also read `brand-channel/BIBLE.md` and `brand-channel/memory.md` to understand where our channel stands. Read only.
- Do:
  1. First write a short "where we are" note: our channel's state and what the competitor study already concluded (so the new work doesn't repeat it).
  2. Pick the **4 best faceless videos uploaded in the last 2 months** (since ~2026-10-04) that went viral: highest views ÷ channel median, faceless only (no host on camera). If the existing data is thin, check fresh numbers with yt-dlp / the YouTube API (key in `research/.env`, never print it). Explain the pick.
  3. Download each video (yt-dlp, 720p is enough) into this task's results folder (`downloads/`). Storage on D: is fine.
  4. Break each video down:
     - Shot list with timestamps: detect cuts (ffmpeg scene detection or PySceneDetect), shot length stats (avg, median, cuts per minute, by section: first 30 s, first 2 min, middle, end).
     - Contact sheets / key frames (save as images) and, for the first 60 s, a frame every 1–2 s.
     - Visual type per shot (stock footage, archive clip, motion graphics, map, chart, text card, screenshot, AI image, zoom/pan on still, etc.), on-screen text style, colour/look, transitions.
     - Audio: where the BGM changes or drops out, where SFX hit (whooshes, risers, impacts, clicks, typing), loudness over time (ffmpeg ebur128/astats), and how they line up with the script beats (use the existing `transcript.json`).
     - Retention devices done visually: pattern interrupts, open-loop visuals, reveals, recurring motifs, what happens on screen at each hook line.
  5. Split the frame/audio analysis across subagents (one per video; the orchestrator picks the model per WORKER.md). Use ChatGPT via codex-bridge as a parallel worker: e.g. give it the key-frame sheets + shot lists of 2 videos to decode independently, then compare with Claude's decode.
  6. Combine everything into a **director dataset**: `director_data.json` (per video: shots with start/end/type/motion/text/sfx/bgm state/script beat) and `DIRECTOR-NOTES.md` (the rules that repeat across videos: pacing curve, how often visuals change per section, SFX vocabulary and when each is used, BGM arc, hook visual recipe, what to avoid). End with a draft outline of the director skill (inputs, steps, outputs). Don't create the skill itself.
- Allowed: read anything; download videos and run ffmpeg/yt-dlp/Python analysis; write new files in this task's results folder; run ChatGPT bridge jobs; install Python packages into a new venv inside this task's results folder if needed.
- Don't: change, move or delete any existing file (including anything in `brand-channel/`); upload or post anything.
- Done when: the 4 breakdowns, frame sheets, `director_data.json`, `DIRECTOR-NOTES.md` and `REPORT.md` exist in the results folder.
